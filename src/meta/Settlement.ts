import { decodeTrial, normalizeTrialBook } from "./TrialBook";
import { settleTrial, type TrialReceipt } from "./TrialProgress";
import { resolveDoctrine } from "../crusade/CrusadeDoctrines";
import { areDoctrinesUnlocked } from "./DoctrineAccess";
import type { UpgradePath } from "../progression/Upgrades";
import type { RunResult } from "../run/RunSession";
import { defaultDemonId, pactIds, upgradePaths } from "./MetaIdentifiers";
import { freezeMetaProfile, maximumRecentSettlements, type MetaProfileV1 } from "./MetaProfile";
import { auraCosmeticByPath, getMasteryBadgeId, masteryBadgeThresholds } from "./Mastery";

export type FirstTimeBonusId = "first-formal-result" | `first-awakens-${UpgradePath}`
    | `first-ascendant-${UpgradePath}` | "first-victory";

export interface SettlementReceipt {
    readonly trial?: TrialReceipt;
    readonly eligible: boolean;
    readonly alreadySettled: boolean;
    readonly baseCheckpoint: string;
    readonly baseEmber: number;
    readonly activeCondemnation: number;
    readonly rewardedCondemnation: number;
    readonly pactBonus: number;
    readonly firstTimeBonuses: readonly Readonly<{ id: FirstTimeBonusId; amount: number }>[];
    readonly totalAward: number;
    readonly balance: number;
    readonly newUnlocks: readonly string[];
}

export interface RunSettlementOutcome {
    readonly status: "settled" | "duplicate" | "ineligible" | "save-failed";
    readonly receipt: SettlementReceipt;
}

export interface SettlementResult {
    readonly profile: MetaProfileV1;
    readonly receipt: SettlementReceipt;
}

