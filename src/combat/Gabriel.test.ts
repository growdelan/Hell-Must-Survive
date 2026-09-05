import { describe, expect, it } from "vitest";

import {
    advanceGabrielAttackTelegraph,
    advanceGabrielPhaseTwoPurge,
    GabrielBattle,
    GabrielDefeatFinalizer,
    gabrielAuraRadius,
    gabrielAuraAttackCooldownMultiplier,
    gabrielAuraBuffDurationMs,
    gabrielAuraSpeedMultiplier,
    gabrielAuraTelegraphMs,
    gabrielAttackCooldownMs,
    gabrielAttackDamage,
    gabrielAttackTelegraphMs,
    gabrielBeamHalfWidth,
    gabrielChargeHalfWidth,
    gabrielEscortIntervalMs,
    gabrielEscortRoles,
    gabrielEntryEscortEnemyRatio,
    gabrielMaxHp,
    gabrielPhaseTwoPurgeTelegraphMs,
    getGabrielLaneEnd,
    getMinimumEscapeTimeMs,
    getGabrielAttack,
    isPointInBeam,
    isPointInChargeLane,
    isPointInWideStrike,
    resolveGabrielEscort,
} from "./Gabriel";

describe("Sir Gabriel", () => {
    it("jest odporny na egzekucję i wymuszone przemieszczenie", () => {
        const battle = new GabrielBattle();
        const result = battle.applyDamage(100, true, { x: 999, y: -999 });

        expect(result).toMatchObject({ hp: gabrielMaxHp - 100, executed: false, displacement: { x: 0, y: 0 } });
    });

    it("przechodzi do drugiej fazy tylko raz przy 3750 HP i dodaje promień do cyklu", () => {
        const battle = new GabrielBattle();

        expect(battle.applyDamage(gabrielMaxHp / 2)).toMatchObject({ enteredPhaseTwo: true, hp: 3_750 });
        expect(battle.snapshot.phase).toBe(2);
        expect([0, 1, 2, 3].map((index) => getGabrielAttack(index, 2))).toEqual([
            "charge", "wide-strike", "beam", "aura",
        ]);
        expect(battle.applyDamage(1).enteredPhaseTwo).toBe(false);
    });

    it("skaluje HP i próg fazy bez zmiany pozostałych reguł walki", () => {
        const battle = new GabrielBattle(gabrielMaxHp * 1.45);
        expect(battle.snapshot.maxHp).toBe(10_875);
        expect(battle.applyDamage(5_437.5)).toMatchObject({ enteredPhaseTwo: true, hp: 5_437.5 });
    });

    it("używa nowych parametrów obu faz bez skracania telegrafów", () => {
        expect(gabrielMaxHp).toBe(7_500);
        expect(gabrielAttackCooldownMs).toEqual({ 1: 2_200, 2: 1_500 });
        expect(gabrielAttackDamage).toEqual({ charge: 110, "wide-strike": 82, beam: 150, aura: 48 });
        expect(gabrielAttackTelegraphMs).toEqual({
            charge: 1_200,
            "wide-strike": 1_000,
            beam: 1_500,
            aura: 1_500,
        });
        expect({
            durationMs: gabrielAuraBuffDurationMs,
            speedMultiplier: gabrielAuraSpeedMultiplier,
            attackCooldownMultiplier: gabrielAuraAttackCooldownMultiplier,
        }).toEqual({ durationMs: 5_000, speedMultiplier: 1.18, attackCooldownMultiplier: 0.78 });
    });

    it("odracza wejściową eskortę ponad 60% limitu i ponawia ją po opadnięciu populacji", () => {
        expect(gabrielEscortRoles).toEqual(["paladin", "longbowman", "exorcist", "paladin"]);
        expect(gabrielEntryEscortEnemyRatio).toBe(0.6);
        expect(resolveGabrielEscort("entry", 840_000, 58, 96, Number.NEGATIVE_INFINITY)).toMatchObject({
            attempted: false,
            roles: [],
            lastEscortAtMs: Number.NEGATIVE_INFINITY,
        });
        expect(resolveGabrielEscort("entry", 840_000, 57, 96, Number.NEGATIVE_INFINITY)).toMatchObject({
            attempted: true,
            roles: ["paladin", "longbowman", "exorcist", "paladin"],
            lastEscortAtMs: 840_000,
        });
        expect(resolveGabrielEscort("phase-two", 850_000, 94, 96, 840_000).roles)
            .toEqual(["paladin", "longbowman"]);
    });

    it("utrzymuje pełny telegraf purge fazy drugiej przez 1200 ms", () => {
        expect(gabrielPhaseTwoPurgeTelegraphMs).toBe(1_200);
        const started = advanceGabrielPhaseTwoPurge(undefined, 500);
        const halfway = advanceGabrielPhaseTwoPurge(started.remainingMs, 600);
        const almostFinished = advanceGabrielPhaseTwoPurge(halfway.remainingMs, 599);

        expect(started).toEqual({ remainingMs: 1_200, resolve: false });
        expect(halfway).toEqual({ remainingMs: 600, resolve: false });
        expect(almostFinished).toEqual({ remainingMs: 1, resolve: false });
        expect(advanceGabrielPhaseTwoPurge(almostFinished.remainingMs, 1))
            .toEqual({ remainingMs: 0, resolve: true });
    });

    it.each(Object.entries(gabrielAttackTelegraphMs))(
        "rozlicza telegraph ataku %s dokładnie raz po pełnym czasie",
        (_attack, telegraphMs) => {
            const beforeBoundary = advanceGabrielAttackTelegraph(telegraphMs, telegraphMs - 1);
            const atBoundary = advanceGabrielAttackTelegraph(beforeBoundary.remainingMs, 1);
            const afterResolution = advanceGabrielAttackTelegraph(atBoundary.remainingMs, 50);

            expect(beforeBoundary).toEqual({ remainingMs: 1, resolve: false });
            expect(atBoundary).toEqual({ remainingMs: 0, resolve: true });
            expect(afterResolution).toEqual({ remainingMs: 0, resolve: false });
        },
    );

    it("przywołuje okresową eskortę najwyżej co 35 sekund i tylko poniżej 40% limitu", () => {
        const lastEscortAtMs = 840_000;

        expect(resolveGabrielEscort("periodic", lastEscortAtMs + gabrielEscortIntervalMs - 1, 0, 60, lastEscortAtMs))
            .toMatchObject({ attempted: false, roles: [], lastEscortAtMs });
        expect(resolveGabrielEscort("periodic", lastEscortAtMs + gabrielEscortIntervalMs, 24, 60, lastEscortAtMs))
            .toMatchObject({ attempted: false, roles: [], lastEscortAtMs });
        expect(resolveGabrielEscort("periodic", lastEscortAtMs + gabrielEscortIntervalMs, 23, 60, lastEscortAtMs))
            .toMatchObject({ attempted: true, roles: gabrielEscortRoles, lastEscortAtMs: 875_000 });
    });

    it("pozwala zejść ruchem z telegrafowanych obszarów", () => {
        const origin = { x: 0, y: 0 };
        const target = { x: 400, y: 0 };

        expect(isPointInChargeLane({ x: 220, y: 0 }, origin, target)).toBe(true);
        expect(isPointInChargeLane({ x: 220, y: 100 }, origin, target)).toBe(false);
        expect(isPointInBeam({ x: 200, y: 0 }, origin, target)).toBe(true);
        expect(isPointInBeam({ x: 200, y: 70 }, origin, target)).toBe(false);
        expect(isPointInWideStrike({ x: 120, y: 0 }, origin, { x: 1, y: 0 })).toBe(true);
        expect(isPointInWideStrike({ x: -220, y: 0 }, origin, { x: 1, y: 0 })).toBe(false);
    });

    it("używa tych samych granic szerokości i pełnej długości dla telegrafu i trafienia", () => {
        const origin = { x: 20, y: 20 };
        const target = { x: 420, y: 20 };
        const end = getGabrielLaneEnd(origin, target);

        expect(end).toEqual({ x: 520, y: 20 });
        expect(isPointInChargeLane({ x: 500, y: 20 + gabrielChargeHalfWidth }, origin, target)).toBe(true);
        expect(isPointInChargeLane({ x: 500, y: 20 + gabrielChargeHalfWidth + 0.01 }, origin, target)).toBe(false);
        expect(isPointInBeam({ x: 500, y: 20 + gabrielBeamHalfWidth }, origin, target)).toBe(true);
        expect(isPointInBeam({ x: 500, y: 20 + gabrielBeamHalfWidth + 0.01 }, origin, target)).toBe(false);
        expect(isPointInBeam({ x: end.x + 0.01, y: end.y }, origin, target)).toBe(false);
    });

    it("daje dość czasu, by ruchem wyjść ze środka aury", () => {
        expect(getMinimumEscapeTimeMs(gabrielAuraRadius, 260)).toBeLessThan(gabrielAuraTelegraphMs);
    });

    it("finalizuje śmierć bossa dokładnie raz", () => {
        const finalizer = new GabrielDefeatFinalizer();
        let effects = 0;

        expect(finalizer.finalize(() => effects += 1)).toBe(true);
        expect(finalizer.finalize(() => effects += 1)).toBe(false);
        expect(effects).toBe(1);
    });
});
