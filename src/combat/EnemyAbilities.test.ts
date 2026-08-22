import { describe, expect, it } from "vitest";

import {
    TimedEffectPool,
    beginEnemyAbility,
    enemyAbilityDefinitions,
    executeEnemyAbility,
    getPriestAbility,
    resolveSiegeImpact,
    resolveProjectilePosition,
    resolveStrongestSlowMultiplier,
    resolveZoneTick,
} from "./EnemyAbilities";

describe("kontrakt zdolności wrogów", () => {
    it("blokuje pozycję podczas wspólnej sekwencji telegraph → execute → effect", () => {
        const target = { x: 120, y: 80 };
        const telegraph = beginEnemyAbility(enemyAbilityDefinitions.longbowman, target, 1_000);
        target.x = 900;

        expect(telegraph).toMatchObject({ phase: "telegraph", resolvesAtMs: 1_700, target: { x: 120, y: 80 } });
        expect(executeEnemyAbility(telegraph, 1_699)).toBeUndefined();
        expect(executeEnemyAbility(telegraph, 1_700)).toMatchObject({
            phase: "active", target: { x: 120, y: 80 }, effect: { kind: "projectile", speed: 600, damage: 18 },
        });
    });

    it("przechowuje okna uniku i parametry pięciu ról zgodne ze specyfikacją", () => {
        expect(enemyAbilityDefinitions.longbowman.telegraphMs).toBe(700);
        expect(enemyAbilityDefinitions.priestConsecration.effect).toMatchObject({ radius: 160, durationMs: 3_000, tickMs: 750, damage: 12 });
        expect(enemyAbilityDefinitions.exorcist).toMatchObject({
            telegraphMs: 1_200,
            effect: {
                radius: 220, durationMs: 4_000, tickMs: 800, damage: 14, speedMultiplier: 0.7,
                suppressesCorruption: true, suppressesBrood: true,
            },
        });
        expect(enemyAbilityDefinitions.paladin.effect).toMatchObject({
            speed: 620, radius: 110, damage: 48, speedMultiplier: 0.75, slowDurationMs: 1_000,
        });
        expect(enemyAbilityDefinitions.siegeEngine.effect).toMatchObject({ gateDamage: 78, radius: 180, leviathanDamage: 50 });
    });

    it("naprzemiennie wybiera wsparcie i konsekrację Priesta", () => {
        expect([0, 1, 2, 3].map((use) => getPriestAbility(use).effect.kind)).toEqual([
            "support", "zone", "support", "zone",
        ]);
    });

    it("pocisk leci do zapamiętanej pozycji i może chybić po ruchu Lewiatana", () => {
        const impact = resolveProjectilePosition({ x: 0, y: 0 }, { x: 600, y: 0 }, 600, 1_000);

        expect(impact).toEqual({ x: 600, y: 0 });
        expect(Math.hypot(impact.x - 600, impact.y - 120)).toBeGreaterThan(46);
    });
});

describe("resolvery efektów", () => {
    it("stosuje tylko najsilniejsze aktywne spowolnienie i ogranicza je do 30%", () => {
        expect(resolveStrongestSlowMultiplier([
            { speedMultiplier: 0.75, endsAtMs: 2_000 },
            { speedMultiplier: 0.7, endsAtMs: 3_000 },
            { speedMultiplier: 0.4, endsAtMs: 4_000 },
        ], 1_000)).toBe(0.7);
        expect(resolveStrongestSlowMultiplier([{ speedMultiplier: 0.75, endsAtMs: 2_000 }], 2_000)).toBe(1);
    });

    it("ostrzał zawsze rani Wrota, a Lewiatana tylko w promieniu eksplozji", () => {
        expect(resolveSiegeImpact({ x: 0, y: 0 }, { x: 180, y: 0 })).toEqual({ gateDamage: 78, leviathanDamage: 50 });
        expect(resolveSiegeImpact({ x: 0, y: 0 }, { x: 181, y: 0 })).toEqual({ gateDamage: 78, leviathanDamage: 0 });
    });

    it("zużywa termin poza strefą i nie tworzy zaległego ticku po ponownym wejściu", () => {
        const outside = resolveZoneTick(750, 750, 750, false, 0);
        const reenteredBeforeNextTick = resolveZoneTick(outside.nextTickAtMs, 750, 1_000, true, 0);
        const nextScheduledTick = resolveZoneTick(outside.nextTickAtMs, 750, 1_500, true, 0);

        expect(outside).toEqual({ due: true, appliesDamage: false, nextTickAtMs: 1_500 });
        expect(reenteredBeforeNextTick).toEqual({ due: false, appliesDamage: false, nextTickAtMs: 1_500 });
        expect(nextScheduledTick).toEqual({ due: true, appliesDamage: true, nextTickAtMs: 2_250 });
    });

    it("po dużym skoku czasu planuje pierwszy przyszły termin i rozstrzyga najwyżej jeden tick", () => {
        expect(resolveZoneTick(750, 750, 3_200, true, 0)).toEqual({
            due: true,
            appliesDamage: true,
            nextTickAtMs: 3_750,
        });
    });

    it("zużywa należny termin także podczas ochrony Lewiatana", () => {
        expect(resolveZoneTick(1_000, 800, 1_000, true, 1)).toEqual({
            due: true,
            appliesDamage: false,
            nextTickAtMs: 1_800,
        });
    });

    it("pool pomija nowy efekt przy limicie i odzyskuje wygasły slot", () => {
        const pool = new TimedEffectPool<{ readonly id: number; readonly endsAtMs: number }>(2);
        expect(pool.acquire({ id: 1, endsAtMs: 100 }, 0)).toBe(true);
        expect(pool.acquire({ id: 2, endsAtMs: 200 }, 0)).toBe(true);
        expect(pool.acquire({ id: 3, endsAtMs: 300 }, 0)).toBe(false);
        expect(pool.acquire({ id: 3, endsAtMs: 300 }, 100)).toBe(true);
        expect(pool.active(100).map((effect) => effect.id)).toEqual([3, 2]);
    });
});
