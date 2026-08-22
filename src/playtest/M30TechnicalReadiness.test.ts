import { describe, expect, it } from "vitest";

import { applyDamage } from "../combat/Combat";
import { enemyDefinitions } from "../combat/EnemyDefinitions";
import { flushPostCombatRewards } from "../combat/PostCombatRewards";
import {
    isSecondaryCorruptionKill,
    toCorruptionKillProvenance,
    toCorruptionOffenseDeathProvenance,
} from "../corruption/CorruptionBalance";
import { CorruptionGrid, getEnemyCorruptionRadius } from "../corruption/CorruptionGrid";
import { CorruptionGrowth } from "../corruption/CorruptionGrowth";
import { resolveAbyssalRift, resolveInfernalSpikes } from "../corruption/CorruptionOffense";
import {
    CorruptionProgression,
    corruptionThresholds,
    isCorruptionEffectActive,
    type CorruptionSpecialization,
} from "../corruption/CorruptionProgression";
import { getCrimsonStainRadiusMultiplier, shouldSpawnInfernalImp } from "../corruption/CorruptionSpecializations";
import { corruptionChoicePayload } from "../corruption/CorruptionChoices";
import { SeededRandom } from "../progression/SeededRandom";
import { resolveTentacleAttack } from "../progression/Abyss";
import { resolveDevour } from "../progression/DevouringMaw";
import { BroodDefeatResolver, BroodSystem } from "../progression/Hellspawn";
import { resolveHybridTentacleHit } from "../progression/Hybrids";
import { availableUpgrades, type UpgradePath } from "../progression/Upgrades";
import { isChoiceModalBlocked } from "../presentation/ChoiceModalPolicy";
import { getRunResultLines } from "../presentation/RunResultPresentation";
import { PauseReasons } from "../run/PauseReasons";
import { RunSession } from "../run/RunSession";
import {
    getDevelopmentScenarioEvidencePolicy,
    playtestScenarios,
    productionBaseHealth,
    resolveDevelopmentScenarioMode,
    type PlaytestScenarioId,
} from "./PlaytestScenarios";

interface ReadinessScenario {
    readonly buildId: PlaytestScenarioId;
    readonly specialization: CorruptionSpecialization;
}

const readinessMatrix: readonly ReadinessScenario[] = Object.freeze([
    Object.freeze({ buildId: "pure-gluttony", specialization: "crimson-dominion" }),
    Object.freeze({ buildId: "pure-abyss", specialization: "abyssal-dominion" }),
    Object.freeze({ buildId: "pure-hellspawn", specialization: "infernal-brood" }),
    Object.freeze({ buildId: "hybrid-feeding-tentacles", specialization: "crimson-dominion" }),
    Object.freeze({ buildId: "hybrid-brood-feast", specialization: "infernal-brood" }),
    Object.freeze({ buildId: "hybrid-tentacled-brood", specialization: "abyssal-dominion" }),
]);

const coverageWindows = Object.freeze([
    Object.freeze({ coverage: 0.05, earliestMs: 40_000, latestMs: 90_000 }),
    Object.freeze({ coverage: 0.2, earliestMs: 180_000, latestMs: 300_000 }),
    Object.freeze({ coverage: 0.4, earliestMs: 420_000, latestMs: 560_000 }),
    Object.freeze({ coverage: 0.7, earliestMs: 660_000, latestMs: 810_000 }),
    Object.freeze({ coverage: 0.9, earliestMs: 840_000, latestMs: 930_000 }),
]);

const hybridUpgradeIds: Readonly<Partial<Record<PlaytestScenarioId, string>>> = Object.freeze({
    "hybrid-feeding-tentacles": "feeding-tentacles",
    "hybrid-brood-feast": "brood-feast",
    "hybrid-tentacled-brood": "tentacled-brood",
});

