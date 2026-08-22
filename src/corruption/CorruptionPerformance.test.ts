import { describe, expect, it } from "vitest";

import { TimedEffectPool } from "../combat/EnemyAbilities";
import { performanceProfiles } from "../playtest/PerformanceProfile";
import { BroodSystem } from "../progression/Hellspawn";

interface Effect {
    readonly id: number;
    readonly endsAtMs: number;
}

describe("limity końcówki Corruption", () => {
    it.each([performanceProfiles.desktop, performanceProfiles.mobile])(
        "$id utrzymuje osobne pule bez wypierania aktywnych efektów wroga",
        (profile) => {
            const rifts = new TimedEffectPool<Effect>(profile.corruptionRiftLimit);
            const spikes = new TimedEffectPool<Effect>(profile.corruptionSpikesLimit);
            const enemyProjectiles = new TimedEffectPool<Effect>(profile.enemyProjectileLimit);
            const enemyZones = new TimedEffectPool<Effect>(profile.activeZoneLimit);

            for (let id = 0; id < profile.corruptionRiftLimit; id += 1) {
                expect(rifts.acquire({ id, endsAtMs: 1_000 }, 0)).toBe(true);
            }
            for (let id = 0; id < profile.corruptionSpikesLimit; id += 1) {
                expect(spikes.acquire({ id, endsAtMs: 1_000 }, 0)).toBe(true);
            }
            const activeRifts = rifts.active(0);
            const activeSpikes = spikes.active(0);

            expect(rifts.acquire({ id: 99, endsAtMs: 1_000 }, 0)).toBe(false);
            expect(spikes.acquire({ id: 99, endsAtMs: 1_000 }, 0)).toBe(false);
            expect(rifts.active(0)).toEqual(activeRifts);
            expect(spikes.active(0)).toEqual(activeSpikes);
            expect(enemyProjectiles.acquire({ id: 1, endsAtMs: 1_000 }, 0)).toBe(true);
            expect(enemyZones.acquire({ id: 1, endsAtMs: 1_000 }, 0)).toBe(true);
        },
    );

    it.each([performanceProfiles.desktop, performanceProfiles.mobile])(
        "$id respektuje podlimit Impów i wspólny limit pomiotu",
        (profile) => {
            const brood = new BroodSystem({
                maxActive: profile.broodLimit,
                impLimit: profile.corruptionImpLimit,
            }, 29);
            for (let index = 0; index < profile.corruptionImpLimit; index += 1) {
                expect(brood.spawn("imp", { x: index, y: 0 })).toBeDefined();
            }
            const activeBefore = brood.getActive();

            expect(brood.spawn("imp", { x: 999, y: 0 })).toBeUndefined();
            expect(brood.getActive()).toEqual(activeBefore);
            expect(brood.spawn("hellspawn", { x: 1_000, y: 0 })).toBeDefined();
        },
    );

    it("ten sam profil odtwarza saturację, a restart tworzy puste pule", () => {
        const trace = () => {
            const pool = new TimedEffectPool<Effect>(performanceProfiles.mobile.corruptionRiftLimit);
            const decisions = [1, 2, 3].map((id) => pool.acquire({ id, endsAtMs: 100 }, 0));
            return { decisions, active: pool.active(0) };
        };

        expect(trace()).toEqual(trace());
        expect(new TimedEffectPool<Effect>(performanceProfiles.mobile.corruptionRiftLimit).active(0)).toEqual([]);
        expect(new BroodSystem({
            maxActive: performanceProfiles.mobile.broodLimit,
            impLimit: performanceProfiles.mobile.corruptionImpLimit,
        }, 29).getActive()).toEqual([]);
    });
});
