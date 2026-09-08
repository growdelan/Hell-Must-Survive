import { analyzeSynergyDiagnostics } from "./SynergyDiagnostics.ts";
import {
    isBalanceMetadataV1,
    recoverJsonLines,
    type BalanceEventV1,
    type BalanceObjective,
    type BalanceRunMetadataV1,
    type BalanceSnapshotV1,
    type ObjectiveDamagePayloadV1,
} from "./BalanceRunTrace.ts";

export interface BalanceRunSummaryV1 {
    readonly balanceRevision: string;
    readonly terrainEvents: readonly import("../events/TerrainEvents").TerrainEventSummary[];
    readonly synergies: ReturnType<typeof analyzeSynergyDiagnostics>;
    readonly schemaVersion: 1;
    readonly runKey: string;
    readonly complete: boolean;
    readonly status: "won" | "lost" | "incomplete";
    readonly outcome?: "won" | "lost";
    readonly endReason?: string;
    readonly activeTimeMs: number;
    readonly seed: number;
    readonly profile: "desktop" | "mobile";
    readonly validation: Readonly<{
        errors: readonly string[];
        truncatedJsonl: boolean;
        sequenceGaps: number;
        unknownSources: number;
        hpReconciliationError: Readonly<Record<BalanceObjective, number>>;
        soulsReconciliationError: number;
        gateReconciliationError: number;
    }>;
    readonly phases: readonly BalancePhaseSummaryV1[];
    readonly damageBySource: Readonly<Record<string, number>>;
    readonly largestHpLossSeconds: readonly Readonly<{ second: number; target: BalanceObjective; hpDamage: number }>[];
    readonly gatePressure: Readonly<{ averageAttackers: number; maximumAttackers: number; exposureSeconds: number; longestPeriodSeconds: number }>;
    readonly playerDistanceAtHits: Readonly<{ average: number; minimum: number; maximum: number }>;
    readonly souls: Readonly<{ produced: number; collected: number; remaining: number; lost: number }>;
    readonly progression: BalanceSnapshotV1["progression"] | undefined;
    readonly gateContributions: Readonly<Record<string, number>>;
}

export interface BalancePhaseSummaryV1 {
    readonly phaseId: string;
    readonly startHp: Readonly<Record<BalanceObjective, number>>;
    readonly endHp: Readonly<Record<BalanceObjective, number>>;
    readonly damage: Readonly<Record<BalanceObjective, number>>;
    readonly healing: Readonly<Record<BalanceObjective, number>>;
    readonly wardAbsorbed: number;
    readonly spawns: number;
    readonly removals: number;
    readonly maximumPopulation: number;
    readonly gatePressureSeconds: number;
    readonly soulsProduced: number;
    readonly endingLevel: number;
}

export interface BalanceRunArtifactInput {
    readonly metadata: unknown;
    readonly eventsJsonl: string;
}

