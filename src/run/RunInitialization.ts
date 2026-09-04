import { createPactRunProfile, getPactGateMaxHp, type PactRunProfile } from "../meta/PactRules";
import {
    createDefaultRunMetaSelection,
    createReplayRunMetaConfig,
    createRunMetaConfig,
    type RunMetaConfig,
    type RunMetaSelection,
} from "../meta/RunMetaConfig";
import type { RunSeed } from "../progression/SeededRandom";
import type { RunConfig } from "./RunSession";

export interface RunInitialization {
    readonly metaConfig: RunMetaConfig;
    readonly pactProfile: PactRunProfile;
    readonly sessionConfig: RunConfig;
    readonly offerSeed: number;
    readonly gateSeed: number;
}

export function createRunInitialization(options: {
    readonly runSeed: RunSeed;
    readonly selection?: RunMetaSelection;
    readonly replayMetaConfig?: RunMetaConfig;
    readonly leviathanMaxHp: number;
    readonly gateMaxHp: number;
    readonly broodLimit: number;
}): RunInitialization {
    const metaConfig = options.replayMetaConfig === undefined
        ? createRunMetaConfig(options.selection ?? createDefaultRunMetaSelection(), options.runSeed)
        : createReplayRunMetaConfig(options.replayMetaConfig, options.runSeed);
    const pactProfile = createPactRunProfile(metaConfig.pactRanks);
    return Object.freeze({
        metaConfig,
        pactProfile,
        sessionConfig: Object.freeze({
            leviathanMaxHp: options.leviathanMaxHp,
            gateMaxHp: getPactGateMaxHp(options.gateMaxHp, pactProfile),
            broodLimit: options.broodLimit,
        }),
        offerSeed: options.runSeed.streams.offers,
        gateSeed: options.runSeed.streams.gate,
    });
}
