import { createPactRunProfile } from "../../src/meta/PactRules.ts";
import { createDefaultMetaProfile, type MetaProfileV1 } from "../../src/meta/MetaProfile.ts";
import { createDefaultRunMetaSelection, createRunMetaConfig } from "../../src/meta/RunMetaConfig.ts";
import { settleRun } from "../../src/meta/Settlement.ts";
import { awakensVariantCatalog, purchaseAwakensVariant } from "../../src/meta/VariantCatalog.ts";
import { createRunSeed } from "../../src/progression/SeededRandom.ts";
import { SeededRandom } from "../../src/progression/SeededRandom.ts";
import {
    abyssUpgrades,
    gluttonyUpgrades,
    hellspawnUpgrades,
    type UpgradePath,
} from "../../src/progression/Upgrades.ts";
import { RunSession, type RunResult } from "../../src/run/RunSession.ts";
import { FeedingFrenzyWindow, resolveAwakensVariantPlan } from "../../src/progression/AwakensVariants.ts";
import { resolveTransformationRecoveryBatch } from "../../src/progression/TransformationRecovery.ts";
import { BroodSystem } from "../../src/progression/Hellspawn.ts";
import { playtestBalanceProfile, scaleSoulsReward } from "../../src/playtest/BalanceProfile.ts";
import type {
    CondemnationObservation,
    EconomyCohortProfile,
    MetaQualificationInput,
    VariantPairObservation,
} from "./MetaQualification.ts";

const economyCohort: readonly EconomyCohortProfile[] = Object.freeze([
    ...[14, 15, 16, 17, 18, 14, 15, 16].map((runMinutes, index) => simulateJourney({
        id: `p${String(index + 1).padStart(2, "0")}`,
        earlyRunMinutes: [6, 6, runMinutes],
        regularRunMinutes: runMinutes,
        victoryRuns: [17, 18, 19],
    })),
    simulateJourney({
        id: "p09",
        earlyRunMinutes: [9, 9, 9],
        regularRunMinutes: 18,
        victoryRuns: [20, 21, 22],
    }),
    simulateJourney({
        id: "p10",
        earlyRunMinutes: [0.5, 0.5, 0.5, 9],
        regularRunMinutes: 19,
        victoryRuns: [20, 21, 22],
    }),
]);

const variantPaths: Readonly<Record<VariantPairObservation["variantId"], UpgradePath>> = Object.freeze({
    "second-heart": "gluttony",
    "feeding-frenzy": "gluttony",
    "void-shelter": "abyss",
    "event-horizon": "abyss",
    "brood-bloom": "hellspawn",
    "molting-brood": "hellspawn",
});

const variantPairs: readonly VariantPairObservation[] = Object.freeze(Object.entries(variantPaths).flatMap(([
    variantId,
    path,
]) => Array.from({ length: 20 }, (_, index) => createVariantPair(
    index + 1,
    path,
    variantId as VariantPairObservation["variantId"],
))));

const condemnation: readonly CondemnationObservation[] = Object.freeze([
    ...condemnationLane("pure-gluttony"),
    ...condemnationLane("pure-abyss"),
    ...condemnationLane("hybrid-hellspawn-gluttony"),
]);

export const controlledMetaQualificationFixture: MetaQualificationInput = Object.freeze({
    economyCohort,
    variantPairs,
    condemnation,
});

function condemnationLane(buildId: string): readonly CondemnationObservation[] {
    const build = buildId === "pure-gluttony"
        ? { enemyExposure: 0.8, gabrielExposure: 1.15, gateExposure: 0.7 }
        : buildId === "pure-abyss"
            ? { enemyExposure: 0.65, gabrielExposure: 0.9, gateExposure: 1.2 }
            : { enemyExposure: 1.1, gabrielExposure: 0.75, gateExposure: 0.95 };
    return [0, 1, 2, 3].map((rank) => {
        const pact = createPactRunProfile({
            "broken-bastion": rank,
            "blood-price": rank,
            "unbroken-champion": rank,
        });
        return Object.freeze({
            buildId,
            condemnation: pact.condemnation,
            difficultyScore: build.enemyExposure * pact.enemyLeviathanDamageMultiplier
                + build.gabrielExposure * pact.gabrielDamageMultiplier * pact.gabrielHpMultiplier
                + build.gateExposure / pact.gateHpMultiplier,
        });
    });
}

function createVariantPair(
    seed: number,
    path: UpgradePath,
    variantId: VariantPairObservation["variantId"],
): VariantPairObservation {
    const random = new SeededRandom(seed);
    const currentHp = 80 + random.next() * 160;
    const incomingPressure = 170 + random.next() * 300;
    const baselineScore = recoverySurvivalScore(seed, path, "infernal-rebirth", currentHp);
    const variantScore = recoverySurvivalScore(seed, path, variantId, currentHp);
    const baselineAscendantMs = simulateAscendantMs(seed, path, "infernal-rebirth");
    const variantAscendantMs = simulateAscendantMs(seed, path, variantId);
    return Object.freeze({
        seed,
        variantId,
        baselineWon: baselineScore >= incomingPressure,
        variantWon: variantScore >= incomingPressure,
        baselineAscendantMs,
        variantAscendantMs,
    });
}