export function analyzeBalanceRun(input: BalanceRunArtifactInput): BalanceRunSummaryV1 {
    if (!isBalanceMetadataV1(input.metadata)) {
        throw new Error("metadata.json nie jest zgodny z BalanceRunTraceV1.");
    }
    const metadata = input.metadata;
    const recovered = recoverJsonLines(input.eventsJsonl);
    const checkpoint = metadata.status === "active" || metadata.status === "incomplete"
        ? metadata.checkpointSequence
        : Number.POSITIVE_INFINITY;
    const events = recovered.events.filter((event) => event.sequence <= checkpoint);
    const errors: string[] = [];
    let sequenceGaps = 0;
    for (let index = 0; index < events.length; index += 1) {
        if (events[index]!.sequence !== index + 1) {
            sequenceGaps += 1;
        }
    }
    if (sequenceGaps > 0) {
        errors.push(`Nieciągła sekwencja: ${sequenceGaps} rekordów.`);
    }
    if (recovered.truncated && metadata.status !== "active") {
        errors.push("Obcięty lub niepoprawny rekord JSONL.");
    }

    const snapshotEvents = typedPayloads<unknown>(events, "snapshot");
    const damageEvents = typedPayloads<unknown>(events, "objective-damage");
    const snapshots = snapshotEvents.filter(({ payload }) => isBalanceSnapshot(payload)) as readonly {
        event: BalanceEventV1; payload: BalanceSnapshotV1;
    }[];
    const damages = damageEvents.filter(({ payload }) => isObjectiveDamage(payload)) as readonly {
        event: BalanceEventV1; payload: ObjectiveDamagePayloadV1;
    }[];
    if (snapshots.length !== snapshotEvents.length || damages.length !== damageEvents.length) {
        errors.push("Niepoprawny payload zdarzenia domenowego.");
    }
    if (snapshots.length === 0) {
        errors.push("Brak snapshotu stanu runu.");
    }
    if ((metadata.status === "won" || metadata.status === "lost")
        && !events.some(({ type }) => type === "run-finished")) {
        errors.push("Sfinalizowany artefakt nie zawiera run-finished.");
    }
    const unknownSources = damages.filter(({ payload }) => payload.source.attackId === "unknown"
        || payload.source.role === "unknown").length;
    if (unknownSources > 0) {
        errors.push(`Nieznane źródła dodatnich obrażeń: ${unknownSources}.`);
    }

    const healings = typedPayloads<{ target: BalanceObjective; amount: number }>(events, "objective-healing");
    const hpReconciliationError = reconcileHp(snapshots, damages, healings);
    if (hpReconciliationError.leviathan > 0.01 || hpReconciliationError.gate > 0.01) {
        errors.push("Bilans HP nie uzgadnia się w tolerancji 0,01 HP.");
    }
    const latestSnapshot = snapshots.at(-1)?.payload;
    const latestSoulEvent = typedPayloads<BalanceSnapshotV1["souls"]>(events, "souls-changed").at(-1)?.payload;
    const souls = latestSoulEvent ?? latestSnapshot?.souls ?? { produced: 0, collected: 0, remaining: 0, lost: 0 };
    const soulsReconciliationError = roundError(souls.produced, souls.collected + souls.remaining + souls.lost);
    if (soulsReconciliationError > 0.01) {
        errors.push("Ledger Souls nie uzgadnia się.");
    }
    const gateContributions = latestSnapshot?.progression.gate.contributions ?? {};
    const gateEventTotals = sumContributionEvents(events);
    const gateReconciliationError = roundError(sumValues(gateContributions), sumValues(gateEventTotals));
    if (gateReconciliationError > 0.01 && Object.keys(gateEventTotals).length > 0) {
        errors.push("Wkład fortyfikacji nie uzgadnia się.");
    }
    reconcileRunResult(events, latestSnapshot, souls, errors);

    const synergies = analyzeSynergyDiagnostics(events, metadata.balanceRevision);
    errors.push(...synergies.errors);
    const status = metadata.status === "active" ? "incomplete" : metadata.status;
    return {
        schemaVersion: 1,
        runKey: metadata.runKey,
        balanceRevision: metadata.balanceRevision,
        terrainEvents: latestSnapshot?.terrainEvents ?? [],
        synergies,
        complete: (status === "won" || status === "lost") && errors.length === 0,
        status,
        ...(metadata.outcome === undefined ? {} : { outcome: metadata.outcome }),
        ...(metadata.endReason === undefined ? {} : { endReason: metadata.endReason }),
        activeTimeMs: events.at(-1)?.activeTimeMs ?? 0,
        seed: metadata.seed,
        profile: metadata.profile,
        validation: {
            errors,
            truncatedJsonl: recovered.truncated,
            sequenceGaps,
            unknownSources,
            hpReconciliationError,
            soulsReconciliationError,
            gateReconciliationError,
        },
        phases: summarizePhases(events, snapshots, damages),
        damageBySource: sumDamageBySource(damages),
        largestHpLossSeconds: largestHpLossSeconds(damages),
        gatePressure: summarizeGatePressure(snapshots),
        playerDistanceAtHits: summarizeDistances(damages),
        souls,
        progression: latestSnapshot?.progression,
        gateContributions,
    };
}

function typedPayloads<T>(events: readonly BalanceEventV1[], type: BalanceEventV1["type"]): readonly { event: BalanceEventV1; payload: T }[] {
    return events.filter((event) => event.type === type).map((event) => ({ event, payload: event.payload as T }));
}

function reconcileHp(
    snapshots: readonly { payload: BalanceSnapshotV1 }[],
    damages: readonly { payload: ObjectiveDamagePayloadV1 }[],
    healings: readonly { payload: { target: BalanceObjective; amount: number } }[],
): Record<BalanceObjective, number> {
    const first = snapshots[0]?.payload;
    const last = snapshots.at(-1)?.payload;
    if (first === undefined || last === undefined) {
        return { leviathan: 0, gate: 0 };
    }
    return {
        leviathan: roundError(
            first.leviathan.hp - last.leviathan.hp,
            sumTargetDamage(damages, "leviathan") - sumTargetHealing(healings, "leviathan"),
        ),
        gate: roundError(
            first.gate.hp - last.gate.hp,
            sumTargetDamage(damages, "gate") - sumTargetHealing(healings, "gate"),
        ),
    };
}