const fixedDeathSchedule = Object.freeze([
    ...createDeathTimestamps(5_000, 240_000, 5_000),
    ...createDeathTimestamps(425_000, 560_000, 5_000),
    ...createDeathTimestamps(665_000, 750_000, 5_000),
    ...createDeathTimestamps(841_500, 930_000, 1_500),
].map((activeTimeMs, index) => Object.freeze({
    activeTimeMs,
    role: "penitent" as const,
    provenance: "standard" as const,
    position: index < 48
        ? Object.freeze({
            x: 100 + index % 8 * 310,
            y: 100 + Math.floor(index / 8) * 280,
        })
        : Object.freeze({
            x: ((index + 1) * 17 % 58 + 1) * 40 + 20,
            y: ((index + 1) * 13 % 38 + 1) * 40 + 20,
        }),
})));

describe("automatyczna bramka techniczna Milestone 30", () => {
    it("obejmuje trzy czyste i trzy hybrydowe buildy oraz każdą specjalizację dokładnie dwa razy", () => {
        expect(readinessMatrix).toHaveLength(6);
        expect(readinessMatrix.filter(({ buildId }) => buildId.startsWith("pure-"))).toHaveLength(3);
        expect(readinessMatrix.filter(({ buildId }) => buildId.startsWith("hybrid-"))).toHaveLength(3);
        expect(Object.fromEntries(corruptionChoicePayload.options.map(({ id }) => [
            id,
            readinessMatrix.filter(({ specialization }) => specialization === id).length,
        ]))).toEqual({
            "crimson-dominion": 2,
            "abyssal-dominion": 2,
            "infernal-brood": 2,
        });
    });

    it.each(readinessMatrix)(
        "$buildId + $specialization: przechodzi progi w kontrolowanych oknach bez biernego wzrostu i zachowuje realne obrażenia",
        ({ buildId, specialization }) => {
            const scenario = playtestScenarios[buildId];
            const mode = resolveDevelopmentScenarioMode(true, `?playtestScenario=${buildId}`)!;
            const session = new RunSession({
                leviathanMaxHp: productionBaseHealth.leviathan,
                gateMaxHp: productionBaseHealth.gate,
                initialUpgradeRanks: scenario.initialUpgradeRanks,
            }, 30);
            const trace = createCoverageTrace(specialization);

            for (const window of coverageWindows) {
                const firstCrossingMs = trace.firstCrossings.get(window.coverage);
                expect(firstCrossingMs, `${buildId}: ${(window.coverage * 100).toFixed(0)}%`)
                    .toBeGreaterThanOrEqual(window.earliestMs);
                expect(firstCrossingMs, `${buildId}: ${(window.coverage * 100).toFixed(0)}%`)
                    .toBeLessThanOrEqual(window.latestMs);
            }
            expect(trace.coverageAfterIdle).toBe(trace.finalCoverage);
            expect(trace.activeSourceCount).toBe(0);
            expect(trace.snapshot).toMatchObject({
                specialization,
                stage: "hell-claims-all",
                thresholds: corruptionThresholds.map((coverage) => ({ coverage, reached: true })),
            });
            expect(getDevelopmentScenarioEvidencePolicy(mode)).toMatchObject({
                countsIncomingDamage: true,
                lossRemainedPossible: true,
            });
            for (const path of scenario.expectedPaths) {
                expect(resolvePathDamage(path, scenario.initialUpgradeRanks), `${buildId}: ${path}`).toBeGreaterThan(0);
                expect(session.getSnapshot().pathPoints[path], `${buildId}: punkty ${path}`).toBeGreaterThanOrEqual(3);
            }
            for (const [upgradeId, rank] of Object.entries(scenario.initialUpgradeRanks)) {
                expect(availableUpgrades.some((definition) => definition.id === upgradeId)).toBe(true);
                expect(session.getUpgradeRank(upgradeId)).toBe(rank);
            }
            const hybridUpgradeId = hybridUpgradeIds[buildId];
            if (hybridUpgradeId !== undefined) {
                const definition = availableUpgrades.find((candidate) => candidate.id === hybridUpgradeId)!;
                expect(definition.requiredPathPoints).toBeDefined();
                expect(Object.entries(definition.requiredPathPoints!).every(([path, points]) =>
                    session.getSnapshot().pathPoints[path as UpgradePath] >= points!)).toBe(true);
                expect(session.getUpgradeRank(hybridUpgradeId)).toBe(1);
                expect(resolveHybridMechanic(session, hybridUpgradeId)).toBe(true);
                expect(Object.values(hybridUpgradeIds).filter((id) => id !== hybridUpgradeId)
                    .every((id) => !resolveHybridMechanic(session, id))).toBe(true);
            } else {
                expect(Object.values(hybridUpgradeIds).every((id) => !resolveHybridMechanic(session, id))).toBe(true);
            }

            session.damageLeviathan(enemyDefinitions.paladin.leviathanDamage * 100);
            expect(session.getResult()).toMatchObject({ outcome: "lost", reason: "leviathan-destroyed" });
        },
    );

    it("utrzymuje wybór, HUD-owy snapshot, nakładające się pauzy i lokalne tłumienie Exorcism", () => {
        const progression = new CorruptionProgression();
        const pauses = new PauseReasons();
        progression.updateCoverage(0.05);
        pauses.set("levelUp", true);
        pauses.set("corruptionChoice", true);

        expect(progression.getSnapshot()).toMatchObject({
            currentCoverage: 0.05,
            pendingChoice: true,
            thresholds: [
                { coverage: 0.05, reached: true },
                { coverage: 0.2, reached: false },
                { coverage: 0.4, reached: false },
                { coverage: 0.7, reached: false },
            ],
        });
        expect(corruptionChoicePayload.options).toHaveLength(3);
        expect(isChoiceModalBlocked(pauses.reasons, "corruptionChoice")).toBe(true);
        pauses.set("levelUp", false);
        expect(pauses.isPaused).toBe(true);
        expect(isChoiceModalBlocked(pauses.reasons, "corruptionChoice")).toBe(false);
        expect(progression.chooseSpecialization("abyssal-dominion")).toBe(true);
        expect(isCorruptionEffectActive("hell-claims-all", false, false)).toBe(true);
        expect(isCorruptionEffectActive("hell-claims-all", true, true)).toBe(false);
    });

    it("utrzymuje czyszczenie Gabriela, oba warunki porażki, zwycięstwo, wynik i czysty restart", () => {
        const won = new RunSession(undefined, 30);
        won.updateCorruption(0.72, "active");
        expect(won.chooseCorruptionSpecialization("crimson-dominion")).toBe(true);
        won.updateCorruption(0.31, "active");
        won.defeatBoss();
        const result = won.getResult()!;

        expect(result).toMatchObject({
            outcome: "won",
            reason: "gabriel-defeated",
            corruption: {
                finalCoverage: 0.31,
                maximumCoverage: 0.72,
                highestStage: "hell-claims-all",
                specialization: "crimson-dominion",
            },
        });
        expect(getRunResultLines(result).join("\n")).toContain("Corruption: 31.0%   •   Maksimum: 72.0%");

        const summaryAtEnd = result.corruption;
        won.updateCorruption(0.99, "suppressed");
        expect(won.getResult()?.corruption).toEqual(summaryAtEnd);

        const leviathanLoss = new RunSession({
            leviathanMaxHp: productionBaseHealth.leviathan,
            gateMaxHp: productionBaseHealth.gate,
        });
        leviathanLoss.damageLeviathan(productionBaseHealth.leviathan);
        expect(leviathanLoss.getResult()).toMatchObject({ reason: "leviathan-destroyed" });
        const gateLoss = new RunSession({
            leviathanMaxHp: productionBaseHealth.leviathan,
            gateMaxHp: productionBaseHealth.gate,
        });
        gateLoss.damageGate(productionBaseHealth.gate);
        expect(gateLoss.getResult()).toMatchObject({ reason: "gate-destroyed" });

        const restarted = new RunSession(undefined, 30);
        expect(restarted.runId).not.toBe(won.runId);
        expect(restarted.getSnapshot()).toMatchObject({
            phase: "playing",
            activeTimeMs: 0,
            level: 1,
            corruption: {
                currentCoverage: 0,
                maximumCoverage: 0,
                stage: "stain",
                pendingChoice: false,
                bonusState: "inactive",
            },
        });
        expect(restarted.getResult()).toBeUndefined();
    });

    it.each([
        { effectKind: "rift" as const, resolveEffect: () => resolveAbyssalRift(
            [{ id: 1, x: 0, y: 0, hp: 40, targetClass: "regular" }],
            () => true,
            new SeededRandom(30),
        )! },
        { effectKind: "spikes" as const, resolveEffect: () => resolveInfernalSpikes(
            [{ id: 1, x: 0, y: 0, hp: 32, targetClass: "regular" }],
            () => true,
            new SeededRandom(30),
        )! },
    ])("$effectKind: lethal resolver daje Souls i zwykłą plamę bez wzrostu ani Impa", ({ effectKind, resolveEffect }) => {
        const session = new RunSession(undefined, 30);
        const grid = new CorruptionGrid({ worldWidth: 400, worldHeight: 400, cellSize: 40 });
        const growth = new CorruptionGrowth(grid, 30);
        const progression = new CorruptionProgression();
        progression.updateCoverage(0.4);
        expect(progression.chooseSpecialization("infernal-brood")).toBe(true);
        const effect = resolveEffect();
        expect(effect.kind).toBe(effectKind);
        const deathProvenance = toCorruptionOffenseDeathProvenance(effect.kind);
        const provenance = toCorruptionKillProvenance(deathProvenance);
        const secondaryKill = isSecondaryCorruptionKill(provenance);
        const damage = effect.hits[0]!.damage;
        const remainingHp = applyDamage(damage, damage);

        expect(remainingHp).toBe(0);
        const resolved = flushPostCombatRewards([provenance], true, (source) => {
            session.recordEnemyDefeated();
            session.collectSouls(20);
            const initialCells = grid.addCircle({ x: 200, y: 200 }, 30);
            expect(growth.enqueue({
                origin: { x: 200, y: 200 },
                initialCells,
                stage: "infernal-growth",
                provenance: source,
            })).toBe(false);
            expect(shouldSpawnInfernalImp(
                0,
                "infernal-brood",
                "infernal-growth",
                true,
                secondaryKill,
            )).toBe(false);
        });
        const stainSize = grid.size;
        growth.advance(60_000);

        expect(resolved).toBe(1);
        expect(session.getSnapshot()).toMatchObject({ enemiesDefeated: 1, souls: 20 });
        expect(stainSize).toBeGreaterThan(0);
        expect(grid.size).toBe(stainSize);
        expect(growth.activeSourceCount).toBe(0);
    });
});

