import type { HellRootsMode } from "./HellRootsContext";
import type { HellRootsSnapshot, HellRootsEmitter } from "./HellRootsRuntime";

export interface HellRootsMetadata {
    readonly schemaVersion: 1;
    readonly experimentId: "hell-roots-e0" | "hell-roots-v1";
    readonly attemptId: string;
    readonly participantId: string;
    readonly sessionId: string;
    readonly condition: Exclude<HellRootsMode, "off">;
    readonly seed: number;
    readonly fixtureRevision: string;
    readonly balanceRevision: string;
    readonly appVersion: string;
    readonly gitCommit: string;
    readonly sourceDirty: boolean;
    readonly sourceFingerprint: string;
    readonly presetHash: string;
    readonly inputKind: string;
    readonly viewport: { width: number; height: number };
    readonly moderatorHelp: boolean;
    readonly deviceLabel?: string;
}
export type HellRootsEventName = "hell_roots_session_started" | "organ_revealed" | "network_state_changed"
    | "emitter_changed" | "pulse_cast" | "pulse_resolved" | "organ_unavailable" | "hint_shown"
    | "hell_roots_sample" | "hell_roots_session_ended" | "enemy_spawned";
export interface HellRootsEvent {
    readonly sequence: number;
    readonly activeTimeMs: number;
    readonly type: HellRootsEventName;
    readonly data: Readonly<Record<string, unknown>>;
}
export interface HellRootsAttempt {
    readonly metadata: HellRootsMetadata;
    readonly events: HellRootsEvent[];
    readonly incompleteReasons: string[];
    ended: boolean;
    observation: { intentionalPreparation: string | null; consciousUse: string | null; preference: string | null; help: string[] };
}
export interface HellRootsExport {
    readonly schemaVersion: 1;
    readonly sessionId: string;
    readonly attempts: readonly HellRootsAttempt[];
}
const bytes = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).byteLength;

export class HellRootsTelemetry {
    private readonly attempts: HellRootsAttempt[] = [];
    private current?: HellRootsAttempt;
    private previous?: HellRootsSnapshot;
    private lastSampleMs = -1000;
    private revealed = false;
    public transportFailed = false;
    public constructor(public readonly sessionId: string, private readonly limitBytes = 2 * 1024 * 1024) {
        if (!Number.isSafeInteger(limitBytes) || limitBytes < 4096) throw new Error("Niepoprawny limit eksportu.");
    }
    public get nearLimit(): boolean { return bytes(this.export()) >= this.limitBytes * 0.85; }
    public get currentAttempt(): HellRootsAttempt | undefined { return this.current; }
    public export(): HellRootsExport { return JSON.parse(JSON.stringify({ schemaVersion: 1, sessionId: this.sessionId, attempts: this.attempts.map(attempt => ({ ...attempt, metadata: { ...attempt.metadata, moderatorHelp: attempt.observation.help.length > 0 } })) })); }
    public serialize(): string { return JSON.stringify(this.export(), null, 0); }

