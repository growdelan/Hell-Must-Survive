import { decodeTrial, type TrialSelection, type TrialId } from "./TrialBook";
import { resolveDoctrine, type DoctrineConfig } from "../crusade/CrusadeDoctrines";
import type { RunSeed, RunSeedSource } from "../progression/SeededRandom";
import { balanceRevision } from "../telemetry/BalanceRunTrace";
import {
    defaultArenaId,
    defaultAwakensVariantId,
    defaultCircleId,
    defaultDemonId,
    pactIds,
    type ArenaId,
    type AwakensVariantId,
    type CircleId,
    type DemonId,
    type PactId,
} from "./MetaIdentifiers";
import type { AuraCosmeticId } from "./Mastery";

export const metaContentRevision = "prd-010-m133-v1";

export interface RunMetaSelection {
    readonly trial?: TrialSelection;
    readonly trialWarning?: string;
    readonly equippedTitle?: TrialId;
    readonly doctrine?: DoctrineConfig;
    readonly doctrineWarning?: string;
    readonly demonId: DemonId;
    readonly circleId: CircleId;
    readonly arenaId: ArenaId;
    readonly awakensVariants: Readonly<{
        gluttony: AwakensVariantId;
        abyss: AwakensVariantId;
        hellspawn: AwakensVariantId;
    }>;
    readonly pactRanks: Readonly<Record<PactId, number>>;
    readonly cosmeticId?: AuraCosmeticId;
}

export interface RunMetaConfig extends RunMetaSelection {
    readonly settlementId: string;
    readonly seed: number;
    readonly seedSource: RunSeedSource;
    readonly contentRevision: string;
    readonly balanceRevision: string;
}

export type SettlementIdFactory = () => string;

let fallbackSettlementSequence = 0;

export function createDefaultRunMetaSelection(): RunMetaSelection {
    return freezeSelection({
        demonId: defaultDemonId,
        circleId: defaultCircleId,
        arenaId: defaultArenaId,
        awakensVariants: {
            gluttony: defaultAwakensVariantId,
            abyss: defaultAwakensVariantId,
            hellspawn: defaultAwakensVariantId,
        },
        pactRanks: Object.fromEntries(pactIds.map((id) => [id, 0])) as Record<PactId, number>,
    });
}

export function createRunMetaConfig(
    selection: RunMetaSelection,
    seed: RunSeed,
    createSettlementId: SettlementIdFactory = generateSettlementId,
): RunMetaConfig {
    const frozenSelection = freezeSelection(selection);
    return Object.freeze({
        ...frozenSelection,
        doctrine: resolveDoctrine(selection.doctrine).config,
        settlementId: createSettlementId(),
        seed: seed.root,
        seedSource: seed.source,
        contentRevision: metaContentRevision,
        balanceRevision,
    });
}

export function createReplayRunMetaConfig(
    previous: RunMetaConfig,
    seed: RunSeed,
    createSettlementId: SettlementIdFactory = generateSettlementId,
): RunMetaConfig {
    const selection = freezeSelection(previous);
    return Object.freeze({
        ...selection,
        doctrine: resolveDoctrine(previous.doctrine).config,
        settlementId: createSettlementId(),
        seed: seed.root,
        seedSource: "replay",
        contentRevision: previous.contentRevision,
        balanceRevision: previous.balanceRevision,
    });
}

export function generateSettlementId(): string {
    const cryptoSource = globalThis.crypto;
    if (typeof cryptoSource?.randomUUID === "function") {
        return cryptoSource.randomUUID();
    }
    if (typeof cryptoSource?.getRandomValues === "function") {
        const values = cryptoSource.getRandomValues(new Uint32Array(4));
        return [...values].map((value) => value.toString(16).padStart(8, "0")).join("-");
    }
    fallbackSettlementSequence += 1;
    return `fallback-${Date.now().toString(36)}-${fallbackSettlementSequence.toString(36)}`;
}

function freezeSelection(selection: RunMetaSelection): RunMetaSelection {
    const doctrine = resolveDoctrine(selection.doctrine);
    const warning = doctrine.warning ?? selection.doctrineWarning;
    const trial = decodeTrial(selection.trial);
    return Object.freeze({
        ...(selection.doctrine === undefined ? {} : { doctrine: doctrine.config }),
        ...(warning === undefined ? {} : { doctrineWarning: warning }),
        ...(trial === undefined ? {} : { trial }),
        ...(selection.trial !== undefined && trial === undefined ? { trialWarning: "Zdjęto nieobsługiwaną próbę." }
            : selection.trialWarning === undefined ? {} : { trialWarning: selection.trialWarning }),
        ...(selection.equippedTitle === undefined ? {} : { equippedTitle: selection.equippedTitle }),
        demonId: selection.demonId,
        circleId: selection.circleId,
        arenaId: selection.arenaId,
        awakensVariants: Object.freeze({ ...selection.awakensVariants }),
        pactRanks: Object.freeze({ ...selection.pactRanks }),
        ...(selection.cosmeticId === undefined ? {} : { cosmeticId: selection.cosmeticId }),
    });
}
