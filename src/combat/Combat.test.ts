import { describe, expect, it } from "vitest";

import {
    applyDamage,
    chooseEnemyObjective,
    collectTickDamage,
    distanceBetween,
    selectNearestLegalTarget,
    velocityTowardsTarget,
} from "./Combat";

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
            { target: "gate", damage: 30 },
            { target: "leviathan", damage: 20 },
            { target: "gate", damage: 5 },
        ])).toEqual({ leviathan: 20, gate: 35 });
    });
});