    public start(metadata: HellRootsMetadata): boolean {
        if (this.current && !this.current.ended) this.finish(this.current.events.at(-1)?.activeTimeMs ?? 0, "interrupted", {});
        const attempt: HellRootsAttempt = { metadata, events: [], incompleteReasons: [], ended: false,
            observation: { intentionalPreparation: null, consciousUse: null, preference: null, help: [] } };
        if (bytes({ ...this.export(), attempts: [...this.attempts, attempt] }) > this.limitBytes - 2048) return false;
        this.attempts.push(attempt); this.current = attempt; this.previous = undefined; this.lastSampleMs = -1000; this.revealed = false;
        return this.record("hell_roots_session_started", 0, metadata as unknown as Record<string, unknown>);
    }
    public record(type: HellRootsEventName, activeTimeMs: number, data: Readonly<Record<string, unknown>>): boolean {
        const attempt = this.current;
        if (!attempt || attempt.ended) return false;
        if (!Number.isFinite(activeTimeMs) || activeTimeMs < (attempt.events.at(-1)?.activeTimeMs ?? 0)) {
            this.incomplete("invalid-time"); return false;
        }
        const event = { sequence: attempt.events.length + 1, activeTimeMs, type, data };
        try {
            const serialized = JSON.stringify(event, (_key, value) => {
                if (typeof value === "number" && !Number.isFinite(value)) throw new Error("non-finite");
                return value;
            });
            if (bytes(this.export()) + new TextEncoder().encode(serialized).byteLength + 1 > this.limitBytes - 1024) {
                this.incomplete("buffer-limit"); return false;
            }
            attempt.events.push(JSON.parse(serialized));
            return true;
        } catch { this.incomplete("invalid-event"); return false; }
    }
    private incomplete(reason: string): void {
        if (this.current && !this.current.incompleteReasons.includes(reason)) this.current.incompleteReasons.push(reason);
    }
    public observe(snapshot: HellRootsSnapshot, now: number, sample: Readonly<Record<string, unknown>>): void {
        if (snapshot.organ && !this.revealed) {
            this.record("organ_revealed", now, { organId: "organ-1", position: snapshot.organ, reason: "pulse-owned" });
            this.revealed = true;
        }
        const state = (value?: HellRootsSnapshot) => ({ topologicalConnected: value?.connection?.topologicalConnected ?? false,
            operationalConnected: value?.connection?.operationalConnected ?? false, organSuppressed: value?.connection?.organSuppressed ?? false });
        if (JSON.stringify(state(this.previous)) !== JSON.stringify(state(snapshot)) || !this.previous) {
            this.record("network_state_changed", now, { from: state(this.previous), to: state(snapshot), reason: "world-update",
                gridRevision: snapshot.connection?.gridRevision ?? 0, suppressionRevision: snapshot.connection?.suppressionRevision ?? 0 });
        }
        if ((this.previous?.emitter ?? "gate") !== snapshot.emitter) {
            this.record("emitter_changed", now, { from: this.previous?.emitter ?? "gate", to: snapshot.emitter,
                reason: snapshot.projectionAvailable ? "movement" : "unavailable", cooldownRemainingMs: snapshot.cooldownRemainingMs });
        }
        if (now - this.lastSampleMs >= 1000) {
            this.lastSampleMs = now;
            this.record("hell_roots_sample", now, { ...sample, emitterId: snapshot.emitter, ...state(snapshot),
                cooldownRemainingMs: snapshot.cooldownRemainingMs, readyWithoutTarget: snapshot.cooldownRemainingMs === 0 });
        }
        this.previous = snapshot;
    }
    public cast(now: number, castId: number, emitterId: HellRootsEmitter, rank: number, ascended: boolean, legalTargets: number): void {
        this.record("pulse_cast", now, { castId, emitterId, rank, ascended, legalTargets });
    }
    public finish(now: number, reason: string, summary: Readonly<Record<string, unknown>>): void {
        if (!this.current || this.current.ended) return;
        if (reason === "interrupted" || reason === "page-hidden-exit") this.incomplete("interrupted");
        this.record("hell_roots_session_ended", now, { reason, complete: this.current.incompleteReasons.length === 0, summary });
        this.current.ended = true;
    }
    public observeModerator(observation: HellRootsAttempt["observation"]): boolean {
        if (!this.current) return false;
        const old = this.current.observation;
        this.current.observation = JSON.parse(JSON.stringify(observation));
        if (bytes(this.export()) > this.limitBytes - 1024) { this.current.observation = old; this.incomplete("buffer-limit"); return false; }
        return true;
    }
    public async send(collector?: (json: string) => Promise<void>): Promise<boolean> {
        if (!collector) return false;
        try { await collector(this.serialize()); this.transportFailed = false; return true; }
        catch { this.transportFailed = true; return false; }
    }
}
