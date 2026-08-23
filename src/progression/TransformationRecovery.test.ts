import { describe, expect, it } from "vitest";

import type { EnemyRole } from "../combat/Combat";
import {
    getTransformationDisplacement,
    isTransformationDamageProtected,
    resolveTransformationDisplacement,
    resolveTransformationLeviathanDamage,
    resolveTransformationRecoveryBatch,
    TransformationRecoveryQueue,
    transformationRecoveryProfiles,
    type TransformationState,
} from "./TransformationRecovery";

const baseState: TransformationState = {
    gluttonyAwakened: false,
    abyssAwakened: false,
    hellspawnAwakened: false,
    ascendant: false,
};
const world = { left: 0, right: 1_000, top: 0, bottom: 800 };
const gate = { x: 500, y: 400, width: 300, height: 300 };

describe("kolejka recovery transformacji", () => {
    it("kolejkuje wyłącznie pierwsze Awakens oraz pierwszy Ascendant", () => {
        const queue = new TransformationRecoveryQueue();
        const awakened = { ...baseState, gluttonyAwakened: true };
        const secondAwakening = { ...awakened, abyssAwakened: true };
        const ascendant = { ...secondAwakening, ascendant: true };

        queue.observe(baseState, awakened);
        queue.observe(awakened, secondAwakening);
        queue.observe(secondAwakening, ascendant);

        expect(queue.consume(true)).toEqual(["awakens", "ascendant"]);
    });

    it("nie uruchamia recovery podczas kolejki pauz", () => {
        const queue = new TransformationRecoveryQueue();
        queue.observe(baseState, { ...baseState, hellspawnAwakened: true });

        expect(queue.consume(false)).toEqual([]);
        expect(queue.size).toBe(1);
        expect(queue.consume(true)).toEqual(["awakens"]);
        expect(queue.size).toBe(0);
    });

    it("czeka na zamknięcie pełnego łańcucha level-up i Corruption", () => {
        const queue = new TransformationRecoveryQueue();
        queue.observe(baseState, { ...baseState, abyssAwakened: true });

        expect(queue.consume(false)).toEqual([]);
        expect(queue.consume(false)).toEqual([]);
        expect(queue.consume(false)).toEqual([]);
        expect(queue.consume(true)).toEqual(["awakens"]);
    });
});

