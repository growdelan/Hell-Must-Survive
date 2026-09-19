import { describe, expect, it } from "vitest";

import { getSoulFurnaceProfile, SoulFurnaceRuntime } from "./SoulFurnace";

describe("SoulFurnaceRuntime", () => {
    it("przypisuje leczenie Komory do Furnace, ogranicza HP i nie tworzy Ward", () => {
        const runtime = new SoulFurnaceRuntime();
        expect(runtime.healFromOrgan(999, 1000, 0.015)).toBe(1);
        expect(runtime.healFromOrgan(0, 1000, 0.015)).toBe(0);
        expect(runtime.healFromOrgan(500, 1000, Number.NaN)).toBe(0);
        expect(runtime.getSnapshot(1000, 3, true)).toMatchObject({ soulFurnaceHealing: 1, soulWardHp: 0 });
    });
    it("stosuje rangowy zasięg, leczenie i throttle przy masowych zgonach", () => {
        const runtime = new SoulFurnaceRuntime();

        expect(runtime.resolveDeath(1, 221, 500, 650, 1_000, 1, false).triggered).toBe(false);
        const first = runtime.resolveDeath(2, 220, 500, 650, 1_000, 1, false);
        expect(first).toMatchObject({
            sourceId: "gate_soul_furnace",
            triggered: true,
            gateHp: 501.625,
            healed: 1.625,
            soulWardGained: 0,
        });
        expect(runtime.resolveDeath(3, 0, first.gateHp, 650, 1_799, 1, false).triggered).toBe(false);
        expect(runtime.resolveDeath(4, 0, first.gateHp, 650, 1_800, 1, false)).toMatchObject({
            triggered: true,
            healed: 1.625,
        });
    });

    it("tworzy Ward wyłącznie z overhealu Rank III i respektuje cap zwykły oraz Ascended", () => {
        const regular = new SoulFurnaceRuntime();
        let gateHp = 648;
        for (let time = 0; time <= 20_000; time += 600) {
            gateHp = regular.resolveDeath(time + 1, 0, gateHp, 650, time, 3, false).gateHp;
        }
        expect(gateHp).toBe(650);
        expect(regular.getSnapshot(650, 3, false)).toMatchObject({
            soulWardHp: 39,
            soulWardMaxHp: 39,
            soulFurnaceHealing: 2,
        });

        const ascended = new SoulFurnaceRuntime();
        for (let time = 0; time <= 30_000; time += 600) {
            ascended.resolveDeath(time + 1, 0, 650, 650, time, 3, true);
        }
        expect(ascended.getSnapshot(650, 3, true)).toMatchObject({ soulWardHp: 65, soulWardMaxHp: 65 });
    });

    it("absorbuje Ward przed HP i raportuje faktycznie pochłonięte obrażenia", () => {
        const runtime = new SoulFurnaceRuntime();
        runtime.resolveDeath(1, 0, 650, 650, 0, 3, false);

        expect(runtime.absorbDamage(3)).toEqual({ damageToGate: 0, absorbed: 3 });
        expect(runtime.absorbDamage(4)).toEqual({ damageToGate: 3.75, absorbed: 0.25 });
        expect(runtime.getSnapshot(650, 3, false)).toMatchObject({ soulWardHp: 0, soulWardAbsorbed: 3.25 });
    });

    it("zanika po opóźnieniu wyłącznie w aktywnym czasie i odświeża opóźnienie overhealem", () => {
        const runtime = new SoulFurnaceRuntime();
        runtime.resolveDeath(1, 0, 650, 650, 0, 3, false);
        runtime.advance(4_000, false, 650, 3, false);
        expect(runtime.getSnapshot(650, 3, false).soulWardHp).toBe(3.25);

        runtime.advance(3_500, true, 650, 3, false);
        runtime.resolveDeath(2, 0, 650, 650, 600, 3, false);
        runtime.advance(3_999, true, 650, 3, false);
        expect(runtime.getSnapshot(650, 3, false).soulWardHp).toBe(6.5);
        runtime.advance(101, true, 650, 3, false);
        expect(runtime.getSnapshot(650, 3, false).soulWardHp).toBeCloseTo(5.525);
    });

    it("wydłuża opóźnienie istniejącego Ward po przejściu do Ascended", () => {
        const runtime = new SoulFurnaceRuntime();
        runtime.resolveDeath(1, 0, 650, 650, 0, 3, false);
        runtime.advance(3_500, true, 650, 3, false);

        runtime.advance(1_499, true, 650, 3, true);
        expect(runtime.getSnapshot(650, 3, true).soulWardHp).toBe(3.25);
        runtime.advance(2, true, 650, 3, true);
        expect(runtime.getSnapshot(650, 3, true).soulWardHp).toBeCloseTo(3.24025);
    });

    it("scala profil Ascended bez zmiany leczenia i throttle", () => {
        expect(getSoulFurnaceProfile(3, true)).toMatchObject({
            healMaxHpRatio: 0.005,
            throttleMs: 600,
            soulWardMaxHpRatio: 0.10,
            soulWardDecayDelayMs: 5000,
        });
    });
});
