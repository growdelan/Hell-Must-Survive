import type { InputSource } from "./input/InputVector";
import type { PauseReason } from "./run/PauseReasons";

export const gameEvents = {
    inputSourceChanged: "input-source-changed",
    pauseChanged: "pause-changed",
    touchVectorChanged: "touch-vector-changed",
} as const;

export const registryKeys = {
    pauseState: "pause-state",
} as const;

export interface PauseChangedPayload {
    readonly paused: boolean;
    readonly reasons: readonly PauseReason[];
}

export interface InputSourceChangedPayload {
    readonly source: InputSource;
}
