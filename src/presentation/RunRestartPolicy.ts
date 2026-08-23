export type RunRestartAction = "fresh" | "replay";

export interface RunStartData {
    readonly seed?: number;
}

export function getRunStartData(action: RunRestartAction, completedSeed: number): RunStartData {
    return action === "replay" ? { seed: completedSeed } : {};
}