function createCoverageTrace(specialization: CorruptionSpecialization) {
    const grid = new CorruptionGrid({ worldWidth: 2_400, worldHeight: 1_600, cellSize: 40 });
    const growth = new CorruptionGrowth(grid, 27_027);
    const progression = new CorruptionProgression();
    const firstCrossings = new Map<number, number>();
    let activeTimeMs = 0;

    const recordCrossings = () => {
        for (const { coverage } of coverageWindows) {
            if (grid.coverage >= coverage && !firstCrossings.has(coverage)) {
                firstCrossings.set(coverage, activeTimeMs);
            }
        }
    };
    const advance = (deltaMs: number) => {
        let remainingMs = deltaMs;
        while (remainingMs > 0) {
            const stepMs = Math.min(500, remainingMs);
            growth.advance(stepMs);
            activeTimeMs += stepMs;
            remainingMs -= stepMs;
            progression.updateCoverage(grid.coverage);
            recordCrossings();
        }
    };

    for (const death of fixedDeathSchedule) {
        advance(death.activeTimeMs - activeTimeMs);
        const before = progression.getSnapshot();
        const radius = getEnemyCorruptionRadius(death.role) * getCrimsonStainRadiusMultiplier(
            before.specialization,
            before.stage,
            true,
        );
        const initialCells = grid.addCircle(death.position, radius);
        progression.updateCoverage(grid.coverage);
        if (progression.getSnapshot().pendingChoice) {
            progression.chooseSpecialization(specialization);
        }
        recordCrossings();
        growth.enqueue({
            origin: death.position,
            initialCells,
            stage: progression.getSnapshot().stage,
            provenance: death.provenance,
        });
    }
    while (growth.activeSourceCount > 0) {
        advance(500);
    }
    const finalCoverage = grid.coverage;
    advance(600_000);
    return {
        firstCrossings,
        finalCoverage,
        coverageAfterIdle: grid.coverage,
        activeSourceCount: growth.activeSourceCount,
        snapshot: progression.getSnapshot(),
    };
}

