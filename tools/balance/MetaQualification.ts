import { awakensVariantCatalog } from "../../src/meta/VariantCatalog.ts";
import { getBaseEmber } from "../../src/meta/Settlement.ts";
import type { AwakensVariantId } from "../../src/meta/MetaIdentifiers.ts";
import { createPactRunProfile, getPactGateMaxHp } from "../../src/meta/PactRules.ts";
import { createRunSeed, SeededRandom } from "../../src/progression/SeededRandom.ts";
import { createRunInitialization } from "../../src/run/RunInitialization.ts";
import { RunSession } from "../../src/run/RunSession.ts";

export const metaQualificationThresholds = Object.freeze({
    firstVariantRunMinimum: 2,
    firstVariantRunMaximum: 3,
    functionalCatalogMinimumMs: 4 * 60 * 60 * 1_000,
    functionalCatalogMaximumMs: 6 * 60 * 60 * 1_000,
    pactRankThreeMinimumMs: 4 * 60 * 60 * 1_000,
    pactRankThreeMaximumMs: 6 * 60 * 60 * 1_000,
    maximumWinRateDeltaPoints: 15,
    maximumAscendantLeadMs: 60_000,
    minimumPairedSeedsPerVariant: 20,
});

export interface EconomyCohortProfile {
    readonly id: string;
    readonly reachesAwakens: boolean;
    readonly competent: boolean;
    readonly firstVariantRun?: number;
    readonly functionalCatalogMs?: number;
    readonly pactRankThreeMs?: number;
}

export interface VariantPairObservation {
    readonly seed: number;
    readonly variantId: Exclude<AwakensVariantId, "infernal-rebirth">;
    readonly baselineWon: boolean;
    readonly variantWon: boolean;
    readonly baselineAscendantMs: number;
    readonly variantAscendantMs: number;
}

export interface CondemnationObservation {
    readonly buildId: string;
    readonly condemnation: number;
    readonly difficultyScore: number;
}

export interface BaselineRegressionEvidence {
    readonly seedsChecked: number;
    readonly rngIdentical: boolean;
    readonly spawnsIdentical: boolean;
    readonly cardsIdentical: boolean;
    readonly runEconomyIdentical: boolean;
}

export interface MetaQualificationInput {
    readonly economyCohort: readonly EconomyCohortProfile[];
    readonly variantPairs: readonly VariantPairObservation[];
    readonly condemnation: readonly CondemnationObservation[];
}

export interface MetaQualificationReport {
    readonly passed: boolean;
    readonly evidence: Readonly<{
        economy: "reward-schedule-and-historical-cohort";
        variants: "diagnostic-proxy-not-balance-qualification";
        baseline: "deterministic-regression";
        smoke: "separate-manual-protocol";
    }>;
    readonly economy: Readonly<{
        historicalCohort: Readonly<{
            firstVariantRate: number;
            functionalCatalogRate: number;
            pactRankThreeRate: number;
        }>;
        cadenceQualified: false;
        winsPerVariant: readonly number[];
        gabrielLossesPerVariant: readonly number[];
        maximumEarlyFarmRatio: number;
        passed: boolean;
    }>;
    readonly variantBalanceQualified: false;
    readonly variants: readonly Readonly<{
        variantId: VariantPairObservation["variantId"];
        pairedSeeds: number;
        winRateDeltaPoints: number;
        ascendantLeadMs: number;
        historicalBudgetPassed: boolean;
        passed: boolean;
    }>[];
    readonly condemnation: Readonly<{ builds: number; monotonic: boolean }>;
    readonly baseline: BaselineRegressionEvidence & Readonly<{ passed: boolean }>;
}

