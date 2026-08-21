import type { InputSource } from "./input/InputVector";
import type { PauseReason } from "./run/PauseReasons";
import type { RunSnapshot } from "./run/RunSession";

export const gameEvents = {
    inputSourceChanged: "input-source-changed",
    pauseChanged: "pause-changed",
    touchVectorChanged: "touch-vector-changed",
    runSnapshotChanged: "run-snapshot-changed",
    gateWarning: "gate-warning",
} as const;

export const registryKeys = {
    pauseState: "pause-state",
    runSnapshot: "run-snapshot",
} as const;

export interface PauseChangedPayload {
    readonly paused: boolean;
    readonly reasons: readonly PauseReason[];
}

export interface InputSourceChangedPayload {
    readonly source: InputSource;
}

export interface GateWarningPayload {
    readonly direction: "lewo" | "prawo" | "góra" | "dół";
}

export type RunSnapshotPayload = RunSnapshot;
