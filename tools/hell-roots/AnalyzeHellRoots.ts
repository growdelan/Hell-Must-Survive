import type { HellRootsAttempt, HellRootsEvent, HellRootsExport } from "../../src/hellRoots/HellRootsTelemetry";

type ObjectValue = Record<string, unknown>;
const object = (value: unknown): value is ObjectValue => typeof value === "object" && value !== null && !Array.isArray(value);
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
export interface HellRootsAnalysis {
    valid: boolean;
    errors: string[];
    attempts: Array<{ attemptId: string; group: string; included: boolean; errors: string[]; metrics: ObjectValue }>;
}
const eventFields: Record<string, string[]> = {
    hell_roots_session_started: ["attemptId", "condition", "seed"], organ_revealed: ["organId", "position", "reason"],
    network_state_changed: ["from", "to", "reason", "gridRevision", "suppressionRevision"],
    emitter_changed: ["from", "to", "reason", "cooldownRemainingMs"], pulse_cast: ["castId", "emitterId", "rank", "ascended", "legalTargets"],
    pulse_resolved: ["castId", "emitterId", "hits", "damage", "knockedBack", "kills"], organ_unavailable: ["reason"],
    hint_shown: ["id", "activeTimeMs"], hell_roots_sample: ["player", "emitterId", "playerHp", "gateHp", "enemies"],
    hell_roots_session_ended: ["reason", "complete", "summary"], enemy_spawned: ["id", "role", "position", "plannedAtMs"],
};

const emitter = (value: unknown): boolean => value === "gate" || value === "organ";
const point = (value: unknown): boolean => object(value) && typeof value.x === "number" && Number.isFinite(value.x)
    && typeof value.y === "number" && Number.isFinite(value.y);
const networkState = (value: unknown): boolean => object(value)
    && [value.operationalConnected, value.topologicalConnected, value.organSuppressed].every(v => typeof v === "boolean");
function validPayload(type: string, data: ObjectValue): boolean {
    switch (type) {
        case "network_state_changed": return networkState(data.from) && networkState(data.to)
            && finite(data.gridRevision) && finite(data.suppressionRevision);
        case "organ_revealed": return point(data.position) && typeof data.organId === "string";
        case "emitter_changed": return emitter(data.from) && emitter(data.to) && finite(data.cooldownRemainingMs);
        case "pulse_cast": return emitter(data.emitterId) && [1,2,3].includes(Number(data.rank))
            && typeof data.ascended === "boolean" && finite(data.legalTargets) && Number.isInteger(data.legalTargets) && data.legalTargets > 0;
        case "pulse_resolved": return emitter(data.emitterId) && [data.hits,data.kills,data.knockedBack].every(n => finite(n) && Number.isInteger(n))
            && finite(data.damage) && Number(data.kills) <= Number(data.hits) && Number(data.knockedBack) <= Number(data.hits);
        case "hell_roots_sample": return point(data.player) && emitter(data.emitterId)
            && [data.playerHp,data.gateHp,data.enemies].every(finite);
        case "hell_roots_session_ended": return typeof data.reason === "string" && typeof data.complete === "boolean" && object(data.summary);
        case "enemy_spawned": return point(data.position) && finite(data.id) && finite(data.plannedAtMs) && typeof data.role === "string";
        case "hint_shown": return typeof data.id === "string" && finite(data.activeTimeMs);
        case "organ_unavailable": return typeof data.reason === "string";
        default: return true;
    }
}

