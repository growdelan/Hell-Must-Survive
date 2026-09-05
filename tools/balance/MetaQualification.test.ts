import { describe, expect, it } from "vitest";

import { controlledMetaQualificationFixture } from "./MetaQualificationFixture";
import { calculateMaximumEarlyFarmRatio, evaluateMetaQualification } from "./MetaQualification";

describe("kwalifikacja meta-progresji PRD 010", () => {
    it("sprawdza wypłaty, dane proxy, Potępienie i baseline bez kwalifikowania balansu M133", () => {
        const report = evaluateMetaQualification(controlledMetaQualificationFixture);

        expect(report.passed).toBe(true);
        expect(report.variantBalanceQualified).toBe(false);
        expect(report.economy.cadenceQualified).toBe(false);
        expect(report.economy.winsPerVariant).toEqual([2, 5, 2, 5, 2, 5]);
        expect(report.economy.gabrielLossesPerVariant).toEqual([9, 25, 9, 25, 9, 25]);
        expect(report.economy.passed).toBe(true);
        expect(report.economy.maximumEarlyFarmRatio).toBe(0);
        expect(report.variants).toHaveLength(6);
        expect(report.variants.every((variant) => variant.pairedSeeds === 20 && variant.passed)).toBe(true);
        expect(report.condemnation).toEqual({ builds: 3, monotonic: true });
        expect(report.baseline.passed).toBe(true);
    });

    it("wylicza granicę farmy z produkcyjnych checkpointów Żaru", () => {
        expect(calculateMaximumEarlyFarmRatio()).toBe(0);
    });

    it("raportuje historyczny budżet sidegrade jako diagnostykę po przejściu na ulepszenia", () => {
        const first = controlledMetaQualificationFixture.variantPairs[0]!;
        const broken = {
            ...controlledMetaQualificationFixture,
            variantPairs: controlledMetaQualificationFixture.variantPairs.map((pair) => pair.variantId === first.variantId
                ? { ...pair, variantWon: true, variantAscendantMs: pair.baselineAscendantMs - 61_000 }
                : pair),
        };

        const report = evaluateMetaQualification(broken);
        expect(report.passed).toBe(true);
        expect(report.variants.find(({ variantId }) => variantId === first.variantId)).toMatchObject({ historicalBudgetPassed: false });
    });

    it("odrzuca 20 powtórzeń tego samego seeda", () => {
        const first = controlledMetaQualificationFixture.variantPairs[0]!;
        const broken = {
            ...controlledMetaQualificationFixture,
            variantPairs: controlledMetaQualificationFixture.variantPairs.map((pair) => pair.variantId === first.variantId
                ? { ...pair, seed: 1 }
                : pair),
        };

        const report = evaluateMetaQualification(broken);
        expect(report.passed).toBe(false);
        expect(report.variants.find(({ variantId }) => variantId === first.variantId)).toMatchObject({
            pairedSeeds: 1,
            passed: false,
        });
    });

    it("odrzuca niemonotoniczne Potępienie", () => {
        const broken = {
            ...controlledMetaQualificationFixture,
            condemnation: controlledMetaQualificationFixture.condemnation.map((entry) => (
                entry.buildId === "pure-abyss" && entry.condemnation === 6
                    ? { ...entry, difficultyScore: 0 }
                    : entry
            )),
        };

        const report = evaluateMetaQualification(broken);
        expect(report.passed).toBe(false);
        expect(report.condemnation.monotonic).toBe(false);
    });
});
