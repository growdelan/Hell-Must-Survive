import { describe, expect, it } from "vitest";

import { SeededRandom, createRunSeed } from "../progression/SeededRandom";

import {
    CategorizedTimedEffectPool,
    EnemyAbilityScheduler,
    TimedEffectPool,
    beginEnemyAbility,
    enemyAbilityDefinitions,
    enemyAbilityScheduleDefinitions,
    executeEnemyAbility,
    getAbilityZoneLimit,
    getPriestAbility,
    resolveFirstEnemyAbilityCooldown,
    resolveEnemySupportMultipliers,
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

        expect(telegraph).toMatchObject({ phase: "telegraph", resolvesAtMs: 1_850, target: { x: 120, y: 80 } });
        expect(executeEnemyAbility(telegraph, 1_849)).toBeUndefined();
        expect(executeEnemyAbility(telegraph, 1_850)).toMatchObject({
            phase: "active", target: { x: 120, y: 80 }, effect: { kind: "projectile", speed: 600, damage: 24 },
        });
    });

    it("przechowuje okna uniku i parametry pięciu ról zgodne ze specyfikacją", () => {
        expect(enemyAbilityDefinitions.longbowman.telegraphMs).toBe(850);
        expect(enemyAbilityDefinitions.priestSupport).toMatchObject({
            telegraphMs: 1_200,
            cooldownMs: 6_500,
            effect: {
                radius: 210, durationMs: 3_200, heal: 20,
                speedMultiplier: 1.1, attackCooldownMultiplier: 0.88,
            },
        });
        expect(enemyAbilityDefinitions.priestConsecration).toMatchObject({
            telegraphMs: 1_200,
            cooldownMs: 6_500,
            effect: { radius: 150, durationMs: 2_600, tickMs: 850, damage: 14, speedMultiplier: 0.82 },
        });
        expect(enemyAbilityDefinitions.exorcist).toMatchObject({
            telegraphMs: 1_400,
            cooldownMs: 8_000,
            effect: {
                radius: 190, durationMs: 3_200, tickMs: 900, damage: 15, speedMultiplier: 0.8,
                suppressesCorruption: true, suppressesBrood: true,
            },
        });
        expect(enemyAbilityDefinitions.paladin.effect).toMatchObject({
            speed: 620, radius: 110, damage: 60, speedMultiplier: 0.75, slowDurationMs: 1_000,
        });
        expect(enemyAbilityDefinitions.siegeEngine.effect).toMatchObject({ gateDamage: 78, radius: 180, leviathanDamage: 60 });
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

describe("scheduler startów zdolności", () => {
    it("przechowuje komplet zakresów pierwszego cooldownu i minimalnych odstępów P0", () => {
        expect(enemyAbilityScheduleDefinitions).toEqual({
            longbowman: { firstCooldownMinMs: 1_200, firstCooldownMaxMs: 2_200, minimumStartGapMs: 700 },
            priest: { firstCooldownMinMs: 2_400, firstCooldownMaxMs: 4_200, minimumStartGapMs: 1_200 },
            exorcist: { firstCooldownMinMs: 2_800, firstCooldownMaxMs: 4_800, minimumStartGapMs: 1_800 },
            paladin: { firstCooldownMinMs: 3_000, firstCooldownMaxMs: 4_500, minimumStartGapMs: 1_200 },
            "siege-engine": { firstCooldownMinMs: 2_500, firstCooldownMaxMs: 4_000, minimumStartGapMs: 1_500 },
        });
        expect(resolveFirstEnemyAbilityCooldown("longbowman", 0)).toBe(1_200);
        expect(resolveFirstEnemyAbilityCooldown("longbowman", 0.5)).toBe(1_700);
        expect(resolveFirstEnemyAbilityCooldown("longbowman", 1)).toBe(2_200);
    });

    it("odtwarza sekwencję startów dla tego samego root seeda i kolejności spawnów", () => {
        const roles = ["longbowman", "priest", "exorcist", "priest", "longbowman"] as const;
        const generate = (rootSeed: number): Array<readonly [number, number]> => {
            const random = new SeededRandom(createRunSeed(rootSeed, "development").streams.abilities);
            const scheduler = new EnemyAbilityScheduler();
            let pending = roles.map((role, index) => ({
                enemyId: index + 1,
                role,
                plannedAtMs: resolveFirstEnemyAbilityCooldown(role, random.next()),
            }));
            const starts: Array<readonly [number, number]> = [];
            for (let activeTimeMs = 0; activeTimeMs <= 8_000 && pending.length > 0; activeTimeMs += 100) {
                const selected = scheduler.selectStarts(pending, activeTimeMs);
                for (const enemyId of selected) {
                    starts.push([activeTimeMs, enemyId]);
                }
                pending = pending.filter((candidate) => !selected.has(candidate.enemyId));
            }
            return starts;
        };

        expect(generate(42)).toEqual(generate(42));
        expect(generate(42)).not.toEqual(generate(43));
        expect(generate(42)).toHaveLength(roles.length);
    });

    it("rozstrzyga remis przez rolę i ID oraz rozsuwa kolejne starty tej samej roli", () => {
        const scheduler = new EnemyAbilityScheduler();
        const tied = [
            { enemyId: 8, role: "priest" as const, plannedAtMs: 1_000 },
            { enemyId: 5, role: "priest" as const, plannedAtMs: 1_000 },
            { enemyId: 7, role: "longbowman" as const, plannedAtMs: 1_000 },
        ];

        expect([...scheduler.selectStarts(tied, 1_000)]).toEqual([7, 5]);
        expect([...scheduler.selectStarts(tied.slice(0, 1), 2_199)]).toEqual([]);
        expect([...scheduler.selectStarts(tied.slice(0, 1), 2_200)]).toEqual([8]);
    });

    it("nie zużywa odstępu bez postępu aktywnego czasu i nie tworzy burstu po dużym skoku", () => {
        const scheduler = new EnemyAbilityScheduler();
        const first = [{ enemyId: 1, role: "exorcist" as const, plannedAtMs: 2_800 }];
        const backlog = [
            { enemyId: 2, role: "exorcist" as const, plannedAtMs: 2_900 },
            { enemyId: 3, role: "exorcist" as const, plannedAtMs: 3_000 },
        ];

        expect([...scheduler.selectStarts(first, 2_800)]).toEqual([1]);
        expect([...scheduler.selectStarts(backlog, 2_800)]).toEqual([]);
        expect([...scheduler.selectStarts(backlog, 20_000)]).toEqual([2]);
        expect([...scheduler.selectStarts(backlog.slice(1), 20_000)]).toEqual([]);
        expect([...scheduler.selectStarts(backlog.slice(1), 21_800)]).toEqual([3]);
    });
});

describe("nakładające się buffy wsparcia", () => {
    it("zachowuje parametry Priesta i silniejszą aurę Gabriela bez wzajemnego osłabienia", () => {
        const priest = enemyAbilityDefinitions.priestSupport.effect;
        expect(resolveEnemySupportMultipliers([{
            remainingMs: priest.durationMs,
            speedMultiplier: priest.speedMultiplier,
            attackCooldownMultiplier: priest.attackCooldownMultiplier,
        }])).toEqual({ speedMultiplier: 1.1, attackCooldownMultiplier: 0.88 });
        expect(resolveEnemySupportMultipliers([{
            remainingMs: 5_000,
            speedMultiplier: 1.18,
            attackCooldownMultiplier: 0.78,
        }])).toEqual({ speedMultiplier: 1.18, attackCooldownMultiplier: 0.78 });
        expect(resolveEnemySupportMultipliers([
            {
                remainingMs: priest.durationMs,
                speedMultiplier: priest.speedMultiplier,
                attackCooldownMultiplier: priest.attackCooldownMultiplier,
            },
            { remainingMs: 5_000, speedMultiplier: 1.18, attackCooldownMultiplier: 0.78 },
        ])).toEqual({ speedMultiplier: 1.18, attackCooldownMultiplier: 0.78 });
    });
});

describe("resolvery efektów", () => {
    it("stosuje fazowe limity każdego rodzaju strefy dla desktopu i mobile", () => {
        expect(getAbilityZoneLimit(359_999, "desktop")).toBeUndefined();
        expect(getAbilityZoneLimit(360_000, "desktop")).toBe(2);
        expect(getAbilityZoneLimit(539_999, "desktop")).toBe(2);
        expect(getAbilityZoneLimit(540_000, "desktop")).toBe(3);
        expect(getAbilityZoneLimit(360_000, "mobile")).toBe(1);
        expect(getAbilityZoneLimit(539_999, "mobile")).toBe(1);
        expect(getAbilityZoneLimit(540_000, "mobile")).toBe(2);
    });

    it("na wejściu w The Inquisition usuwa deterministycznie najstarszy nadmiar z wcześniejszej fazy", () => {
        type Zone = { readonly id: number; readonly kind: "consecration" | "exorcism";
            readonly startsAtMs: number; readonly endsAtMs: number };
        const pool = new CategorizedTimedEffectPool<Zone>(6);
        pool.acquire({ id: 1, kind: "consecration", startsAtMs: 357_000, endsAtMs: 361_000 }, 357_000, 6);
        pool.acquire({ id: 2, kind: "consecration", startsAtMs: 358_000, endsAtMs: 361_000 }, 358_000, 6);
        pool.acquire({ id: 3, kind: "consecration", startsAtMs: 359_000, endsAtMs: 361_000 }, 359_000, 6);
        pool.acquire({ id: 4, kind: "exorcism", startsAtMs: 358_000, endsAtMs: 361_000 }, 359_000, 6);

        pool.enforceCategoryLimit("consecration", 360_000, getAbilityZoneLimit(360_000, "desktop")!);
        pool.enforceCategoryLimit("exorcism", 360_000, getAbilityZoneLimit(360_000, "desktop")!);

        expect(pool.active(360_000).map((zone) => zone.id)).toEqual([2, 3, 4]);
    });

    it("zastępuje deterministycznie najstarszą strefę tylko tego samego rodzaju", () => {
        type Zone = { readonly id: number; readonly kind: "consecration" | "exorcism";
            readonly startsAtMs: number; readonly endsAtMs: number };
        const pool = new CategorizedTimedEffectPool<Zone>(6);
        expect(pool.acquire({ id: 1, kind: "consecration", startsAtMs: 100, endsAtMs: 1_000 }, 100, 2))
            .toBe("acquired");
        expect(pool.acquire({ id: 2, kind: "consecration", startsAtMs: 200, endsAtMs: 1_000 }, 200, 2))
            .toBe("acquired");
        expect(pool.acquire({ id: 3, kind: "exorcism", startsAtMs: 100, endsAtMs: 1_000 }, 200, 2))
            .toBe("acquired");
        expect(pool.acquire({ id: 4, kind: "consecration", startsAtMs: 300, endsAtMs: 1_000 }, 300, 2))
            .toBe("replaced");

        expect(pool.active(300).map((zone) => zone.id)).toEqual([4, 2, 3]);
        expect(pool.active(300).filter((zone) => zone.kind === "consecration")).toHaveLength(2);
        expect(pool.active(300).filter((zone) => zone.kind === "exorcism")).toHaveLength(1);
    });

    it("rozstrzyga równy czas startu kolejnością slotów i odzyskuje wygasłe miejsce", () => {
        type Effect = { readonly id: number; readonly kind: "zone"; readonly startsAtMs: number; readonly endsAtMs: number };
        const pool = new CategorizedTimedEffectPool<Effect>(2);
        pool.acquire({ id: 1, kind: "zone", startsAtMs: 0, endsAtMs: 100 }, 0, 2);
        pool.acquire({ id: 2, kind: "zone", startsAtMs: 0, endsAtMs: 200 }, 0, 2);
        expect(pool.acquire({ id: 3, kind: "zone", startsAtMs: 50, endsAtMs: 300 }, 50, 2)).toBe("replaced");
        expect(pool.active(50).map((effect) => effect.id)).toEqual([3, 2]);
        expect(pool.acquire({ id: 4, kind: "zone", startsAtMs: 200, endsAtMs: 400 }, 200, 2)).toBe("acquired");
        expect(pool.active(200).map((effect) => effect.id)).toEqual([3, 4]);
    });

    it("stosuje tylko najsilniejsze aktywne spowolnienie i ogranicza je do 30%", () => {
        expect(resolveStrongestSlowMultiplier([
            { speedMultiplier: 0.75, endsAtMs: 2_000 },
            { speedMultiplier: 0.7, endsAtMs: 3_000 },
            { speedMultiplier: 0.4, endsAtMs: 4_000 },
        ], 1_000)).toBe(0.7);
        expect(resolveStrongestSlowMultiplier([{ speedMultiplier: 0.75, endsAtMs: 2_000 }], 2_000)).toBe(1);
    });

    it("ostrzał zawsze rani Wrota, a Lewiatana tylko w promieniu eksplozji", () => {
        expect(resolveSiegeImpact({ x: 0, y: 0 }, { x: 180, y: 0 })).toEqual({ gateDamage: 78, leviathanDamage: 60 });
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
