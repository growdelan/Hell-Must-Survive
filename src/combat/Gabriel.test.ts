import { describe, expect, it } from "vitest";

import {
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
    gabrielMaxHp,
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

    it("przechodzi do drugiej fazy tylko raz poniżej połowy HP i dodaje promień do cyklu", () => {
        const battle = new GabrielBattle();

        expect(battle.applyDamage(gabrielMaxHp / 2)).toMatchObject({ enteredPhaseTwo: false });
        expect(battle.snapshot.phase).toBe(1);
        expect(battle.applyDamage(1)).toMatchObject({ enteredPhaseTwo: true });
        expect(battle.snapshot.phase).toBe(2);
        expect([0, 1, 2, 3].map((index) => getGabrielAttack(index, 2))).toEqual([
            "charge", "wide-strike", "beam", "aura",
        ]);
        expect(battle.applyDamage(1).enteredPhaseTwo).toBe(false);
    });

    it("używa nowych parametrów obu faz bez skracania telegrafów", () => {
        expect(gabrielMaxHp).toBe(3_000);
        expect(gabrielAttackCooldownMs).toEqual({ 1: 2_200, 2: 1_500 });
        expect(gabrielAttackDamage).toEqual({ charge: 70, "wide-strike": 54, beam: 86, aura: 36 });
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

    it("wybiera deterministyczną czteroosobową eskortę i respektuje wolne miejsca limitu", () => {
        expect(gabrielEscortRoles).toEqual(["paladin", "longbowman", "exorcist", "paladin"]);
        expect(resolveGabrielEscort("entry", 840_000, 92, 96, Number.NEGATIVE_INFINITY)).toMatchObject({
            attempted: true,
            roles: ["paladin", "longbowman", "exorcist", "paladin"],
            lastEscortAtMs: 840_000,
        });
        expect(resolveGabrielEscort("phase-two", 850_000, 94, 96, 840_000).roles)
            .toEqual(["paladin", "longbowman"]);
        expect(resolveGabrielEscort("entry", 840_000, 96, 96, Number.NEGATIVE_INFINITY).roles).toEqual([]);
    });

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