describe("profil recovery transformacji", () => {
    it("odtwarza wartości P0 oraz klasyfikuje wszystkie role", () => {
        expect(transformationRecoveryProfiles.awakens).toEqual({
            healingFraction: 0.12,
            protectionMs: 900,
            radius: 200,
            regularDisplacement: 80,
            eliteDisplacement: 20,
        });
        expect(transformationRecoveryProfiles.ascendant).toEqual({
            healingFraction: 0.10,
            protectionMs: 1_200,
            radius: 280,
            regularDisplacement: 140,
            eliteDisplacement: 50,
        });
        const regularRoles: readonly EnemyRole[] = ["penitent", "crusader", "longbowman", "priest", "exorcist"];
        const eliteRoles: readonly EnemyRole[] = ["templar", "paladin", "siege-engine"];
        expect(regularRoles.map((role) =>
            getTransformationDisplacement(role, transformationRecoveryProfiles.awakens))).toEqual([80, 80, 80, 80, 80]);
        expect(eliteRoles.map((role) =>
            getTransformationDisplacement(role, transformationRecoveryProfiles.awakens))).toEqual([20, 20, 20]);
    });

    it("odpycha radialnie bez zmiany pozycji przeciwnika poza promieniem", () => {
        const profile = transformationRecoveryProfiles.awakens;
        expect(resolveTransformationDisplacement(
            { x: 100, y: 100 },
            { id: 1, role: "crusader", x: 130, y: 140, collisionRadius: 10 },
            profile,
            world,
            gate,
        )).toEqual({ x: 178, y: 204 });
        expect(resolveTransformationDisplacement(
            { x: 100, y: 100 },
            { id: 2, role: "crusader", x: 301, y: 100, collisionRadius: 10 },
            profile,
            world,
            gate,
        )).toEqual({ x: 301, y: 100 });
    });

    it("wyprowadza kierunek w centrum deterministycznie z enemy.id", () => {
        const first = resolveTransformationDisplacement(
            { x: 100, y: 100 },
            { id: 7, role: "penitent", x: 100, y: 100, collisionRadius: 10 },
            transformationRecoveryProfiles.awakens,
            world,
            gate,
        );
        const repeated = resolveTransformationDisplacement(
            { x: 100, y: 100 },
            { id: 7, role: "penitent", x: 100, y: 100, collisionRadius: 10 },
            transformationRecoveryProfiles.awakens,
            world,
            gate,
        );
        const other = resolveTransformationDisplacement(
            { x: 100, y: 100 },
            { id: 8, role: "penitent", x: 100, y: 100, collisionRadius: 10 },
            transformationRecoveryProfiles.awakens,
            world,
            gate,
        );

        expect(repeated).toEqual(first);
        expect(other).not.toEqual(first);
        expect(Math.hypot(first.x - 100, first.y - 100)).toBeCloseTo(80);
    });

    it("zatrzymuje odepchnięcie na granicy świata i przed bryłą Wrót", () => {
        expect(resolveTransformationDisplacement(
            { x: 100, y: 100 },
            { id: 1, role: "crusader", x: 20, y: 100, collisionRadius: 12 },
            transformationRecoveryProfiles.awakens,
            world,
            gate,
        )).toEqual({ x: 12, y: 100 });

        const beforeGate = resolveTransformationDisplacement(
            { x: 100, y: 400 },
            { id: 2, role: "crusader", x: 300, y: 400, collisionRadius: 15 },
            transformationRecoveryProfiles.ascendant,
            world,
            gate,
        );
        expect(beforeGate.x).toBeCloseTo(334.99);
        expect(beforeGate.y).toBe(400);
    });

    it("nie wpuszcza przeciwnika stojącego stycznie do Wrót do ich wnętrza", () => {
        const cases = [
            { enemy: { x: 335, y: 400 }, inwardOrigin: { x: 100, y: 400 }, outwardOrigin: { x: 500, y: 400 } },
            { enemy: { x: 665, y: 400 }, inwardOrigin: { x: 900, y: 400 }, outwardOrigin: { x: 500, y: 400 } },
            { enemy: { x: 500, y: 235 }, inwardOrigin: { x: 500, y: 50 }, outwardOrigin: { x: 500, y: 400 } },
            { enemy: { x: 500, y: 565 }, inwardOrigin: { x: 500, y: 750 }, outwardOrigin: { x: 500, y: 400 } },
        ] as const;
        for (const [index, testCase] of cases.entries()) {
            const enemy = { id: index + 1, role: "crusader" as const, ...testCase.enemy, collisionRadius: 15 };
            expect(resolveTransformationDisplacement(
                testCase.inwardOrigin,
                enemy,
                transformationRecoveryProfiles.ascendant,
                world,
                gate,
            )).toEqual(testCase.enemy);
            expect(resolveTransformationDisplacement(
                testCase.outwardOrigin,
                enemy,
                transformationRecoveryProfiles.ascendant,
                world,
                gate,
            )).not.toEqual(testCase.enemy);
        }
    });

    it("obsługuje styczne narożniki bez wejścia w bryłę Wrót", () => {
        const cases = [
            { enemy: { x: 332, y: 232 }, inwardOrigin: { x: 100, y: 100 } },
            { enemy: { x: 668, y: 232 }, inwardOrigin: { x: 900, y: 100 } },
            { enemy: { x: 668, y: 568 }, inwardOrigin: { x: 900, y: 700 } },
            { enemy: { x: 332, y: 568 }, inwardOrigin: { x: 100, y: 700 } },
        ] as const;
        for (const [index, testCase] of cases.entries()) {
            const enemy = { id: index + 5, role: "templar" as const, ...testCase.enemy, collisionRadius: 18 };
            expect(resolveTransformationDisplacement(
                testCase.inwardOrigin,
                enemy,
                transformationRecoveryProfiles.ascendant,
                world,
                gate,
            )).toEqual(testCase.enemy);
            const outward = resolveTransformationDisplacement(
                gate,
                enemy,
                transformationRecoveryProfiles.ascendant,
                world,
                gate,
            );
            expect(Math.hypot(outward.x - gate.x, outward.y - gate.y))
                .toBeGreaterThan(Math.hypot(enemy.x - gate.x, enemy.y - gate.y));
        }
    });

    it("pozwala na radialne odepchnięcie styczne do boków i narożników Wrót", () => {
        const sideCases = [
            { enemy: { x: 335, y: 400 }, origin: { x: 335, y: 300 }, expected: { x: 335, y: 540 } },
            { enemy: { x: 665, y: 400 }, origin: { x: 665, y: 300 }, expected: { x: 665, y: 540 } },
            { enemy: { x: 500, y: 235 }, origin: { x: 400, y: 235 }, expected: { x: 640, y: 235 } },
            { enemy: { x: 500, y: 565 }, origin: { x: 400, y: 565 }, expected: { x: 640, y: 565 } },
        ] as const;
        for (const [index, testCase] of sideCases.entries()) {
            expect(resolveTransformationDisplacement(
                testCase.origin,
                { id: index + 20, role: "crusader", ...testCase.enemy, collisionRadius: 15 },
                transformationRecoveryProfiles.ascendant,
                world,
                gate,
            )).toEqual(testCase.expected);
        }

        const cornerCases = [
            { enemy: { x: 332, y: 232 }, origin: { x: 232, y: 232 }, expected: { x: 382, y: 232 } },
            { enemy: { x: 668, y: 232 }, origin: { x: 768, y: 232 }, expected: { x: 618, y: 232 } },
            { enemy: { x: 668, y: 568 }, origin: { x: 768, y: 568 }, expected: { x: 618, y: 568 } },
            { enemy: { x: 332, y: 568 }, origin: { x: 232, y: 568 }, expected: { x: 382, y: 568 } },
        ] as const;
        for (const [index, testCase] of cornerCases.entries()) {
            expect(resolveTransformationDisplacement(
                testCase.origin,
                { id: index + 30, role: "templar", ...testCase.enemy, collisionRadius: 18 },
                transformationRecoveryProfiles.ascendant,
                world,
                gate,
            )).toEqual(testCase.expected);
        }
    });
});

