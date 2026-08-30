import { describe, expect, it } from "vitest";

import {
    applyDamage,
    chooseEnemyObjective,
    collectTickDamage,
    distanceBetween,
    selectNearestLegalTarget,
    velocityTowardsTarget,
    rangedMovementTowardsBand,
} from "./Combat";
import { applyEnemyDamage, enemyDefinitions, getEnemyDisplayWidth, isEliteEnemyRole } from "./EnemyDefinitions";
import { resolveTargetClass } from "./TargetClassification";

describe("obrażenia", () => {
    it("ogranicza HP do zera i ignoruje niedodatnie obrażenia", () => {
        expect(applyDamage(20, 25)).toBe(0);
        expect(applyDamage(20, -5)).toBe(20);
    });
});

describe("targetowanie", () => {
    it("autoatak wybiera najbliższego żywego przeciwnika w zasięgu", () => {
        const target = selectNearestLegalTarget(
            { x: 0, y: 0 },
            [
                { id: 1, x: 20, y: 0, hp: 0 },
                { id: 2, x: 90, y: 0, hp: 10 },
                { id: 3, x: 40, y: 0, hp: 10 },
            ],
            60,
        );

        expect(target?.id).toBe(3);
        expect(applyDamage(target!.hp, 10)).toBe(0);
    });

    it("nie wybiera celu poza zasięgiem", () => {
        expect(selectNearestLegalTarget({ x: 0, y: 0 }, [{ id: 1, x: 61, y: 0, hp: 10 }], 60)).toBeUndefined();
    });

    it("Penitent wybiera Wrota, dopóki Lewiatan nie blokuje mu drogi", () => {
        expect(chooseEnemyObjective("penitent", { x: 0, y: 0 }, { x: 200, y: 0 }, 80)).toBe("gate");
        expect(chooseEnemyObjective("penitent", { x: 0, y: 0 }, { x: 70, y: 0 }, 80)).toBe("leviathan");
    });

    it("Crusader zawsze wybiera Lewiatana", () => {
        expect(chooseEnemyObjective("crusader", { x: 0, y: 0 }, { x: 1000, y: 1000 }, 80)).toBe("leviathan");
    });

    it("Longbowman priorytetyzuje Lewiatana przy kontakcie i wraca do Wrót bez kontaktu", () => {
        expect(chooseEnemyObjective(
            "longbowman",
            { x: 0, y: 0 },
            { x: 1000, y: 1000 },
            80,
            { leviathanInContact: true },
        )).toBe("leviathan");
        expect(chooseEnemyObjective(
            "longbowman",
            { x: 0, y: 0 },
            { x: 1000, y: 1000 },
            80,
            { leviathanInContact: false },
        )).toBe("gate");
    });

    it("ogranicza obrażenia Longbowmana przeciw Wrotom bez osłabiania ataku na Lewiatana", () => {
        expect(enemyDefinitions.longbowman).toMatchObject({
            gateDamage: 10,
            leviathanDamage: 13,
        });
        expect(enemyDefinitions.penitent.gateDamage).toBe(13);
    });

    it("Crusader i Templar zachowują priorytet Lewiatana nawet bez kontaktu Longbowmana", () => {
        expect(chooseEnemyObjective(
            "crusader", { x: 0, y: 0 }, { x: 1000, y: 1000 }, 80, { leviathanInContact: false },
        )).toBe("leviathan");
        expect(chooseEnemyObjective(
            "templar", { x: 0, y: 0 }, { x: 1000, y: 1000 }, 80, { leviathanInContact: false },
        )).toBe("leviathan");
    });

    it("pełny roster zawiera osiem ról, a Siege Engine zawsze wybiera Wrota", () => {
        expect(Object.keys(enemyDefinitions)).toEqual([
            "penitent", "crusader", "longbowman", "templar", "priest", "exorcist", "paladin", "siege-engine",
        ]);
        expect(chooseEnemyObjective(
            "siege-engine", { x: 0, y: 0 }, { x: 1, y: 1 }, 999, { leviathanInContact: true },
        )).toBe("gate");
        expect(enemyDefinitions["siege-engine"].gateDamage).toBeGreaterThan(enemyDefinitions.templar.gateDamage * 3);
        expect(enemyDefinitions["siege-engine"].attackCooldownMs).toBeGreaterThan(enemyDefinitions.templar.attackCooldownMs);
    });

    it("używa wspólnej klasyfikacji wszystkich ról i Gabriela", () => {
        expect(Object.keys(enemyDefinitions).filter((role) => isEliteEnemyRole(role as keyof typeof enemyDefinitions)))
            .toEqual(["templar", "paladin", "siege-engine"]);
        expect(Object.keys(enemyDefinitions).map((role) => [role, resolveTargetClass(role as keyof typeof enemyDefinitions)]))
            .toEqual([
                ["penitent", "regular"],
                ["crusader", "regular"],
                ["longbowman", "regular"],
                ["templar", "elite"],
                ["priest", "regular"],
                ["exorcist", "regular"],
                ["paladin", "elite"],
                ["siege-engine", "elite"],
            ]);
        expect(resolveTargetClass("gabriel")).toBe("boss");
    });

    it("używa deterministycznych bazowych prędkości PRD 001", () => {
        expect(Object.fromEntries(Object.entries(enemyDefinitions).map(([role, definition]) => [role, definition.speed])))
            .toEqual({
                penitent: 125,
                crusader: 95,
                longbowman: 90,
                templar: 65,
                priest: 80,
                exorcist: 72,
                paladin: 105,
                "siege-engine": 42,
            });
    });

    it("ustawia ludzi na połowę wysokości Lewiatana bez zmiany kolizji ani machiny", () => {
        expect(Object.fromEntries(Object.entries(enemyDefinitions).map(([role, definition]) => [
            role,
            [definition.displayWidth, definition.collisionRadius],
        ]))).toEqual({
            penitent: [56, 12],
            crusader: [56, 15],
            longbowman: [56, 12],
            templar: [56, 18],
            priest: [56, 14],
            exorcist: [56, 16],
            paladin: [56, 19],
            "siege-engine": [98.8, 38],
        });
        expect(getEnemyDisplayWidth("siege-engine", false)).toBe(98.8);
        expect(getEnemyDisplayWidth("siege-engine", true)).toBe(88);
        expect(getEnemyDisplayWidth("paladin", true)).toBe(56);
    });

    it("Longbowman wycofuje się z bliska i zatrzymuje w paśmie ostrzału", () => {
        expect(rangedMovementTowardsBand({ x: 100, y: 0 }, { x: 0, y: 0 }, 300, 500, 90).x).toBeGreaterThan(0);
        expect(rangedMovementTowardsBand({ x: 400, y: 0 }, { x: 0, y: 0 }, 300, 500, 90)).toEqual({ x: 0, y: 0 });
        expect(rangedMovementTowardsBand({ x: 600, y: 0 }, { x: 0, y: 0 }, 300, 500, 90).x).toBeLessThan(0);
    });

    it("Longbowman nie wycofuje się poza granicę świata", () => {
        expect(rangedMovementTowardsBand(
            { x: 19, y: 300 },
            { x: 100, y: 300 },
            300,
            500,
            90,
            { left: 0, right: 1000, top: 0, bottom: 800 },
            19,
        )).toEqual({ x: 0, y: 0 });
    });

    it("pancerz Templara realnie redukuje obrażenia frontowe", () => {
        expect(applyEnemyDamage("templar", 180, 40)).toBe(154);
        expect(applyEnemyDamage("crusader", 180, 40)).toBe(140);
        expect(applyEnemyDamage("templar", 180, 180, true)).toBe(0);
        expect(enemyDefinitions.templar.maxHp).toBeGreaterThan(enemyDefinitions.crusader.maxHp);
        expect(enemyDefinitions.templar.speed).toBeLessThan(enemyDefinitions.crusader.speed);
    });
});

describe("adapter ticka walki", () => {
    it("prowadzi przeciwnika po skosie bez przeszkody aż do zasięgu ataku", () => {
        const target = { x: 120, y: 90 };
        let position = { x: 0, y: 0 };

        for (let frame = 0; frame < 60 && distanceBetween(position, target) > 108; frame += 1) {
            const velocity = velocityTowardsTarget(position, target, 120);
            position = {
                x: position.x + velocity.x / 60,
                y: position.y + velocity.y / 60,
            };
        }

        expect(distanceBetween(position, target)).toBeLessThanOrEqual(108);
    });

    it("zbiera obrażenia obu celów z całego ticka", () => {
        expect(collectTickDamage([
            { target: "gate", damage: 30, attackerId: 7 },
            { target: "leviathan", damage: 20 },
            { target: "gate", damage: 5 },
        ])).toEqual({ leviathan: 20, gate: 35 });
    });
});
