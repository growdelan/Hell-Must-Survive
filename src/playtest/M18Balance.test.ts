import { describe, expect, it } from "vitest";

import { leviathanAttackRange } from "../combat/Combat";
import { enemyAbilityDefinitions } from "../combat/EnemyAbilities";
import {
    gabrielAuraRadius,
    gabrielAuraTelegraphMs,
    gabrielChargeHalfWidth,
    gabrielWideStrikeRadius,
    getMinimumEscapeTimeMs,
} from "../combat/Gabriel";
import {
    beneathAllThingsAcquisitionRange,
    beneathAllThingsRadius,
    getTentacleProfile,
    resolveBeneathAllThings,
    type AbyssRanks,
} from "../progression/Abyss";
import { getDevourProfile } from "../progression/DevouringMaw";
import {
    endlessMawRadius,
    getRuptureProfile,
    getSecondMouthProfile,
    resolveEndlessMaw,
} from "../progression/Gluttony";
import { BroodSystem, getInfernalSpinesProfile, parasiticBirthRange } from "../progression/Hellspawn";
import { gateBodyContract } from "../presentation/GameArt";
import { canonicalBuildCoverageRanges, getCoveredApproachCount, getMainGateApproaches } from "./AntiCamping";
import {
    antiCampingScenarioContract,
    getAntiCampingPresetUpgradeIds,
    resolveDevelopmentScenarioMode,
} from "./PlaytestScenarios";

const emptyAbyssRanks: AbyssRanks = { grasp: 1, manyArmed: 0, drag: 0, reach: 0, eyes: 0 };

describe("kontrakty balansu Milestone 18", () => {
    it("ustawia dokładną tabelę skróconych zasięgów Lewiatana", () => {
        expect(leviathanAttackRange).toBe(200);
        expect([1, 2, 3].map((rank) => getDevourProfile(rank)!.range)).toEqual([140, 175, 210]);
        expect([1, 2, 3].map((rank) => getSecondMouthProfile(rank)!.range)).toEqual([125, 155, 185]);
        expect([1, 2, 3].map((rank) => getRuptureProfile(rank)!.radius)).toEqual([90, 120, 150]);
        expect([0, 1, 2, 3].map((reach) => getTentacleProfile({ ...emptyAbyssRanks, reach })!.range))
            .toEqual([210, 280, 350, 420]);
        expect([1, 2, 3].map((rank) => getInfernalSpinesProfile(rank)!.range)).toEqual([125, 165, 210]);
        expect(parasiticBirthRange).toBe(165);
        expect(endlessMawRadius).toBe(260);
        expect(beneathAllThingsAcquisitionRange).toBe(420);
        expect(beneathAllThingsRadius).toBe(140);

        const brood = new BroodSystem({ maxActive: 4 });
        brood.setBuild({ broodWithin: 0, parasiticBirth: 0, infernalSpines: 0, livingCarcass: 3, broodmother: 0 }, false);
        const entity = brood.spawn("hellspawn", { x: 0, y: 0 })!;
        expect(brood.retire(entity.id, "killed")!.radius).toBe(120);

        expect(resolveEndlessMaw({ x: 0, y: 0 }, [
            { id: 1, x: 260, y: 0, hp: 10, targetClass: "regular" },
            { id: 2, x: 260.01, y: 0, hp: 10, targetClass: "regular" },
        ]).map((hit) => hit.targetId)).toEqual([1]);
    });

    it("redukuje każdy objęty zasięg o 25–35% względem Milestone 14", () => {
        const oldAndNewRanges = [
            [270, 200], [190, 140], [235, 175], [285, 210],
            [175, 125], [215, 155], [255, 185], [125, 90], [165, 120], [210, 150],
            [300, 210], [390, 280], [480, 350], [580, 420], [360, 260], [190, 140],
            [175, 125], [225, 165], [285, 210], [230, 165], [90, 65], [125, 90], [165, 120],
        ] as const;

        for (const [oldRange, newRange] of oldAndNewRanges) {
            const reduction = 1 - newRange / oldRange;
            expect(reduction).toBeGreaterThanOrEqual(0.25);
            expect(reduction).toBeLessThanOrEqual(0.35);
        }
    });

    it("ogranicza pozyskanie i skupisko Beneath All Things względem Lewiatana", () => {
        const resolution = resolveBeneathAllThings({ x: 0, y: 0 }, [
            { id: 1, x: 400, y: 0, hp: 100, targetClass: "regular" },
            { id: 2, x: 420, y: 0, hp: 100, targetClass: "regular" },
            { id: 3, x: 430, y: 0, hp: 100, targetClass: "regular" },
            { id: 4, x: 540, y: 0, hp: 100, targetClass: "regular" },
        ]);

        expect(resolution.center).toEqual({ x: 400, y: 0 });
        expect(resolution.hits.map((hit) => hit.targetId)).toEqual([1, 2]);
    });

    it("żaden kanoniczny build przy Wrotach nie pokrywa czterech głównych podejść", () => {
        const gate = { x: 1_200, y: 800, width: gateBodyContract.width, height: gateBodyContract.height };
        const leviathanAtGate = { x: gate.x, y: gate.y + gate.height / 2 + 100 };
        const approaches = getMainGateApproaches(gate);

        expect(Object.values(canonicalBuildCoverageRanges)).toHaveLength(6);
        for (const range of Object.values(canonicalBuildCoverageRanges)) {
            expect(getCoveredApproachCount(leviathanAtGate, range, approaches)).toBeLessThan(4);
        }
    });

    it("utrzymuje trzy nieruchome scenariusze bez ochrony i autokilla", () => {
        expect(antiCampingScenarioContract).toMatchObject({
            maxActiveTimeMs: 540_000,
            locksMovement: true,
            protectsRun: false,
            forcesBossDefeat: false,
        });
        expect(antiCampingScenarioContract.supportedScenarioIds).toHaveLength(3);
        for (const id of antiCampingScenarioContract.supportedScenarioIds) {
            const mode = resolveDevelopmentScenarioMode(true, `?playtestScenario=${id}&antiCamping=1`);
            expect(mode).toMatchObject({
                kind: "anti-camping",
                protectsRun: false,
                forcesBossDefeat: false,
            });
            expect(getAntiCampingPresetUpgradeIds(mode)).toHaveLength(5);
        }
    });

    it("pozwala wyjść z każdego obszarowego telegrafu przed wykonaniem", () => {
        const playerSpeed = 260;
        const enemyAreas = [
            enemyAbilityDefinitions.priestConsecration,
            enemyAbilityDefinitions.exorcist,
            enemyAbilityDefinitions.paladin,
            enemyAbilityDefinitions.siegeEngine,
        ] as const;
        for (const ability of enemyAreas) {
            const radius = ability.effect.radius;
            expect(getMinimumEscapeTimeMs(radius, playerSpeed)).toBeLessThan(ability.telegraphMs);
        }
        expect(getMinimumEscapeTimeMs(gabrielChargeHalfWidth, playerSpeed)).toBeLessThan(1_200);
        expect(getMinimumEscapeTimeMs(gabrielWideStrikeRadius, playerSpeed)).toBeLessThan(1_000);
        expect(getMinimumEscapeTimeMs(gabrielAuraRadius, playerSpeed)).toBeLessThan(gabrielAuraTelegraphMs);
    });
});
