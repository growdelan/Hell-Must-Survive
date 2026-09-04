import { describe, expect, it } from "vitest";

import type { RunResult } from "../run/RunSession";
import { createDefaultMetaProfile, decodeMetaProfile, encodeMetaProfile } from "./MetaProfile";
import { createDefaultRunMetaSelection, createRunMetaConfig } from "./RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";
import { getBaseEmber, settleRun } from "./Settlement";

describe("bazowa nagroda Żaru", () => {
    it.each([
        [0, 0], [29_999, 0], [30_000, 1], [59_999, 1], [60_000, 2], [149_999, 4], [150_000, 5],
        [179_999, 5], [180_000, 30], [359_999, 30], [360_000, 60], [539_999, 60], [540_000, 100],
        [719_999, 100], [720_000, 150],
    ])("porażka po %i ms daje %i", (activeTimeMs, expected) => {
        expect(getBaseEmber("lost", activeTimeMs, false).amount).toBe(expected);
    });

    it("wejście Gabriela i zwycięstwo mają najwyższe checkpointy", () => {
        expect(getBaseEmber("lost", 100, true)).toEqual({ id: "gabriel", amount: 180 });
        expect(getBaseEmber("won", 100, true)).toEqual({ id: "victory", amount: 280 });
    });
});

describe("settlement runu", () => {
    it("przyznaje wszystkie nowe bonusy profilu i prawo Drugiego Kręgu", () => {
        const result = createResult({
            outcome: "won",
            reason: "gabriel-defeated",
            awakenedPaths: ["gluttony", "abyss"],
            firstAwakenedPath: "gluttony",
            ascendantPath: "gluttony",
            reachedGabriel: true,
        });
        const settled = settleRun(createDefaultMetaProfile(), result);

        expect(settled.receipt.firstTimeBonuses).toEqual([
            { id: "first-formal-result", amount: 50 },
            { id: "first-awakens-gluttony", amount: 50 },
            { id: "first-awakens-abyss", amount: 50 },
            { id: "first-ascendant-gluttony", amount: 80 },
            { id: "first-victory", amount: 100 },
        ]);
        expect(settled.receipt.totalAward).toBe(610);
        expect(settled.profile.ember).toEqual({ balance: 610, totalEarned: 610, totalSpent: 0 });
        expect(settled.profile.circleEntitlements).toContain("second-circle-entitlement");
        expect(settled.profile.unlockedPactRanks).toEqual({
            "broken-bastion": 1,
            "blood-price": 1,
            "unbroken-champion": 1,
        });
        expect(settled.profile.demons.leviathan?.paths.gluttony).toMatchObject({
            awakened: true,
            ascendant: true,
            awakensActivations: 1,
            ascendantActivations: 1,
        });
    });

    it("mnoży tylko bazę, zaokrągla w dół i wyłącza Unbroken Champion przed Gabrielem", () => {
        const selection = {
            ...createDefaultRunMetaSelection(),
            pactRanks: { "broken-bastion": 1, "blood-price": 2, "unbroken-champion": 3 },
        } as const;
        const result = createResult({ activeTimeMs: 180_000, selection });
        const settled = settleRun(createDefaultMetaProfile(), result);

        expect(settled.receipt).toMatchObject({
            baseEmber: 30,
            activeCondemnation: 6,
            rewardedCondemnation: 3,
            pactBonus: 7,
            totalAward: 87,
        });
    });

    it("uwzględnia Unbroken Champion po wejściu Gabriela", () => {
        const selection = {
            ...createDefaultRunMetaSelection(),
            pactRanks: { "broken-bastion": 1, "blood-price": 2, "unbroken-champion": 3 },
        } as const;
        const settled = settleRun(createDefaultMetaProfile(), createResult({
            activeTimeMs: 180_000,
            reachedGabriel: true,
            selection,
        }));

        expect(settled.receipt).toMatchObject({ baseEmber: 180, rewardedCondemnation: 6, pactBonus: 86 });
    });

    it("jest idempotentny dla tego samego settlementId", () => {
        const result = createResult({ settlementId: "same-settlement" });
        const first = settleRun(createDefaultMetaProfile(), result);
        const duplicate = settleRun(first.profile, result);

        expect(duplicate.profile).toBe(first.profile);
        expect(duplicate.receipt).toMatchObject({ alreadySettled: true, totalAward: 0, balance: 50 });
    });

    it("pozostaje idempotentny po ponownym odczycie profilu", () => {
        const result = createResult({ settlementId: "persisted-settlement", activeTimeMs: 180_000 });
        const first = settleRun(createDefaultMetaProfile(), result);
        const reloaded = decodeMetaProfile(encodeMetaProfile(first.profile)).profile;
        const duplicate = settleRun(reloaded, result);

        expect(duplicate.receipt.alreadySettled).toBe(true);
        expect(duplicate.profile.ember).toEqual(first.profile.ember);
    });

    it("nie rozlicza runu nieformalnego", () => {
        const initial = createDefaultMetaProfile();
        const settled = settleRun(initial, createResult({ formal: false }));

        expect(settled.profile).toBe(initial);
        expect(settled.receipt).toMatchObject({ eligible: false, totalAward: 0 });
    });

    it("rozlicza osobno identyczny seed z różnymi settlementami", () => {
        const first = settleRun(createDefaultMetaProfile(), createResult({ settlementId: "settlement-a" }));
        const second = settleRun(first.profile, createResult({ settlementId: "settlement-b" }));

        expect(first.receipt.totalAward).toBe(50);
        expect(second.receipt.totalAward).toBe(0);
        expect(second.profile.recentSettlementIds).toEqual(["settlement-a", "settlement-b"]);
    });

    it("nie przyznaje ponownie globalnego bonusu zwycięstwa bez rekordu bieżącej pary", () => {
        const profile = {
            ...createDefaultMetaProfile(),
            completedChallenges: ["first-victory"],
            circleRecords: {},
        };
        const settled = settleRun(profile, createResult({
            outcome: "won",
            reason: "gabriel-defeated",
            reachedGabriel: true,
        }));

        expect(settled.receipt.firstTimeBonuses.map(({ id }) => id)).not.toContain("first-victory");
    });

    it("odblokowuje następne rangi wyłącznie po zwycięstwie z najwyższą dostępną rangą", () => {
        const initial = {
            ...createDefaultMetaProfile(),
            unlockedPactRanks: { "broken-bastion": 1, "blood-price": 1, "unbroken-champion": 1 },
            completedChallenges: ["first-formal-result", "first-victory"],
        };
        const selection = {
            ...createDefaultRunMetaSelection(),
            pactRanks: { "broken-bastion": 1, "blood-price": 0, "unbroken-champion": 1 },
        } as const;
        const won = settleRun(initial, createResult({
            settlementId: "rank-chain-win",
            outcome: "won",
            reason: "gabriel-defeated",
            reachedGabriel: true,
            selection,
        }));
        const lost = settleRun(won.profile, createResult({
            settlementId: "rank-chain-loss",
            selection: { ...selection, pactRanks: { ...selection.pactRanks, "broken-bastion": 2 } },
        }));

        expect(won.profile.unlockedPactRanks).toEqual({
            "broken-bastion": 2,
            "blood-price": 1,
            "unbroken-champion": 2,
        });
        expect(lost.profile.unlockedPactRanks).toEqual(won.profile.unlockedPactRanks);
    });

    it("zapisuje mistrzostwo demona oraz odblokowuje aurę i odznaki bez duplikatów", () => {
        const selection = {
            ...createDefaultRunMetaSelection(),
            pactRanks: { "broken-bastion": 3, "blood-price": 3, "unbroken-champion": 3 },
        } as const;
        const first = settleRun(createDefaultMetaProfile(), createResult({
            settlementId: "mastery-one",
            outcome: "won",
            reason: "gabriel-defeated",
            awakenedPaths: ["abyss"],
            ascendantPath: "abyss",
            reachedGabriel: true,
            selection,
        }));
        const second = settleRun(first.profile, createResult({
            settlementId: "mastery-two",
            outcome: "won",
            reason: "gabriel-defeated",
            awakenedPaths: ["abyss"],
            ascendantPath: "abyss",
            reachedGabriel: true,
            selection,
        }));
        const demon = second.profile.demons.leviathan!;

        expect(demon.record).toEqual({ completions: 2, victories: 2, highestWinningCondemnation: 9 });
        expect(demon.paths.abyss).toMatchObject({ awakensActivations: 2, ascendantActivations: 2 });
        expect(demon.unlockedCosmetics).toEqual(["aura-abyss"]);
        expect(demon.masteryMarkers).toEqual(["condemnation-3", "condemnation-6", "condemnation-9"]);
    });
});

