import type { WorldPoint } from "../combat/Combat";
import type { HellRootsMode } from "./HellRootsContext";
import { hellRootsParameters, type HellRootsConnection } from "./HellRootsConnectivity";

export type HellRootsEmitter = "gate" | "organ";
export type HellRootsState = "hidden" | "disconnected" | "suppressed" | "connected" | "selected";
export interface HellRootsSnapshot {
    readonly mode: HellRootsMode;
    readonly state: HellRootsState;
    readonly emitter: HellRootsEmitter;
    readonly projectionAvailable: boolean;
    readonly activeTimeMs: number;
    readonly dwellMs: number;
    readonly organ?: WorldPoint;
    readonly connection?: HellRootsConnection;
    readonly cooldownRemainingMs: number;
}

export class HellRootsRuntime {
    private activeTimeMs = 0;
    private dwellMs = 0;
    private emitter: HellRootsEmitter = "gate";
    private snapshot: HellRootsSnapshot;

    public constructor(public readonly mode: HellRootsMode) {
        this.snapshot = Object.freeze({ mode, state: "hidden", emitter: "gate", projectionAvailable: false,
            activeTimeMs: 0, dwellMs: 0, cooldownRemainingMs: 0 });
    }

    public getSnapshot(): HellRootsSnapshot { return this.snapshot; }

    public advance(input: {
        readonly deltaMs: number;
        readonly active: boolean;
        readonly ownsPulse: boolean;
        readonly player: WorldPoint;
        readonly organ?: WorldPoint;
        readonly connection?: HellRootsConnection;
        readonly cooldownRemainingMs: number;
    }): HellRootsSnapshot {
        if (!input.active) return this.snapshot;
        const delta = Number.isFinite(input.deltaMs) ? Math.max(0, input.deltaMs) : 0;
        this.activeTimeMs += delta;
        const organ = input.organ;
        const hasOrgan = organ !== undefined && Number.isFinite(organ.x) && Number.isFinite(organ.y);
        const available = hasOrgan && input.ownsPulse && (this.mode === "projection"
            ? input.connection !== undefined && !input.connection.organSuppressed
            : this.mode === "network" && input.connection?.operationalConnected === true);
        const distance = hasOrgan ? Math.hypot(input.player.x - organ.x, input.player.y - organ.y) : Infinity;
        if (!available || !Number.isFinite(distance) || distance > hellRootsParameters.exitRadius) {
            this.emitter = "gate";
            this.dwellMs = 0;
        } else if (distance <= hellRootsParameters.enterRadius) {
            this.dwellMs = Math.min(hellRootsParameters.dwellMs, this.dwellMs + delta);
            if (this.dwellMs >= hellRootsParameters.dwellMs) this.emitter = "organ";
        } else this.dwellMs = 0;
        const state: HellRootsState = !hasOrgan || !input.ownsPulse || this.mode === "off" || this.mode === "control"
            ? "hidden" : available ? this.emitter === "organ" ? "selected" : "connected"
                : input.connection?.organSuppressed || input.connection?.topologicalConnected ? "suppressed" : "disconnected";
        this.snapshot = Object.freeze({ mode: this.mode, state, emitter: this.emitter, projectionAvailable: available,
            activeTimeMs: this.activeTimeMs, dwellMs: this.dwellMs,
            ...(hasOrgan ? { organ: Object.freeze({ ...organ }) } : {}),
            ...(input.connection === undefined ? {} : { connection: input.connection }),
            cooldownRemainingMs: Number.isFinite(input.cooldownRemainingMs) ? Math.max(0, input.cooldownRemainingMs) : 0,
        });
        return this.snapshot;
    }
}
