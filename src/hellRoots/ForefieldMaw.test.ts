import { describe, expect, it } from "vitest";
import { MawBeneathGateRuntime, getMawBeneathGateProfile, getMawTarSpeedMultiplier } from "../combat/MawBeneathGate";
import { redirectAbyssalPull } from "../progression/AbyssalMaw";
const gate = { x: 0, y: 0, width: 246, height: 228 };
const organ = { x: 500, y: 0 };
const enemy = (id: number, x: number, targetClass: "regular" | "elite" | "boss" = "regular") => ({ id, x, y: 0, hp: 500, targetClass });
describe("Gardziel Przedpola", () => {
    it.each([1, 2, 3] as const)("ranga %i zasysa i pożera 2/3/4 zwykłych wrogów w większym obszarze, bez zmiany Wrót", rank => {
        const maw = new MawBeneathGateRuntime();
        const radius = 100 + rank * 10;
        const targets = Array.from({ length: 6 }, (_, i) => enemy(i + 1, 500 + radius - i));
        targets.push(enemy(10, 500, "elite"), enemy(11, 500, "boss"), enemy(12, 500 + radius + 1));
        maw.advance(0, true, rank, false, gate, targets, organ);
        expect(maw.getOrganPullTelegraph(0)?.radius).toBe(radius);
        const suction = maw.getOrganSuction(100, targets);
        expect(suction).toHaveLength(rank + 1);
        expect(suction.every(target => target.id <= 6 && target.distance === 15)).toBe(true);
        expect(maw.getOrganSuction(10000, targets)[0]?.distance).toBe(97.5);
        expect(maw.getOrganSuction(0, targets)).toEqual([]);
        const close = maw.advance(650, true, 3, false, gate, targets, organ);
        expect(close.organ.closure?.devouredTargetIds).toEqual(suction.map(target => target.id));
        expect(maw.getOrganSuction(100, targets)).toEqual([]);
        expect(getMawBeneathGateProfile(rank, false).maxRegularDevours).toBe(rank === 3 ? 2 : 1);
        expect(getMawBeneathGateProfile(rank, false).biteRadius).toBe(90);
    });
    it("synergia ciągnie do rzeczywistego telegraphu organu tylko przed jego zamknięciem", () => {
        const maw = new MawBeneathGateRuntime();
        const start = maw.advance(0, true, 1, false, gate, [enemy(1, 500)], organ).organ;
        const hit = { targetId: 2, targetClass: "regular" as const, damage: 10, strikeCount: 1, pull: { x: 0, y: 34 } };
        const world = { left: -1000, right: 1000, top: -1000, bottom: 1000 };
        expect(redirectAbyssalPull(hit, { x: 550, y: 0 }, maw.getPullTelegraphs(0), gate, world, 12)).toEqual({ x: -34, y: 0 });
        expect(redirectAbyssalPull(hit, { x: 550, y: 0 }, maw.getPullTelegraphs(start.telegraph!.remainingMs), gate, world, 12)).toBeUndefined();
    });
    it("Wrota i Gardziel gryzą niezależnie, samo połączenie nie atakuje", () => {
        const maw = new MawBeneathGateRuntime();
        expect(maw.advance(0, true, 1, false, gate, [], organ).telegraph).toBeUndefined();
        expect(maw.getCooldownSnapshot().activation).toBe(0);
        const result = maw.advance(0, true, 1, false, gate, [enemy(1, 500), enemy(2, 140)], organ);
        expect(result.telegraph).toMatchObject({ emitterId: "gate", x: 140 });
        expect(result.organ.telegraph).toMatchObject({ emitterId: "organ", x: 500 });
        expect(maw.getCooldownSnapshot().durationMs).toBe(18000);
        expect(maw.getOrganCooldownSnapshot().durationMs).toBe(27000);
    });
    it("zamraża telegraph na organie mimo odłączenia i późniejszego zagrożenia Wrót", () => {
        const maw = new MawBeneathGateRuntime();
        const start = maw.advance(0, true, 1, true, gate, [enemy(1, 500)], organ).organ;
        expect(start.telegraph).toMatchObject({ emitterId: "organ", x: 500 });
        expect(maw.getOrganCooldownSnapshot().activation).toBe(1);
        const paused = maw.advance(9999, false, 1, true, gate, [], undefined).organ;
        expect(paused.telegraph).toEqual(start.telegraph);
        const close = maw.advance(start.telegraph!.durationMs, true, 1, true, gate, [enemy(1, 500), enemy(2, 140)]).organ;
        expect(close.closure).toMatchObject({ emitterId: "organ", devouredTargetIds: [1] });
        expect(close.telegraph).toBeUndefined(); expect(close.tar?.x).toBe(500);
        expect(maw.getOrganCooldownSnapshot().activation).toBe(1);
        expect(getMawTarSpeedMultiplier(close.tar, enemy(3, 500, "boss"))).toBe(1);
        maw.reset(); expect(maw.getPullTelegraph(0)).toBeUndefined(); expect(maw.getCooldownSnapshot().activation).toBe(0);
        expect(maw.getOrganPullTelegraph(0)).toBeUndefined();
        expect(maw.getOrganTar()).toBeUndefined();
        expect(maw.getOrganCooldownSnapshot().activation).toBe(0);
    });
    it("pudło zużywa cykl, elite/boss korzystają z bazowych obrażeń i bez egzekucji", () => {
        for (const targetClass of ["elite", "boss"] as const) {
            const maw = new MawBeneathGateRuntime(); const target = enemy(1, 500, targetClass);
            const start = maw.advance(0, true, 2, false, gate, [target], organ).organ;
            const close = maw.advance(start.telegraph!.durationMs, true, 2, false, gate, [target]).organ;
            const profile = getMawBeneathGateProfile(2, false);
            expect(close.closure?.devouredTargetIds).toEqual([]);
            expect(close.closure?.hits[0]?.damage).toBe(targetClass === "boss" ? profile.gabrielRawDamage : profile.eliteRawDamage);
        }
        const maw = new MawBeneathGateRuntime();
        const start = maw.advance(0, true, 1, false, gate, [enemy(1, 500)], organ).organ;
        expect(maw.advance(start.telegraph!.durationMs, true, 1, false, gate, []).organ.closure?.devouredTargetIds).toEqual([]);
        expect(maw.getOrganCooldownSnapshot().remainingMs).toBeGreaterThan(0);
    });
    it("stały napór na Wrota nie blokuje kolejnego cyklu Gardzieli; odłączenie nie gromadzi ataków", () => {
        const maw = new MawBeneathGateRuntime();
        const targets = [enemy(1, 140), enemy(2, 500)];
        maw.advance(0, true, 1, false, gate, targets, organ);
        const close = maw.advance(650, true, 1, false, gate, targets, organ);
        expect(close.closure?.devouredTargetIds).toEqual([1]);
        expect(close.organ.closure?.devouredTargetIds).toEqual([2]);
        expect(close.organ.telegraph).toBeUndefined();
        const paused = maw.getOrganCooldownSnapshot();
        maw.advance(99999, false, 1, false, gate, targets, organ);
        expect(maw.getOrganCooldownSnapshot()).toEqual(paused);
        expect(maw.advance(17350, true, 1, false, gate, targets, organ).telegraph).toBeDefined();
        expect(maw.getOrganCooldownSnapshot().activation).toBe(1);
        maw.advance(650, true, 1, false, gate, targets, organ);
        expect(maw.advance(8350, true, 1, false, gate, targets, organ).organ.telegraph).toBeDefined();
        expect(maw.getOrganCooldownSnapshot().activation).toBe(2);
        maw.advance(650, true, 1, false, gate, targets);
        maw.advance(99999, true, 1, false, gate, targets);
        expect(maw.getOrganCooldownSnapshot().remainingMs).toBe(0);
        expect(maw.getOrganCooldownSnapshot().activation).toBe(2);
        maw.advance(0, true, 1, false, gate, targets, organ);
        expect(maw.getOrganCooldownSnapshot().activation).toBe(3);
    });
});