function createDeathTimestamps(firstMs: number, lastMs: number, intervalMs: number): number[] {
    return Array.from(
        { length: Math.floor((lastMs - firstMs) / intervalMs) + 1 },
        (_unused, index) => firstMs + index * intervalMs,
    );
}

function resolveHybridMechanic(session: RunSession, upgradeId: string): boolean {
    if (session.getUpgradeRank(upgradeId) !== 1) {
        return false;
    }
    const hit = {
        targetId: 1,
        targetClass: "regular" as const,
        damage: 40,
        strikeCount: 1,
        pull: { x: -20, y: 0 },
    };
    if (upgradeId === "feeding-tentacles") {
        return resolveHybridTentacleHit(
            hit,
            120,
            session.getUpgradeRank("feeding-tentacles") > 0,
            session.getUpgradeRank("tentacled-brood") > 0,
        ).devoured;
    }
    if (upgradeId === "brood-feast") {
        return new BroodSystem({ maxActive: 4 }, 1).spawnFromDevour({ x: 0, y: 0 }) !== undefined;
    }
    if (upgradeId === "tentacled-brood") {
        const infection = resolveHybridTentacleHit(
            hit,
            40,
            session.getUpgradeRank("feeding-tentacles") > 0,
            session.getUpgradeRank("tentacled-brood") > 0,
        );
        const brood = new BroodSystem({ maxActive: 4 }, 1);
        return infection.infected && new BroodDefeatResolver().resolve({
            enemyId: 1,
            x: 0,
            y: 0,
            soulsValue: 20,
            infected: infection.infected,
            provenance: "standard",
            distanceFromLeviathan: 100,
        }, brood)?.spawned.length === 1;
    }
    return false;
}