export function evaluateMetaQualification(input: MetaQualificationInput): MetaQualificationReport {
    const awakeningProfiles = input.economyCohort.filter(({ reachesAwakens }) => reachesAwakens);
    const competentProfiles = input.economyCohort.filter(({ competent }) => competent);
    const firstVariantRate = passRate(awakeningProfiles, ({ firstVariantRun }) => inRange(
        firstVariantRun,
        metaQualificationThresholds.firstVariantRunMinimum,
        metaQualificationThresholds.firstVariantRunMaximum,
    ));
    const functionalCatalogRate = passRate(competentProfiles, ({ functionalCatalogMs }) => inRange(
        functionalCatalogMs,
        metaQualificationThresholds.functionalCatalogMinimumMs,
        metaQualificationThresholds.functionalCatalogMaximumMs,
    ));
    const pactRankThreeRate = passRate(competentProfiles, ({ pactRankThreeMs }) => inRange(
        pactRankThreeMs,
        metaQualificationThresholds.pactRankThreeMinimumMs,
        metaQualificationThresholds.pactRankThreeMaximumMs,
    ));
    const maximumEarlyFarmRatio = calculateMaximumEarlyFarmRatio();
    const victoryEmber = getBaseEmber("won", 840_000, true).amount;
    const gabrielLossEmber = getBaseEmber("lost", 840_000, true).amount;
    const winsPerVariant = awakensVariantCatalog.map(({ cost }) => Math.ceil(cost / victoryEmber));
    const gabrielLossesPerVariant = awakensVariantCatalog.map(({ cost }) => Math.ceil(cost / gabrielLossEmber));
    const economyPassed = victoryEmber === 100 && gabrielLossEmber === 20
        && awakensVariantCatalog.every(({ tier }, index) => winsPerVariant[index] === (tier === 1 ? 2 : 5)
            && gabrielLossesPerVariant[index] === (tier === 1 ? 9 : 25))
        && maximumEarlyFarmRatio === 0;

    const variantIds = [...new Set(input.variantPairs.map(({ variantId }) => variantId))];
    const variants = variantIds.map((variantId) => {
        const pairs = input.variantPairs.filter((pair) => pair.variantId === variantId);
        const baselineWinRate = passRate(pairs, ({ baselineWon }) => baselineWon);
        const variantWinRate = passRate(pairs, ({ variantWon }) => variantWon);
        const winRateDeltaPoints = round(Math.abs(variantWinRate - baselineWinRate) * 100, 3);
        const ascendantLeadMs = round(median(pairs.map(({ baselineAscendantMs }) => baselineAscendantMs))
            - median(pairs.map(({ variantAscendantMs }) => variantAscendantMs)), 3);
        return Object.freeze({
            variantId,
            pairedSeeds: new Set(pairs.map(({ seed }) => seed).filter((seed) => (
                pairs.some((candidate) => candidate.seed === seed && candidate.variantId === variantId)
            ))).size,
            winRateDeltaPoints,
            ascendantLeadMs,
            passed: new Set(pairs.map(({ seed }) => seed)).size >= metaQualificationThresholds.minimumPairedSeedsPerVariant
                && pairs.every((pair) => Number.isFinite(pair.baselineAscendantMs) && Number.isFinite(pair.variantAscendantMs)),
            historicalBudgetPassed: winRateDeltaPoints <= metaQualificationThresholds.maximumWinRateDeltaPoints
                && ascendantLeadMs <= metaQualificationThresholds.maximumAscendantLeadMs,
        });
    });
    const expectedVariantCount = 6;

    const buildIds = [...new Set(input.condemnation.map(({ buildId }) => buildId))];
    const condemnationMonotonic = buildIds.length > 0 && buildIds.every((buildId) => {
        const observations = input.condemnation.filter((entry) => entry.buildId === buildId)
            .sort((left, right) => left.condemnation - right.condemnation);
        return observations.length >= 4 && observations.every((entry, index) => index === 0
            || entry.condemnation > observations[index - 1]!.condemnation
                && entry.difficultyScore > observations[index - 1]!.difficultyScore);
    });

    const baseline = evaluateBaselineRegression(32);
    const baselinePassed = baseline.seedsChecked >= 20
        && baseline.rngIdentical
        && baseline.spawnsIdentical
        && baseline.cardsIdentical
        && baseline.runEconomyIdentical;
    const passed = economyPassed
        && variants.length === expectedVariantCount
        && variants.every(({ passed: variantPassed }) => variantPassed)
        && condemnationMonotonic
        && baselinePassed;

    return Object.freeze({
        passed,
        variantBalanceQualified: false,
        evidence: Object.freeze({
            economy: "reward-schedule-and-historical-cohort",
            variants: "diagnostic-proxy-not-balance-qualification",
            baseline: "deterministic-regression",
            smoke: "separate-manual-protocol",
        }),
        economy: Object.freeze({
            historicalCohort: Object.freeze({ firstVariantRate, functionalCatalogRate, pactRankThreeRate }),
            cadenceQualified: false,
            winsPerVariant: Object.freeze(winsPerVariant),
            gabrielLossesPerVariant: Object.freeze(gabrielLossesPerVariant),
            maximumEarlyFarmRatio,
            passed: economyPassed,
        }),
        variants: Object.freeze(variants),
        condemnation: Object.freeze({ builds: buildIds.length, monotonic: condemnationMonotonic }),
        baseline: Object.freeze({ ...baseline, passed: baselinePassed }),
    });
}