function simulateAscendantMs(
    seed: number,
    path: UpgradePath,
    variantId: VariantPairObservation["variantId"] | "infernal-rebirth",
): number {
    const upgrades = path === "gluttony" ? gluttonyUpgrades : path === "abyss" ? abyssUpgrades : hellspawnUpgrades;
    const session = new RunSession(undefined, seed, upgrades, createRunSeed(seed, "development").streams.offers);
    const random = new SeededRandom(seed);
    const soulValue = scaleSoulsReward(20, playtestBalanceProfile.soulsRewardMultiplier);
    const frenzy = new FeedingFrenzyWindow();
    let brood: BroodSystem | undefined;
    let activated = false;
    let nextBaseKillMs = 1_000 + Math.floor(random.next() * 300);
    let nextDevourMs = 8_000;
    let targetId = 1;
    for (let activeTimeMs = 200; activeTimeMs <= 900_000; activeTimeMs += 200) {
        session.advance(200);
        while (activeTimeMs >= nextBaseKillMs) {
            session.collectSouls(soulValue);
            nextBaseKillMs += 1_000 + Math.floor(random.next() * 500);
        }
        if (path === "gluttony" && activeTimeMs >= nextDevourMs) {
            session.collectSouls(soulValue);
            nextDevourMs += activated && variantId === "feeding-frenzy"
                ? frenzy.applySuccessfulDevour(activeTimeMs, 8_000)
                : 8_000;
        }
        if (brood !== undefined) {
            const hits = brood.advance(
                200,
                { x: 100, y: 100 },
                [{ id: targetId, hp: 16, x: 100, y: 100 }],
            ).hits;
            if (hits.length > 0) {
                session.collectSouls(hits.length * soulValue);
                targetId += hits.length;
            }
        }
        drainUpgradeChoices(session);
        const snapshot = session.getSnapshot();
        if (snapshot.ascendantPath === path) return activeTimeMs;
        if (!activated && snapshot.pathPoints[path] >= 4) {
            activated = true;
            const effect = resolveAwakensVariantPlan(path, variantId).effect;
            if (effect === "feeding-frenzy") frenzy.activate(activeTimeMs);
            if (path === "hellspawn") {
                brood = new BroodSystem({ maxActive: 24 }, seed);
                brood.setBuild({
                    broodWithin: 1,
                    parasiticBirth: 1,
                    infernalSpines: 1,
                    livingCarcass: 1,
                    broodmother: 0,
                }, false);
                for (let index = 0; index < 2; index += 1) brood.spawn("larva", { x: 100 + index, y: 100 });
                if (effect === "brood-bloom") brood.spawnFromAwakens({ x: 100, y: 100 });
                if (effect === "molting-brood") brood.applyMoltingBrood();
            }
        }
    }
    return Number.POSITIVE_INFINITY;
}

function recoverySurvivalScore(
    seed: number,
    path: UpgradePath,
    variantId: VariantPairObservation["variantId"] | "infernal-rebirth",
    currentHp: number,
): number {
    const plan = resolveAwakensVariantPlan(path, variantId);
    const batch = recoveryBatch(path, variantId);
    const enemyX = 200;
    const displacement = (batch.enemyPositions[0]!.x - enemyX) * 0.2;
    return currentHp + batch.healingAmount + plan.recovery.protectionMs * 0.02
        + displacement + variantEffectScore(seed, plan.effect);
}

function recoveryBatch(
    path: UpgradePath,
    variantId: VariantPairObservation["variantId"] | "infernal-rebirth",
) {
    const plan = resolveAwakensVariantPlan(path, variantId);
    return resolveTransformationRecoveryBatch(
        ["awakens"],
        1_000,
        420,
        { x: 100, y: 100 },
        [{ id: 1, role: "crusader", x: 200, y: 100, collisionRadius: 10 }],
        { left: 0, right: 1_000, top: 0, bottom: 800 },
        { x: 500, y: 400, width: 300, height: 300 },
        { awakens: plan.recovery },
    )!;
}

function variantEffectScore(seed: number, effect: ReturnType<typeof resolveAwakensVariantPlan>["effect"]): number {
    if (effect === "feeding-frenzy") {
        const window = new FeedingFrenzyWindow();
        window.activate(1_000);
        const savedCooldown = 2_000
            - window.applySuccessfulDevour(2_000, 1_000)
            - window.applySuccessfulDevour(3_000, 1_000);
        return savedCooldown * 0.02;
    }
    const brood = new BroodSystem({ maxActive: 24 }, seed);
    if (effect === "brood-bloom") return brood.spawnFromAwakens({ x: 100, y: 100 }).length * 6;
    if (effect === "molting-brood") {
        for (let index = 0; index < 4; index += 1) brood.spawn("larva", { x: 100 + index, y: 100 });
        return brood.applyMoltingBrood().reduce((sum, unit) => sum + (unit.activityMultiplier - 1) * 16, 0);
    }
    return 0;
}