export function settleRun(profile: MetaProfileV1, result: RunResult): SettlementResult {
    const metaConfig = result.metaConfig;
    const audit = result.metaAudit;
    if (result.hellRoots?.experiment === true || metaConfig === undefined || audit?.formal !== true) {
        return { profile, receipt: emptyReceipt(profile, false, false, result) };
    }
    if (profile.recentSettlementIds.includes(metaConfig.settlementId)) {
        return { profile, receipt: emptyReceipt(profile, true, true, result) };
    }

    const doctrine = resolveDoctrine(metaConfig.doctrine);
    if (doctrine.warning || (doctrine.config.id !== "baseline" && !areDoctrinesUnlocked(profile, metaConfig))) {
        return { profile, receipt: emptyReceipt(profile, false, false, result) };
    }
    const isBaseline = doctrine.config.id === "baseline";
    const checkpoint = getBaseEmber(result.outcome, result.activeTimeMs, audit.reachedGabriel);
    const activeCondemnation = pactIds.reduce((sum, id) => sum + metaConfig.pactRanks[id], 0);
    const rewardedCondemnation = pactIds.reduce((sum, id) => sum + (
        id === "unbroken-champion" && !audit.reachedGabriel ? 0 : metaConfig.pactRanks[id]
    ), 0);
    const pactBonus = Math.floor(checkpoint.amount * Math.min(9, rewardedCondemnation) * 0.08);
    const firstTimeBonuses: Array<Readonly<{ id: FirstTimeBonusId; amount: number }>> = [];
    const newUnlocks: string[] = [];
    if (isBaseline && result.outcome === "won" && !areDoctrinesUnlocked(profile, metaConfig)) {
        newUnlocks.push("crusade-doctrines");
    }
    if (!profile.completedChallenges.includes("first-formal-result")) {
        firstTimeBonuses.push({ id: "first-formal-result", amount: 5 });
    }
    const demon = profile.demons[metaConfig.demonId] ?? profile.demons[defaultDemonId]!;
    for (const path of audit.awakenedPaths) {
        if (!demon.paths[path].awakened) firstTimeBonuses.push({ id: `first-awakens-${path}`, amount: 10 });
    }
    const ascendantPath = result.build.ascendantPath;
    if (ascendantPath !== undefined && !demon.paths[ascendantPath].ascendant) {
        firstTimeBonuses.push({ id: `first-ascendant-${ascendantPath}`, amount: 15 });
    }
    const recordKey = createCircleRecordKey(metaConfig.demonId, metaConfig.circleId, metaConfig.arenaId);
    const doctrineKey = `${recordKey}:${doctrine.config.id}`;
    const previousRecord = isBaseline ? profile.circleRecords[recordKey] : profile.doctrineRecords?.[doctrineKey];
    if (result.outcome === "won" && !profile.completedChallenges.includes("first-victory")) {
        firstTimeBonuses.push({ id: "first-victory", amount: 20 });
        if (!profile.circleEntitlements.includes("second-circle-entitlement")) {
            newUnlocks.push("second-circle-entitlement");
        }
    }
    const nextPactRanks = { ...profile.unlockedPactRanks };
    if (result.outcome === "won") {
        for (const id of pactIds) {
            const current = profile.unlockedPactRanks[id];
            const active = metaConfig.pactRanks[id];
            const next = current === 0 ? 1 : active === current && current < 3 ? current + 1 : current;
            if (next > current) {
                nextPactRanks[id] = next;
                newUnlocks.push(`${id}-rank-${next}`);
            }
        }
    }
    const firstTimeTotal = firstTimeBonuses.reduce((sum, bonus) => sum + bonus.amount, 0);
    const totalAward = checkpoint.amount + pactBonus + firstTimeTotal;
    const nextPaths = Object.fromEntries(upgradePaths.map((path) => [path, Object.freeze({
        awakened: demon.paths[path].awakened || audit.awakenedPaths.includes(path),
        ascendant: demon.paths[path].ascendant || ascendantPath === path,
        awakensActivations: demon.paths[path].awakensActivations + (audit.awakenedPaths.includes(path) ? 1 : 0),
        ascendantActivations: demon.paths[path].ascendantActivations + (ascendantPath === path ? 1 : 0),
    })])) as typeof demon.paths;
    const nextRecord = Object.freeze({
        completions: (previousRecord?.completions ?? 0) + 1,
        victories: (previousRecord?.victories ?? 0) + (result.outcome === "won" ? 1 : 0),
        highestWinningCondemnation: result.outcome === "won"
            ? Math.max(previousRecord?.highestWinningCondemnation ?? 0, activeCondemnation)
            : previousRecord?.highestWinningCondemnation ?? 0,
        ...(previousRecord?.bestActiveTimeMs === undefined || result.activeTimeMs < previousRecord.bestActiveTimeMs
            ? { bestActiveTimeMs: result.activeTimeMs }
            : { bestActiveTimeMs: previousRecord.bestActiveTimeMs }),
    });
    const challengeIds = firstTimeBonuses.map((bonus) => bonus.id);
    const unlockedCosmetics = [...demon.unlockedCosmetics];
    const masteryMarkers = [...demon.masteryMarkers];
    if (result.outcome === "won" && ascendantPath !== undefined) {
        const auraId = auraCosmeticByPath[ascendantPath];
        if (!unlockedCosmetics.includes(auraId)) {
            unlockedCosmetics.push(auraId);
            newUnlocks.push(auraId);
        }
    }
    if (result.outcome === "won") {
        for (const threshold of masteryBadgeThresholds) {
            const markerId = getMasteryBadgeId(threshold);
            if (activeCondemnation >= threshold && !masteryMarkers.includes(markerId)) {
                masteryMarkers.push(markerId);
                newUnlocks.push(markerId);
            }
        }
    }
    const nextDemonRecord = {
        completions: demon.record.completions + 1,
        victories: demon.record.victories + (result.outcome === "won" ? 1 : 0),
        highestWinningCondemnation: result.outcome === "won"
            ? Math.max(demon.record.highestWinningCondemnation, activeCondemnation)
            : demon.record.highestWinningCondemnation,
    };
    const trial = settleTrial(profile.trialBook, result);
    const nextProfile = freezeMetaProfile({
        ...profile,
        trialBook: trial.book,
        ember: {
            ...profile.ember,
            balance: profile.ember.balance + totalAward,
            totalEarned: profile.ember.totalEarned + totalAward,
        },
        circleEntitlements: [...new Set([
            ...profile.circleEntitlements,
            ...newUnlocks.filter((id) => id === "second-circle-entitlement"),
        ])],
        unlockedPactRanks: nextPactRanks,
        demons: {
            ...profile.demons,
            [metaConfig.demonId]: {
                ...demon,
                paths: nextPaths,
                unlockedCosmetics,
                masteryMarkers,
                record: nextDemonRecord,
            },
        },
        ...(isBaseline ? { circleRecords: { ...profile.circleRecords, [recordKey]: nextRecord } }
            : { doctrineRecords: { ...profile.doctrineRecords, [doctrineKey]: nextRecord } }),
        completedChallenges: [...new Set([...profile.completedChallenges, ...challengeIds])],
        recentSettlementIds: [...profile.recentSettlementIds, metaConfig.settlementId]
            .slice(-maximumRecentSettlements),
    });
    return {
        profile: nextProfile,
        receipt: Object.freeze({
            ...(trial.receipt === undefined ? {} : { trial: trial.receipt }),
            eligible: true,
            alreadySettled: false,
            baseCheckpoint: checkpoint.id,
            baseEmber: checkpoint.amount,
            activeCondemnation,
            rewardedCondemnation,
            pactBonus,
            firstTimeBonuses: Object.freeze(firstTimeBonuses.map((bonus) => Object.freeze(bonus))),
            totalAward,
            balance: nextProfile.ember.balance,
            newUnlocks: Object.freeze(newUnlocks),
        }),
    };
}

export function getBaseEmber(
    outcome: RunResult["outcome"],
    activeTimeMs: number,
    reachedGabriel: boolean,
): Readonly<{ id: string; amount: number }> {
    if (outcome === "won") return { id: "victory", amount: 100 };
    if (reachedGabriel) return { id: "gabriel", amount: 20 };
    const seconds = Math.floor(Math.max(0, activeTimeMs) / 1_000);
    if (seconds >= 420) return { id: "07:00", amount: 10 };
    if (seconds >= 180) return { id: "03:00", amount: 5 };
    return { id: "before-03:00", amount: 0 };
}

export function createCircleRecordKey(demonId: string, circleId: string, arenaId: string): string {
    return `${demonId}:${circleId}:${arenaId}`;
}

function emptyReceipt(profile: MetaProfileV1, eligible: boolean, alreadySettled: boolean, result: RunResult): SettlementReceipt {
    const trial = decodeTrial(result.metaConfig?.trial);
    const book = normalizeTrialBook(profile.trialBook);
    return Object.freeze({
        ...(trial === undefined ? {} : { trial: Object.freeze({ id: trial.id, status: "ineligible" as const, paths: book.paths }) }),
        eligible,
        alreadySettled,
        baseCheckpoint: "none",
        baseEmber: 0,
        activeCondemnation: 0,
        rewardedCondemnation: 0,
        pactBonus: 0,
        firstTimeBonuses: Object.freeze([]),
        totalAward: 0,
        balance: profile.ember.balance,
        newUnlocks: Object.freeze([]),
    });
}
