import type { RunMetaConfig, RunMetaSelection } from "../meta/RunMetaConfig";

export type RunRestartAction = "fresh" | "replay";

export interface RunStartData {
    readonly seed?: number;
    readonly metaSelection?: RunMetaSelection;
    readonly replayMetaConfig?: RunMetaConfig;
}

export function getRunStartData(
    action: RunRestartAction,
    completedSeed: number,
    freshSelection: RunMetaSelection,
    completedMetaConfig?: RunMetaConfig,
): RunStartData {
    if (action === "replay") {
        return {
            seed: completedSeed,
            ...(completedMetaConfig === undefined ? { metaSelection: freshSelection } : { replayMetaConfig: completedMetaConfig }),
        };
    }
    return { metaSelection: completedMetaConfig ?? freshSelection };
}