function summarizePhases(
    events: readonly BalanceEventV1[],
    snapshots: readonly { event: BalanceEventV1; payload: BalanceSnapshotV1 }[],
    damages: readonly { event: BalanceEventV1; payload: ObjectiveDamagePayloadV1 }[],
): readonly BalancePhaseSummaryV1[] {
    const grouped = new Map<string, Array<{ event: BalanceEventV1; payload: BalanceSnapshotV1 }>>();
    for (const snapshot of snapshots) {
        const phase = grouped.get(snapshot.payload.phaseId) ?? [];
        phase.push(snapshot);
        grouped.set(snapshot.payload.phaseId, phase);
    }
    return [...grouped].map(([phaseId, phaseSnapshots]) => {
        const first = phaseSnapshots[0]!.payload;
        const last = phaseSnapshots.at(-1)!.payload;
        const phaseDamage = damages.filter(({ payload }) => payload.source.phaseId === phaseId);
        const phaseEvents = events.filter((event) => phaseSnapshots[0]!.event.activeTimeMs <= event.activeTimeMs
            && event.activeTimeMs <= phaseSnapshots.at(-1)!.event.activeTimeMs);
        const healing = phaseEvents.filter(({ type }) => type === "objective-healing")
            .map(({ payload }) => payload as { target: BalanceObjective; amount: number });
        const wardAbsorbed = phaseDamage.reduce((total, { payload }) => total + payload.wardAbsorbed, 0);
        return {
            phaseId,
            startHp: { leviathan: first.leviathan.hp, gate: first.gate.hp },
            endHp: { leviathan: last.leviathan.hp, gate: last.gate.hp },
            damage: { leviathan: sumTargetDamage(phaseDamage, "leviathan"), gate: sumTargetDamage(phaseDamage, "gate") },
            healing: {
                leviathan: healing.filter(({ target }) => target === "leviathan").reduce((total, value) => total + value.amount, 0),
                gate: healing.filter(({ target }) => target === "gate").reduce((total, value) => total + value.amount, 0),
            },
            wardAbsorbed,
            spawns: phaseEvents.filter(({ type }) => type === "enemy-spawned").length,
            removals: phaseEvents.filter(({ type }) => type === "enemy-removed").length,
            maximumPopulation: Math.max(...phaseSnapshots.map(({ payload }) => sumValues(payload.population.byRole)), 0),
            gatePressureSeconds: phaseSnapshots.filter(({ payload }) => payload.population.assignedToGate > 0).length,
            soulsProduced: last.souls.produced - first.souls.produced,
            endingLevel: last.progression.level,
        };
    });
}

function sumDamageBySource(damages: readonly { payload: ObjectiveDamagePayloadV1 }[]): Readonly<Record<string, number>> {
    const totals: Record<string, number> = {};
    for (const { payload } of damages) {
        const key = `${payload.target}:${payload.source.role}:${payload.source.attackId}:${payload.source.groupKind}`;
        totals[key] = (totals[key] ?? 0) + payload.hpDamage;
    }
    return totals;
}

function largestHpLossSeconds(damages: readonly { event: BalanceEventV1; payload: ObjectiveDamagePayloadV1 }[]): BalanceRunSummaryV1["largestHpLossSeconds"] {
    const buckets = new Map<string, { second: number; target: BalanceObjective; hpDamage: number }>();
    for (const { event, payload } of damages) {
        const second = Math.floor(event.activeTimeMs / 1_000);
        const key = `${second}:${payload.target}`;
        const bucket = buckets.get(key) ?? { second, target: payload.target, hpDamage: 0 };
        bucket.hpDamage += payload.hpDamage;
        buckets.set(key, bucket);
    }
    return [...buckets.values()].sort((left, right) => right.hpDamage - left.hpDamage).slice(0, 5);
}

function summarizeGatePressure(snapshots: readonly { payload: BalanceSnapshotV1 }[]): BalanceRunSummaryV1["gatePressure"] {
    const counts = snapshots.map(({ payload }) => payload.population.assignedToGate);
    let longest = 0;
    let current = 0;
    for (const count of counts) {
        current = count > 0 ? current + 1 : 0;
        longest = Math.max(longest, current);
    }
    return {
        averageAttackers: counts.length === 0 ? 0 : sum(counts) / counts.length,
        maximumAttackers: Math.max(...counts, 0),
        exposureSeconds: counts.filter((count) => count > 0).length,
        longestPeriodSeconds: longest,
    };
}

