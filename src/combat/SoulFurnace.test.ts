import { describe, expect, it } from "vitest";

import { getSoulFurnaceProfile, SoulFurnaceRuntime } from "./SoulFurnace";

describe("SoulFurnaceRuntime", () => {
    it("stosuje rangowy zasięg, leczenie i throttle przy masowych zgonach", () => {
        const runtime = new SoulFurnaceRuntime();

        expect(runtime.resolveDeath(1, 221, 500, 650, 1_000, 1, false).triggered).toBe(false);
        const first = runtime.resolveDeath(2, 220, 500, 650, 1_000, 1, false);
        expect(first).toMatchObject({
            sourceId: "gate_soul_furnace",
            triggered: true,
            gateHp: 502.275,
            healed: 2.275,
            soulWardGained: 0,
        });
        expect(runtime.resolveDeath(3, 0, first.gateHp, 650, 1_599, 1, false).triggered).toBe(false);
        expect(runtime.resolveDeath(4, 0, first.gateHp, 650, 1_600, 1, false)).toMatchObject({
            triggered: true,
            healed: 2.275,
        });
    });

    it("tworzy Ward wyłącznie z overhealu Rank III i respektuje cap zwykły oraz Ascended", () => {
        const regular = new SoulFurnaceRuntime();
        let gateHp = 648;
        for (let time = 0; time <= 10_000; time += 400) {
            gateHp = regular.resolveDeath(time + 1, 0, gateHp, 650, time, 3, false).gateHp;
        }
        expect(gateHp).toBe(650);
        expect(regular.getSnapshot(650, 3, false)).toMatchObject({
            soulWardHp: 52,
            soulWardMaxHp: 52,
            soulFurnaceHealing: 2,
        });

        const ascended = new SoulFurnaceRuntime();
        for (let time = 0; time <= 20_000; time += 400) {
            ascended.resolveDeath(time + 1, 0, 650, 650, time, 3, true);
        }
        expect(ascended.getSnapshot(650, 3, true)).toMatchObject({ soulWardHp: 97.5, soulWardMaxHp: 97.5 });
    });

    it("absorbuje Ward przed HP i raportuje faktycznie pochłonięte obrażenia", () => {
        const runtime = new SoulFurnaceRuntime();
        runtime.resolveDeath(1, 0, 650, 650, 0, 3, false);

        expect(runtime.absorbDamage(3)).toEqual({ damageToGate: 0, absorbed: 3 });
        expect(runtime.absorbDamage(4)).toEqual({ damageToGate: 2.125, absorbed: 1.875 });
        expect(runtime.getSnapshot(650, 3, false)).toMatchObject({ soulWardHp: 0, soulWardAbsorbed: 4.875 });
    });

    it("zanika po opóźnieniu wyłącznie w aktywnym czasie i odświeża opóźnienie overhealem", () => {
        const runtime = new SoulFurnaceRuntime();
        runtime.resolveDeath(1, 0, 650, 650, 0, 3, false);
        runtime.advance(4_000, false, 650, 3, false);
        expect(runtime.getSnapshot(650, 3, false).soulWardHp).toBe(4.875);

        runtime.advance(3_500, true, 650, 3, false);
        runtime.resolveDeath(2, 0, 650, 650, 400, 3, false);
        runtime.advance(3_999, true, 650, 3, false);
        expect(runtime.getSnapshot(650, 3, false).soulWardHp).toBe(9.75);
        runtime.advance(1_001, true, 650, 3, false);
        expect(runtime.getSnapshot(650, 3, false).soulWardHp).toBeCloseTo(3.25);
    });

    it("wydłuża opóźnienie istniejącego Ward po przejściu do Ascended", () => {
        const runtime = new SoulFurnaceRuntime();
        runtime.resolveDeath(1, 0, 650, 650, 0, 3, false);
        runtime.advance(3_500, true, 650, 3, false);

        runtime.advance(2_499, true, 650, 3, true);
        expect(runtime.getSnapshot(650, 3, true).soulWardHp).toBe(4.875);
        runtime.advance(2, true, 650, 3, true);
        expect(runtime.getSnapshot(650, 3, true).soulWardHp).toBeCloseTo(4.8685);
    });

    it("scala profil Ascended bez zmiany leczenia i throttle", () => {
        expect(getSoulFurnaceProfile(3, true)).toMatchObject({
            healMaxHpRatio: 0.0075,
            throttleMs: 400,
            soulWardMaxHpRatio: 0.15,
            soulWardDecayDelayMs: 6000,
        });
    });
});
