import type { SynergyDiagnosticsSnapshot } from "./SynergyDiagnostics.ts";
export const balanceRunSchemaVersion = 1 as const;
export const balanceRevision = "terrain-events-m162-m166-v1";

export type BalanceRunStatus = "active" | "won" | "lost" | "incomplete";
export type BalanceObjective = "leviathan" | "gate";
export type BalanceDamageSourceKind = "melee" | "ranged" | "projectile" | "zone" | "siege-impact" | "gabriel";

export interface BalanceRunMetadataV1 {
    readonly schemaVersion: 1;
    readonly runKey: string;
    readonly runId: number;
    readonly seed: number;
    readonly seedSource: "random" | "replay";
    readonly profile: "desktop" | "mobile";
    readonly viewport: Readonly<{ width: number; height: number }>;
    readonly deviceClass: "desktop" | "mobile";
    readonly appVersion: string;
    readonly sourceRevision: string;
    readonly sourceDirty: boolean;
    readonly sourceFingerprint: string;
    readonly balanceRevision: string;
    readonly startedAt: string;
    readonly status: BalanceRunStatus;
    readonly checkpointSequence: number;
    readonly checkpointActiveTimeMs: number;
    readonly outcome?: "won" | "lost";
    readonly endReason?: string;
}

export interface BalanceDamageSourceV1 {
    readonly kind: BalanceDamageSourceKind;
    readonly attackerId: number | "gabriel";
    readonly role: string;
    readonly attackId: string;
    readonly phaseId: string;
    readonly groupKind: string;
}

export interface BalancePopulationV1 {
    readonly byRole: Readonly<Record<string, number>>;
    readonly byTargetClass: Readonly<Record<string, number>>;
    readonly assignedToGate: number;
    readonly inGateRange: number;
    readonly readyToAttackGate: number;
}

export interface BalanceProgressionV1 {
    readonly level: number;
    readonly pathPoints: Readonly<Record<string, number>>;
    readonly upgradeRanks: Readonly<Record<string, number>>;
    readonly awakens: readonly string[];
    readonly ascendant?: string;
    readonly hybrid?: string;
    readonly corruption: Readonly<{
        current: number;
        maximum: number;
        stage: string;
        specialization?: string;
    }>;
    readonly gate: Readonly<{
        upgrades: Readonly<Record<string, number>>;
        ascended: boolean;
        contributions: Readonly<Record<string, number>>;
    }>;
}

export interface BalanceSnapshotV1 {
    readonly terrainEvents?: readonly import("../events/TerrainEvents").TerrainEventSummary[];
    readonly synergies?: SynergyDiagnosticsSnapshot;
    readonly phaseId: string;
    readonly paused: boolean;
    readonly leviathan: Readonly<{ hp: number; maxHp: number }>;
    readonly gate: Readonly<{ hp: number; maxHp: number; soulWard: number }>;
    readonly distanceToGate: number;
    readonly population: BalancePopulationV1;
    readonly souls: Readonly<{ produced: number; collected: number; remaining: number; lost: number }>;
    readonly progression: BalanceProgressionV1;
}

export interface ObjectiveDamagePayloadV1 {
    readonly target: BalanceObjective;
    readonly source: BalanceDamageSourceV1;
    readonly nominalDamage: number;
    readonly scaledDamage: number;
    readonly blockedDamage: number;
    readonly wardAbsorbed: number;
    readonly hpDamage: number;
    readonly distanceToGate: number;
    readonly assignedToGate: boolean;
    readonly inRange: boolean;
    readonly ready: boolean;
}

export type BalanceEventTypeV1 = "doctrine-maneuvers"
    | "run-started" | "run-checkpoint" | "run-finished" | "snapshot"
    | "phase-prepared" | "phase-committed" | "pause-changed"
    | "enemy-spawned" | "enemy-removed" | "objective-damage" | "objective-healing" | "ward-absorbed"
    | "souls-changed" | "upgrade-offered" | "upgrade-selected" | "gate-draft-opened" | "gate-upgrade-selected"
    | "corruption-offered" | "corruption-selected" | "progression-threshold" | "gate-contribution"
    | "awakens-variant-activated" | "feeding-frenzy-consumed" | "enemy-damage";

export interface BalanceEventV1<T = unknown> {
    readonly schemaVersion: 1;
    readonly sequence: number;
    readonly activeTimeMs: number;
    readonly type: BalanceEventTypeV1;
    readonly payload: T;
}

export interface BalanceEventBatchV1 {
    readonly schemaVersion: 1;
    readonly runKey: string;
    readonly events: readonly BalanceEventV1[];
}

export interface BalanceRunFinalizationV1 {
    readonly schemaVersion: 1;
    readonly runKey: string;
    readonly status: "won" | "lost";
    readonly outcome: "won" | "lost";
    readonly endReason: string;
    readonly checkpointSequence: number;
    readonly checkpointActiveTimeMs: number;
}

export function createBalanceRunKey(now = new Date(), random = Math.random): string {
    const stamp = now.toISOString().replace(/[-:.TZ]/g, "").slice(0, 17);
    const entropy = Math.floor(random() * 0x100000000).toString(36).padStart(7, "0");
    return `${stamp}-${entropy}`;
}

export function isSafeBalanceRunKey(value: unknown): value is string {
    return typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_-]{7,79}$/.test(value);
}

export function isBalanceEventV1(value: unknown): value is BalanceEventV1 {
    if (!isRecord(value) || value.schemaVersion !== 1 || !Number.isInteger(value.sequence)
        || (value.sequence as number) <= 0 || !isFiniteNonNegative(value.activeTimeMs)
        || typeof value.type !== "string" || !balanceEventTypes.has(value.type as BalanceEventTypeV1)) {
        return false;
    }
    return "payload" in value;
}

export function isBalanceMetadataV1(value: unknown): value is BalanceRunMetadataV1 {
    return isRecord(value) && value.schemaVersion === 1 && isSafeBalanceRunKey(value.runKey)
        && Number.isInteger(value.runId) && typeof value.seed === "number" && Number.isFinite(value.seed)
        && (value.profile === "desktop" || value.profile === "mobile")
        && typeof value.balanceRevision === "string" && typeof value.startedAt === "string"
        && (value.status === "active" || value.status === "won" || value.status === "lost" || value.status === "incomplete")
        && Number.isInteger(value.checkpointSequence) && isFiniteNonNegative(value.checkpointActiveTimeMs);
}

export function recoverJsonLines(text: string): Readonly<{ events: readonly BalanceEventV1[]; truncated: boolean }> {
    const lines = text.split("\n");
    const events: BalanceEventV1[] = [];
    let truncated = false;
    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index]!.trim();
        if (line.length === 0) {
            continue;
        }
        try {
            const parsed: unknown = JSON.parse(line);
            if (!isBalanceEventV1(parsed)) {
                truncated = true;
                break;
            }
            events.push(parsed);
        } catch {
            truncated = true;
            break;
        }
    }
    return { events, truncated };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNonNegative(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

const balanceEventTypes = new Set<BalanceEventTypeV1>([
    "doctrine-maneuvers",
    "enemy-damage", "awakens-variant-activated", "feeding-frenzy-consumed",
    "run-started", "run-checkpoint", "run-finished", "snapshot", "phase-prepared", "phase-committed",
    "pause-changed", "enemy-spawned", "enemy-removed", "objective-damage", "objective-healing", "ward-absorbed",
    "souls-changed", "upgrade-offered", "upgrade-selected", "gate-draft-opened", "gate-upgrade-selected",
    "corruption-offered", "corruption-selected", "progression-threshold", "gate-contribution",
]);