function summarizeDistances(damages: readonly { payload: ObjectiveDamagePayloadV1 }[]): BalanceRunSummaryV1["playerDistanceAtHits"] {
    const values = damages.filter(({ payload }) => payload.hpDamage > 0).map(({ payload }) => payload.distanceToGate);
    return values.length === 0 ? { average: 0, minimum: 0, maximum: 0 } : {
        average: sum(values) / values.length,
        minimum: Math.min(...values),
        maximum: Math.max(...values),
    };
}

function sumContributionEvents(events: readonly BalanceEventV1[]): Record<string, number> {
    const totals: Record<string, number> = {};
    for (const { payload } of events.filter(({ type }) => type === "gate-contribution")) {
        const contribution = payload as { sourceId: string; amount: number };
        totals[contribution.sourceId] = (totals[contribution.sourceId] ?? 0) + contribution.amount;
    }
    return totals;
}

function sumTargetDamage(damages: readonly { payload: ObjectiveDamagePayloadV1 }[], target: BalanceObjective): number {
    return damages.filter(({ payload }) => payload.target === target).reduce((total, { payload }) => total + payload.hpDamage, 0);
}

function sumTargetHealing(
    healings: readonly { payload: { target: BalanceObjective; amount: number } }[],
    target: BalanceObjective,
): number {
    return healings.filter(({ payload }) => payload.target === target)
        .reduce((total, { payload }) => total + payload.amount, 0);
}

function sumValues(values: Readonly<Record<string, number>>): number {
    return sum(Object.values(values));
}

function sum(values: readonly number[]): number {
    return values.reduce((total, value) => total + value, 0);
}

function roundError(left: number, right: number): number {
    return Math.abs(left - right);
}

export function assertMetadata(metadata: unknown): BalanceRunMetadataV1 {
    if (!isBalanceMetadataV1(metadata)) {
        throw new Error("Niepoprawne metadata.json.");
    }
    return metadata;
}

function isBalanceSnapshot(value: unknown): value is BalanceSnapshotV1 {
    if (!isRecord(value) || typeof value.phaseId !== "string" || !isRecord(value.leviathan)
        || !isRecord(value.gate) || !isRecord(value.population) || !isRecord(value.souls)
        || !isRecord(value.progression)) {
        return false;
    }
    return isFiniteNumber(value.leviathan.hp) && isFiniteNumber(value.leviathan.maxHp)
        && isFiniteNumber(value.gate.hp) && isFiniteNumber(value.gate.maxHp);
}

function isObjectiveDamage(value: unknown): value is ObjectiveDamagePayloadV1 {
    return isRecord(value) && (value.target === "leviathan" || value.target === "gate")
        && isRecord(value.source) && typeof value.source.role === "string"
        && typeof value.source.attackId === "string" && isFiniteNumber(value.hpDamage)
        && isFiniteNumber(value.nominalDamage) && isFiniteNumber(value.scaledDamage);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value);
}

function reconcileRunResult(
    events: readonly BalanceEventV1[],
    snapshot: BalanceSnapshotV1 | undefined,
    souls: BalanceSnapshotV1["souls"],
    errors: string[],
): void {
    let finished: unknown;
    for (let index = events.length - 1; index >= 0; index -= 1) {
        if (events[index]!.type === "run-finished") {
            finished = events[index]!.payload;
            break;
        }
    }
    if (!isRecord(finished) || !isRecord(finished.result) || snapshot === undefined) {
        return;
    }
    const result = finished.result;
    if (!isRecord(result.build) || !isRecord(result.corruption)) {
        errors.push("run-finished nie zawiera kompletnego RunResult.");
        return;
    }
    if (result.build.level !== snapshot.progression.level
        || result.corruption.finalCoverage !== snapshot.progression.corruption.current
        || result.corruption.maximumCoverage !== snapshot.progression.corruption.maximum) {
        errors.push("Końcowa progresja lub Corruption nie zgadza się z RunResult.");
    }
    if (isRecord(result.souls) && (result.souls.produced !== souls.produced
        || result.souls.collected !== souls.collected || result.souls.remaining !== souls.remaining
        || result.souls.lost !== souls.lost)) {
        errors.push("Końcowy ledger Souls nie zgadza się z RunResult.");
    }
    if (isRecord(result.gate) && isRecord(result.gate.upgrades)) {
        const resultUpgrades = JSON.stringify(result.gate.upgrades);
        const snapshotUpgrades = JSON.stringify(snapshot.progression.gate.upgrades);
        if (resultUpgrades !== snapshotUpgrades) {
            errors.push("Końcowy build Wrót nie zgadza się z RunResult.");
        }
    }
}