export function analyzeHellRoots(value: unknown): HellRootsAnalysis {
    const result: HellRootsAnalysis = { valid: false, errors: [], attempts: [] };
    if (!object(value) || value.schemaVersion !== 1 || typeof value.sessionId !== "string" || !Array.isArray(value.attempts)) {
        result.errors.push("invalid-session-envelope"); return result;
    }
    const ids = new Set<string>();
    for (const raw of value.attempts) {
        const errors: string[] = [];
        if (!object(raw) || !object(raw.metadata) || !Array.isArray(raw.events) || !Array.isArray(raw.incompleteReasons)) {
            result.errors.push("invalid-attempt-envelope"); continue;
        }
        const metadata = raw.metadata;
        for (const field of ["experimentId", "attemptId", "participantId", "sessionId", "fixtureRevision", "balanceRevision", "appVersion",
            "gitCommit", "sourceFingerprint", "presetHash", "inputKind"]) {
            if (typeof metadata[field] !== "string" || !metadata[field] || metadata[field] === "unknown") errors.push(`missing-metadata:${field}`);
        }
        if (metadata.schemaVersion !== 1 || metadata.sessionId !== value.sessionId
            || !["hell-roots-e0", "hell-roots-v1"].includes(String(metadata.experimentId))
            || !["control", "projection", "network"].includes(String(metadata.condition)) || !finite(metadata.seed)
            || !object(metadata.viewport) || !finite(metadata.viewport.width) || !finite(metadata.viewport.height) || Number(metadata.viewport.width) <= 0 || Number(metadata.viewport.height) <= 0
            || typeof metadata.sourceDirty !== "boolean" || typeof metadata.moderatorHelp !== "boolean") errors.push("invalid-metadata");
        if (metadata.experimentId === "hell-roots-e0" && metadata.seed !== 41001 && metadata.seed !== 41002) errors.push("invalid-fixture-seed");
        const attemptId = String(metadata.attemptId ?? "missing");
        if (ids.has(attemptId)) errors.push("duplicate-attempt"); ids.add(attemptId);
        let previousTime = 0;
        const casts = new Map<number, HellRootsEvent>(); const resolved = new Set<number>();
        let startCount = 0; let endCount = 0;
        for (const [index, candidate] of raw.events.entries()) {
            if (!object(candidate) || !finite(candidate.activeTimeMs) || !object(candidate.data)
                || candidate.sequence !== index + 1 || candidate.activeTimeMs < previousTime || typeof candidate.type !== "string") {
                errors.push(`invalid-event:${index + 1}`); continue;
            }
            previousTime = candidate.activeTimeMs;
            const payload = candidate.data;
            const fields = eventFields[candidate.type];
            if (!fields || fields.some(field => !(field in payload)) || !validPayload(candidate.type, payload)) errors.push(`invalid-payload:${candidate.type}`);
            const event = candidate as unknown as HellRootsEvent;
            if (event.type === "hell_roots_session_started") {
                startCount++; if (index !== 0 || event.data.attemptId !== attemptId || event.data.condition !== metadata.condition || event.data.seed !== metadata.seed) errors.push("inconsistent-start");
            }
            if (event.type === "hell_roots_session_ended") {
                endCount++; if (index !== raw.events.length - 1) errors.push("events-after-end");
            }
            if (event.type === "pulse_cast") {
                const id = event.data.castId;
                if (!finite(id) || !Number.isInteger(id) || casts.has(id)) errors.push("duplicate-or-invalid-cast");
                else casts.set(id, event);
                if (metadata.condition === "control" && event.data.emitterId !== "gate") errors.push("control-projection");
            }
            if (event.type === "pulse_resolved") {
                const id = Number(event.data.castId); const cast = casts.get(id);
                if (!cast || resolved.has(id) || cast.data.emitterId !== event.data.emitterId) errors.push("orphan-or-duplicate-resolution");
                if (![event.data.hits, event.data.damage, event.data.knockedBack, event.data.kills].every(finite)) errors.push("invalid-resolution");
                if (cast && Number(event.data.hits) > Number(cast.data.legalTargets)) errors.push("excess-hits");
                resolved.add(id);
            }
        }
        if (startCount !== 1) errors.push("missing-or-duplicate-start");
        if (endCount !== 1 || raw.ended !== true) errors.push("missing-or-duplicate-end");
        if ([...casts.keys()].some(id => !resolved.has(id))) errors.push("unresolved-cast");
        const attempt = raw as unknown as HellRootsAttempt;
        const group = JSON.stringify([metadata.experimentId, metadata.seed, metadata.fixtureRevision, metadata.balanceRevision,
            metadata.presetHash, metadata.sourceFingerprint, metadata.condition, metadata.inputKind, metadata.viewport, metadata.deviceLabel ?? "unobserved"]);
        const included = errors.length === 0 && raw.incompleteReasons.length === 0
            && attempt.events.at(-1)?.data.complete === true;
        result.attempts.push({ attemptId, group, included, errors: [...errors, ...raw.incompleteReasons.map(String)],
            metrics: errors.length === 0 ? metrics(attempt) : {} });
        result.errors.push(...errors.map(error => `${attemptId}:${error}`));
    }
    if (value.attempts.length === 0) result.errors.push("empty-session");
    result.valid = result.errors.length === 0;
    return result;
}

