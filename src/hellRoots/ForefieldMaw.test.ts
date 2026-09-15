import { describe, expect, it } from "vitest";
import { MawBeneathGateRuntime, getMawBeneathGateProfile, getMawTarSpeedMultiplier } from "../combat/MawBeneathGate";
import { redirectAbyssalPull } from "../progression/AbyssalMaw";
const gate = { x: 0, y: 0, width: 246, height: 228 };
const organ = { x: 500, y: 0 };
const enemy = (id: number, x: number, targetClass: "regular" | "elite" | "boss" = "regular") => ({ id, x, y: 0, hp: 500, targetClass });
describe("Gardziel Przedpola", () => {
    it("synergia ciągnie do rzeczywistego telegraphu organu tylko przed jego zamknięciem", () => {
        const maw = new MawBeneathGateRuntime();
        const start = maw.advance(0, true, 1, false, gate, [enemy(1, 500)], organ);
        const hit = { targetId: 2, targetClass: "regular" as const, damage: 10, strikeCount: 1, pull: { x: 0, y: 34 } };
        const world = { left: -1000, right: 1000, top: -1000, bottom: 1000 };
        expect(redirectAbyssalPull(hit, { x: 550, y: 0 }, maw.getPullTelegraph(0), gate, world, 12)).toEqual({ x: -34, y: 0 });
        expect(redirectAbyssalPull(hit, { x: 550, y: 0 }, maw.getPullTelegraph(start.telegraph!.remainingMs), gate, world, 12)).toBeUndefined();
    });
    it("Wrota mają pierwszeństwo jednoczesnego celu, samo połączenie nie atakuje", () => {
        const maw = new MawBeneathGateRuntime();
        expect(maw.advance(0, true, 1, false, gate, [], organ).telegraph).toBeUndefined();
        expect(maw.getCooldownSnapshot().activation).toBe(0);
        const result = maw.advance(0, true, 1, false, gate, [enemy(1, 500), enemy(2, 140)], organ);
        expect(result.telegraph).toMatchObject({ emitterId: "gate", x: 140 });
    });
    it("zamraża telegraph na organie mimo odłączenia i późniejszego zagrożenia Wrót", () => {
        const maw = new MawBeneathGateRuntime();
        const start = maw.advance(0, true, 1, true, gate, [enemy(1, 500)], organ);
        expect(start.telegraph).toMatchObject({ emitterId: "organ", x: 500 });
        expect(maw.getCooldownSnapshot().activation).toBe(1);
        const paused = maw.advance(9999, false, 1, true, gate, [], undefined);
        expect(paused.telegraph).toEqual(start.telegraph);
        const close = maw.advance(start.telegraph!.durationMs, true, 1, true, gate, [enemy(1, 500), enemy(2, 140)]);
        expect(close.closure).toMatchObject({ emitterId: "organ", devouredTargetIds: [1] });
        expect(close.telegraph).toBeUndefined(); expect(close.tar?.x).toBe(500);
        expect(maw.getCooldownSnapshot().activation).toBe(1);
        expect(getMawTarSpeedMultiplier(close.tar, enemy(3, 500, "boss"))).toBe(1);
        maw.reset(); expect(maw.getPullTelegraph(0)).toBeUndefined(); expect(maw.getCooldownSnapshot().activation).toBe(0);
    });
    it("pudło zużywa cykl, elite/boss korzystają z bazowych obrażeń i bez egzekucji", () => {
        for (const targetClass of ["elite", "boss"] as const) {
            const maw = new MawBeneathGateRuntime(); const target = enemy(1, 500, targetClass);
            const start = maw.advance(0, true, 2, false, gate, [target], organ);
            const close = maw.advance(start.telegraph!.durationMs, true, 2, false, gate, [target]);
            const profile = getMawBeneathGateProfile(2, false);
            expect(close.closure?.devouredTargetIds).toEqual([]);
            expect(close.closure?.hits[0]?.damage).toBe(targetClass === "boss" ? profile.gabrielRawDamage : profile.eliteRawDamage);
        }
        const maw = new MawBeneathGateRuntime();
        const start = maw.advance(0, true, 1, false, gate, [enemy(1, 500)], organ);
        expect(maw.advance(start.telegraph!.durationMs, true, 1, false, gate, []).closure?.devouredTargetIds).toEqual([]);
        expect(maw.getCooldownSnapshot().remainingMs).toBeGreaterThan(0);
    });
});
