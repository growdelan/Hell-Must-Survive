import { describe, expect, it } from "vitest";

import { getDevourProfile, getDevourTargetClass, resolveDevour } from "./DevouringMaw";

describe("Devouring Maw", () => {
    it("traktuje bazowe role Penitent i Crusader jako zwykłe cele", () => {
        expect(getDevourTargetClass("penitent")).toBe("regular");
        expect(getDevourTargetClass("crusader")).toBe("regular");
    });

    it("zwiększa zasięg, liczbę celów i częstotliwość przez trzy rangi", () => {
        const first = getDevourProfile(1)!;
        const second = getDevourProfile(2)!;
        const third = getDevourProfile(3)!;

        expect([first.maxTargets, second.maxTargets, third.maxTargets]).toEqual([1, 2, 3]);
        expect(first.range).toBeLessThan(second.range);
        expect(second.range).toBeLessThan(third.range);
        expect(first.cooldownMs).toBeGreaterThan(second.cooldownMs);
        expect(second.cooldownMs).toBeGreaterThan(third.cooldownMs);
        expect(first).toMatchObject({ cooldownMs: 4800, range: 155 });
    });

    it("wykonuje zwykły cel, ale elicie tylko zadaje ciężkie obrażenia", () => {
        const hits = resolveDevour({ x: 0, y: 0 }, { x: 1, y: 0 }, [
            { id: 1, x: 80, y: 0, hp: 40, targetClass: "regular" },
            { id: 2, x: 100, y: 10, hp: 300, targetClass: "elite" },
            { id: 3, x: 110, y: 0, hp: 5000, targetClass: "boss" },
        ], 3);

        expect(hits).toContainEqual({ targetId: 1, targetClass: "regular", damage: 40, executed: true });
        expect(hits).toContainEqual({ targetId: 2, targetClass: "elite", damage: 120, executed: false });
        expect(hits).toContainEqual({ targetId: 3, targetClass: "boss", damage: 60, executed: false });
    });

    it("respektuje przedni stożek", () => {
        expect(resolveDevour({ x: 0, y: 0 }, { x: 1, y: 0 }, [
            { id: 1, x: -50, y: 0, hp: 10, targetClass: "regular" },
        ], 3)).toEqual([]);
    });
});