export function evaluateBaselineRegression(seedCount: number): BaselineRegressionEvidence {
    let rngIdentical = true;
    let spawnsIdentical = true;
    let cardsIdentical = true;
    let runEconomyIdentical = true;
    for (let seed = 1; seed <= seedCount; seed += 1) {
        const legacy = captureBaseline(seed, false);
        const meta = captureBaseline(seed, true);
        rngIdentical &&= JSON.stringify(legacy.streams) === JSON.stringify(meta.streams);
        spawnsIdentical &&= JSON.stringify(legacy.spawnRolls) === JSON.stringify(meta.spawnRolls);
        cardsIdentical &&= JSON.stringify(legacy.offers) === JSON.stringify(meta.offers);
        runEconomyIdentical &&= JSON.stringify(legacy.progression) === JSON.stringify(meta.progression)
            && legacy.gateMaxHp === meta.gateMaxHp && legacy.damageMultiplier === meta.damageMultiplier;
    }
    return Object.freeze({ seedsChecked: seedCount, rngIdentical, spawnsIdentical, cardsIdentical, runEconomyIdentical });
}

export function calculateMaximumEarlyFarmRatio(): number {
    const honestEmberPerMinute = getBaseEmber("lost", 9 * 60 * 1_000, false).amount / 9;
    let maximumEarlyEmberPerMinute = 0;
    for (let seconds = 30; seconds < 180; seconds += 30) {
        const ember = getBaseEmber("lost", seconds * 1_000, false).amount;
        maximumEarlyEmberPerMinute = Math.max(maximumEarlyEmberPerMinute, ember / (seconds / 60));
    }
    return maximumEarlyEmberPerMinute / honestEmberPerMinute;
}

function passRate<T>(values: readonly T[], predicate: (value: T) => boolean): number {
    return values.length === 0 ? 0 : values.filter(predicate).length / values.length;
}

function inRange(value: number | undefined, minimum: number, maximum: number): boolean {
    return value !== undefined && value >= minimum && value <= maximum;
}

function median(values: readonly number[]): number {
    if (values.length === 0) return Number.POSITIVE_INFINITY;
    const sorted = [...values].sort((left, right) => left - right);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[middle - 1]! + sorted[middle]!) / 2 : sorted[middle]!;
}

function round(value: number, precision: number): number {
    const scale = 10 ** precision;
    return Math.round(value * scale) / scale;
}

function captureBaseline(seed: number, metaEnabled: boolean) {
    const runSeed = createRunSeed(seed, "development");
    const initialization = metaEnabled ? createRunInitialization({
        runSeed,
        leviathanMaxHp: 420,
        gateMaxHp: 650,
        broodLimit: 24,
    }) : undefined;
    const session = new RunSession(
        initialization?.sessionConfig,
        seed,
        undefined,
        initialization?.offerSeed ?? runSeed.streams.offers,
        initialization?.gateSeed ?? runSeed.streams.gate,
    );
    session.collectSouls(65);
    const firstOffer = session.getUpgradeOffer().map(({ id }) => id);
    session.chooseUpgrade(firstOffer[0]!);
    session.collectSouls(93);
    const secondOffer = session.getUpgradeOffer().map(({ id }) => id);
    const { runId: _runId, ...progression } = session.getSnapshot();
    const spawnRandom = new SeededRandom(runSeed.streams.spawn);
    const pact = initialization?.pactProfile
        ?? createPactRunProfile({ "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0 });
    return {
        streams: runSeed.streams,
        spawnRolls: Array.from({ length: 16 }, () => spawnRandom.next()),
        offers: [firstOffer, secondOffer],
        progression,
        gateMaxHp: initialization?.sessionConfig.gateMaxHp ?? getPactGateMaxHp(650, pact),
        damageMultiplier: pact.enemyLeviathanDamageMultiplier,
    };
}