describe("integracja recovery transformacji", () => {
    it("tworzy pełny plan Awakens bez mutowania stanu zachowania przeciwnika", () => {
        const enemy = {
            id: 11,
            role: "paladin" as const,
            x: 200,
            y: 100,
            collisionRadius: 19,
            abilityCooldownMs: 2_500,
            abilityTelegraph: { resolvesAtMs: 4_000 },
            abilityTarget: { x: 300, y: 200 },
        };
        const before = structuredClone(enemy);
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            1_000,
            420,
            { x: 100, y: 100 },
            [enemy],
            world,
            gate,
        );

        expect(batch).toMatchObject({
            healingAmount: 50.4,
            protectionUntilMs: 1_900,
            vfxUntilMs: 1_900,
            vfxRadius: 200,
            clearsTemporarySlows: true,
        });
        expect(batch?.enemyPositions).toEqual([{ id: 11, x: 220, y: 100 }]);
        expect(enemy).toEqual(before);
    });

    it("stosuje profil Ascendant i zachowuje dłuższą ochronę przy skumulowanej kolejce", () => {
        expect(resolveTransformationRecoveryBatch(
            ["awakens", "ascendant"],
            5_000,
            420,
            { x: 100, y: 100 },
            [],
            world,
            gate,
        )).toMatchObject({
            healingAmount: 92.4,
            protectionUntilMs: 6_200,
            vfxUntilMs: 6_200,
            vfxRadius: 280,
        });
    });

    it("chroni Lewiatana także przed obrażeniami bossa, ale nigdy Wrót", () => {
        expect(isTransformationDamageProtected("leviathan", 5_899, 5_900)).toBe(true);
        expect(isTransformationDamageProtected("leviathan", 5_900, 5_900)).toBe(false);
        expect(isTransformationDamageProtected("gate", 5_000, 5_900)).toBe(false);
        expect(resolveTransformationLeviathanDamage(10, 70, 5_899, 5_900)).toBe(0);
        expect(resolveTransformationLeviathanDamage(10, 70, 5_900, 5_900)).toBe(80);
    });

    it("nie tworzy efektu bez oczekującej transformacji", () => {
        expect(resolveTransformationRecoveryBatch(
            [],
            1_000,
            420,
            { x: 100, y: 100 },
            [],
            world,
            gate,
        )).toBeUndefined();
    });
});