function metrics(attempt: HellRootsAttempt): ObjectValue {
    let selectedEmitter: unknown; let usefulSwitches = 0; let hits = 0; let damage = 0; let kills = 0; let knockedBack = 0;
    let firstConnection: number | null = null; let revealedAt: number | undefined;
    let operationalMs = 0; let suppressedMs = 0; let disconnectedMs = 0;
    let state = { operationalConnected: false, topologicalConnected: false, organSuppressed: false };
    let since = 0; let gateLoss = 0; let gateHp: number | undefined;
    const end = attempt.events.at(-1)?.activeTimeMs ?? 0;
    const duration = (to: number): void => {
        if (revealedAt === undefined) { since = to; return; }
        const elapsed = Math.max(0, to - Math.max(since, revealedAt));
        if (state.operationalConnected) operationalMs += elapsed;
        else if (state.topologicalConnected || state.organSuppressed) suppressedMs += elapsed;
        else disconnectedMs += elapsed;
        since = to;
    };
    for (const event of attempt.events) {
        if (event.type === "organ_revealed") revealedAt ??= event.activeTimeMs;
        if (event.type === "network_state_changed") {
            duration(event.activeTimeMs);
            state = event.data.to as typeof state;
            if (state.operationalConnected && revealedAt !== undefined) firstConnection ??= event.activeTimeMs - revealedAt;
        }
        if (event.type === "hell_roots_sample" && finite(event.data.gateHp)) {
            if (gateHp !== undefined) gateLoss += Math.max(0, gateHp - event.data.gateHp);
            gateHp = event.data.gateHp;
        }
        if (event.type === "pulse_resolved") {
            hits += Number(event.data.hits); damage += Number(event.data.damage); kills += Number(event.data.kills); knockedBack += Number(event.data.knockedBack);
            if (Number(event.data.hits) > 0) {
                if (selectedEmitter !== undefined && selectedEmitter !== event.data.emitterId) usefulSwitches++;
                selectedEmitter = event.data.emitterId;
            }
        }
    }
    const finalSummary = attempt.events.at(-1)?.data.summary;
    if (object(finalSummary) && object(finalSummary.hp) && finite(finalSummary.hp.gate) && gateHp !== undefined)
        gateLoss += Math.max(0, gateHp - finalSummary.hp.gate);
    duration(end);
    return { activeTimeMs: end, firstConnectionMs: firstConnection, operationalMs, suppressedMs, disconnectedMs,
        operationalUptime: revealedAt === undefined || end === revealedAt ? null : operationalMs / (end - revealedAt),
        usefulSwitches, casts: attempt.events.filter(e => e.type === "pulse_cast").length, hits, damage, kills, knockedBack,
        gateHpLostSampled: gateLoss, readyWithoutTargetMs: attempt.events.at(-1)?.data.summary
            && (attempt.events.at(-1)!.data.summary as ObjectValue).readyWithoutTargetMs || "unobserved", actualSpawns: attempt.events.filter(e => e.type === "enemy_spawned").length,
        hints: attempt.events.filter(e => e.type === "hint_shown").map(e => e.data.id),
        intentionalPreparation: attempt.observation?.intentionalPreparation ?? "unobserved",
        consciousUse: attempt.observation?.consciousUse ?? "unobserved", preference: attempt.observation?.preference ?? "unobserved",
        moderatorHelp: attempt.observation?.help ?? [] };
}
export function hellRootsMarkdown(report: HellRootsAnalysis): string {
    return `# Kwalifikacja eksportu Żywego Piekła\n\nFormat: ${report.valid ? "PASS" : "FAIL"}. Próby: ${report.attempts.length}.\n\n`
        + report.attempts.map(attempt => `## ${attempt.attemptId}\n\n${attempt.included ? "Kompletna próba" : "Wykluczona z porównań"}.\n\nGrupa: \`${attempt.group}\`\n\nProblemy: ${attempt.errors.join(", ") || "brak"}.\n\n\`\`\`json\n${JSON.stringify(attempt.metrics, null, 2)}\n\`\`\`\n`).join("\n")
        + "\nDane techniczne nie potwierdzają preferencji, świadomej gry ani balansu. Brak obserwacji pozostaje unobserved.\n";
}
export type { HellRootsExport };