function createResult(options: {
    readonly settlementId?: string;
    readonly activeTimeMs?: number;
    readonly outcome?: RunResult["outcome"];
    readonly reason?: RunResult["reason"];
    readonly awakenedPaths?: NonNullable<RunResult["metaAudit"]>["awakenedPaths"];
    readonly firstAwakenedPath?: NonNullable<RunResult["metaAudit"]>["firstAwakenedPath"];
    readonly ascendantPath?: RunResult["build"]["ascendantPath"];
    readonly reachedGabriel?: boolean;
    readonly formal?: boolean;
    readonly selection?: ReturnType<typeof createDefaultRunMetaSelection>;
} = {}): RunResult {
    const selection = options.selection ?? createDefaultRunMetaSelection();
    const metaConfig = createRunMetaConfig(selection, createRunSeed(77, "crypto"), () => options.settlementId ?? "settlement");
    return {
        runId: 1,
        outcome: options.outcome ?? "lost",
        reason: options.reason ?? "leviathan-destroyed",
        seed: 77,
        activeTimeMs: options.activeTimeMs ?? 0,
        leviathanHp: 0,
        gateHp: 650,
        enemiesDefeated: 0,
        build: {
            level: 1,
            pathPoints: { gluttony: 0, abyss: 0, hellspawn: 0 },
            ...(options.ascendantPath === undefined ? {} : { ascendantPath: options.ascendantPath }),
            upgrades: [],
        },
        stats: { enemiesDefeated: 0, devouredEnemies: 0 },
        hp: { leviathan: { current: 0, max: 420 }, gate: { current: 650, max: 650 } },
        corruption: { finalCoverage: 0, maximumCoverage: 0, highestStage: "stain" },
        metaConfig,
        metaAudit: {
            formal: options.formal ?? true,
            awakenedPaths: options.awakenedPaths ?? [],
            ...(options.firstAwakenedPath === undefined ? {} : { firstAwakenedPath: options.firstAwakenedPath }),
            reachedGabriel: options.reachedGabriel ?? false,
        },
    };
}