function resolvePathDamage(path: UpgradePath, initialUpgradeRanks: Readonly<Record<string, number>>): number {
    const target = { id: 1, x: 80, y: 0, hp: 3_000, targetClass: "boss" as const };
    if (path === "gluttony") {
        return resolveDevour(
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            [target],
            initialUpgradeRanks["devouring-maw"]!,
        )[0]!.damage;
    }
    if (path === "abyss") {
        return resolveTentacleAttack({ x: 0, y: 0 }, [target], {
            grasp: initialUpgradeRanks["grasp-of-the-abyss"]!,
            manyArmed: initialUpgradeRanks["many-armed-horror"] ?? 0,
            drag: initialUpgradeRanks["drag-them-below"] ?? 0,
            reach: initialUpgradeRanks["abyssal-reach"] ?? 0,
            eyes: initialUpgradeRanks["eyes-of-the-deep"] ?? 0,
        })[0]!.damage;
    }
    const brood = new BroodSystem({ maxActive: 24 }, 30);
    brood.setBuild({
        broodWithin: initialUpgradeRanks["brood-within"] ?? 0,
        parasiticBirth: initialUpgradeRanks["parasitic-birth"] ?? 0,
        infernalSpines: initialUpgradeRanks["infernal-spines"] ?? 0,
        livingCarcass: initialUpgradeRanks["living-carcass"] ?? 0,
        broodmother: initialUpgradeRanks.broodmother ?? 0,
    }, false);
    brood.spawn("hellspawn", { x: 0, y: 0 });
    return brood.advance(1, { x: 0, y: 0 }, [{ ...target, x: 0 }]).hits[0]!.damage;
}