function drainUpgradeChoices(session: RunSession): void {
    while (session.getSnapshot().phase === "levelUp") {
        const choice = session.getUpgradeOffer()[0];
        if (choice === undefined || !session.chooseUpgrade(choice.id)) return;
    }
}

interface JourneySpec {
    readonly id: string;
    readonly earlyRunMinutes: readonly number[];
    readonly regularRunMinutes: number;
    readonly victoryRuns: readonly number[];
}

function simulateJourney(spec: JourneySpec): EconomyCohortProfile {
    let profile: MetaProfileV1 = createDefaultMetaProfile();
    let elapsedMs = 0;
    let firstVariantRun: number | undefined;
    let functionalCatalogMs: number | undefined;
    let pactRankThreeMs: number | undefined;
    const maximumRuns = Math.max(...spec.victoryRuns, 24);
    for (let runNumber = 1; runNumber <= maximumRuns; runNumber += 1) {
        const activeTimeMs = (spec.earlyRunMinutes[runNumber - 1] ?? spec.regularRunMinutes) * 60 * 1_000;
        elapsedMs += activeTimeMs;
        const path = (["gluttony", "abyss", "hellspawn"] as const)[(runNumber - 1) % 3]!;
        const won = spec.victoryRuns.includes(runNumber);
        const ascendantPath = won ? path : undefined;
        const pactRanks = won ? profile.unlockedPactRanks : createDefaultRunMetaSelection().pactRanks;
        const selection = { ...createDefaultRunMetaSelection(), pactRanks };
        profile = settleRun(profile, createFixtureResult({
            runNumber,
            activeTimeMs,
            path,
            won,
            ascendantPath,
            selection,
        })).profile;
        for (const variant of awakensVariantCatalog) {
            const purchase = purchaseAwakensVariant(profile, "leviathan", variant.id);
            if (purchase.status === "purchased") profile = purchase.profile;
        }
        const purchasedCount = profile.demons.leviathan!.purchasedVariants.length - 1;
        if (firstVariantRun === undefined && purchasedCount > 0) firstVariantRun = runNumber;
        if (functionalCatalogMs === undefined && purchasedCount === awakensVariantCatalog.length) {
            functionalCatalogMs = elapsedMs;
        }
        if (pactRankThreeMs === undefined
            && Object.values(profile.unlockedPactRanks).every((rank) => rank === 3)) {
            pactRankThreeMs = elapsedMs;
        }
    }
    return Object.freeze({
        id: spec.id,
        reachesAwakens: true,
        competent: true,
        ...(firstVariantRun === undefined ? {} : { firstVariantRun }),
        ...(functionalCatalogMs === undefined ? {} : { functionalCatalogMs }),
        ...(pactRankThreeMs === undefined ? {} : { pactRankThreeMs }),
    });
}

function createFixtureResult(options: {
    readonly runNumber: number;
    readonly activeTimeMs: number;
    readonly path: UpgradePath;
    readonly won: boolean;
    readonly ascendantPath?: UpgradePath;
    readonly selection: ReturnType<typeof createDefaultRunMetaSelection>;
}): RunResult {
    return {
        runId: options.runNumber,
        outcome: options.won ? "won" : "lost",
        reason: options.won ? "gabriel-defeated" : "leviathan-destroyed",
        seed: options.runNumber,
        activeTimeMs: options.activeTimeMs,
        leviathanHp: options.won ? 1 : 0,
        gateHp: 650,
        enemiesDefeated: 0,
        build: {
            level: options.ascendantPath === undefined ? 5 : 11,
            pathPoints: {
                gluttony: options.path === "gluttony" ? (options.ascendantPath === undefined ? 4 : 10) : 0,
                abyss: options.path === "abyss" ? (options.ascendantPath === undefined ? 4 : 10) : 0,
                hellspawn: options.path === "hellspawn" ? (options.ascendantPath === undefined ? 4 : 10) : 0,
            },
            ...(options.ascendantPath === undefined ? {} : { ascendantPath: options.ascendantPath }),
            upgrades: [],
        },
        stats: { enemiesDefeated: 0, devouredEnemies: 0 },
        hp: {
            leviathan: { current: options.won ? 1 : 0, max: 420 },
            gate: { current: 650, max: 650 },
        },
        corruption: { finalCoverage: 0, maximumCoverage: 0, highestStage: "stain" },
        metaConfig: createRunMetaConfig(
            options.selection,
            createRunSeed(options.runNumber, "development"),
            () => `qualification-${options.runNumber}`,
        ),
        metaAudit: {
            formal: true,
            awakenedPaths: [options.path],
            ...(options.runNumber === 1 ? { firstAwakenedPath: options.path } : {}),
            reachedGabriel: options.won,
        },
    };
}
