import { describe, expect, it } from "vitest";

import {
    createRuptureCorruptionRequest,
    getFeastHealing,
    getDevourAttackMode,
    getRuptureBatchDamage,
    getRuptureProfile,
    getSecondMouthProfile,
    isEndlessMawAttack,
    resolveEndlessMaw,
    resolveRadialDamage,
    resolveSecondMouth,
} from "./Gluttony";

describe("efekty Gluttony", () => {
    it("Feast of Flesh leczy więcej za silniejszą ofiarę i rośnie z rangą", () => {
        expect([1, 2, 3].map((rank) => getFeastHealing(rank, "regular"))).toEqual([10, 18, 26]);
        expect(getFeastHealing(1, "regular")).toBeLessThan(getFeastHealing(1, "elite"));
        expect(getFeastHealing(1, "elite")).toBeLessThan(getFeastHealing(1, "boss"));
        expect(getFeastHealing(3, "regular")).toBeGreaterThan(getFeastHealing(1, "regular"));
    });

    it("Ruptured Belly zwiększa obrażenia i promień oraz wystawia hook Corruption dopiero na trzeciej randze", () => {
        const first = getRuptureProfile(1)!;
        const third = getRuptureProfile(3)!;

        expect([1, 2, 3].map((rank) => getRuptureProfile(rank)!.damage)).toEqual([34, 52, 76]);
        expect(third.radius).toBeGreaterThan(first.radius);
        expect(getRuptureBatchDamage(third.damage, 1)).toBe(76);
        expect(getRuptureBatchDamage(third.damage, 3)).toBeCloseTo(98.8);
        expect(getRuptureBatchDamage(third.damage, 8)).toBeCloseTo(110.2);
        expect(createRuptureCorruptionRequest({ x: 10, y: 20 }, 2)).toBeUndefined();
        expect(createRuptureCorruptionRequest({ x: 10, y: 20 }, 3)).toEqual({
            x: 10,
            y: 20,
            radius: third.corruptionRadius,
            source: "ruptured-belly",
        });
    });

    it("eksplozja zadaje ograniczone obrażenia tylko w promieniu", () => {
        expect(resolveRadialDamage({ x: 0, y: 0 }, [
            { id: 1, x: 30, y: 0, hp: 20, targetClass: "regular" },
            { id: 2, x: 300, y: 0, hp: 100, targetClass: "elite" },
        ], 100, 50)).toEqual([
            { targetId: 1, targetClass: "regular", damage: 20, executed: false },
        ]);
    });

    it("Second Mouth atakuje tylny sektor, rośnie i nie wykonuje elit", () => {
        expect(getSecondMouthProfile(1)).toMatchObject({ damage: 44, cooldownMs: 3000, range: 145 });
        expect(getSecondMouthProfile(2)).toMatchObject({ damage: 54, cooldownMs: 2500 });
        expect(getSecondMouthProfile(3)).toMatchObject({ damage: 66, cooldownMs: 2000, maxTargets: 2 });
        expect(getSecondMouthProfile(3)!.range).toBeGreaterThan(getSecondMouthProfile(1)!.range);
        const hits = resolveSecondMouth({ x: 0, y: 0 }, { x: 1, y: 0 }, [
            { id: 1, x: 100, y: 0, hp: 30, targetClass: "regular" },
            { id: 2, x: -100, y: 0, hp: 300, targetClass: "elite" },
            { id: 3, x: -120, y: 20, hp: 5000, targetClass: "boss" },
        ], 3);

        expect(hits).toEqual([
            { targetId: 2, targetClass: "elite", damage: 66, executed: false },
            { targetId: 3, targetClass: "boss", damage: 66, executed: false },
        ]);
    });

    it("The Endless Maw uruchamia się co czwarty Devour i respektuje odporności", () => {
        expect([1, 2, 3, 4, 5, 8].filter(isEndlessMawAttack)).toEqual([4, 8]);
        const hits = resolveEndlessMaw({ x: 0, y: 0 }, [
            { id: 1, x: 80, y: 0, hp: 40, targetClass: "regular" },
            { id: 2, x: 100, y: 0, hp: 500, targetClass: "elite" },
            { id: 3, x: 120, y: 0, hp: 5000, targetClass: "boss" },
        ]);

        expect(hits).toContainEqual({ targetId: 1, targetClass: "regular", damage: 40, executed: true });
        expect(hits).toContainEqual({ targetId: 2, targetClass: "elite", damage: 220, executed: false });
        expect(hits).toContainEqual({ targetId: 3, targetClass: "boss", damage: 120, executed: false });
    });

    it("The Endless Maw ma własny tryb ataku bez rangi Devouring Maw", () => {
        expect(getDevourAttackMode(0, false, 1)).toBe("none");
        expect(getDevourAttackMode(0, true, 1)).toBe("endlessMaw");
        expect(getDevourAttackMode(3, true, 4)).toBe("endlessMaw");
        expect(getDevourAttackMode(3, true, 5)).toBe("devour");
    });
});
