import { describe, expect, it } from "vitest";

import {
    ChainsOfDamnationRuntime,
    getChainsOfDamnationProfile,
    refreshChainsSlow,
    resolveChainsPullDestination,
    selectChainsOfDamnationTargets,
    type ChainsOfDamnationTarget,
} from "./ChainsOfDamnation";

const gate = { x: 500, y: 500, width: 300, height: 300 };
const world = { left: 0, right: 1_000, top: 0, bottom: 1_000 };
const target = (
    id: number,
    x: number,
    options: Partial<Pick<ChainsOfDamnationTarget, "y" | "hp" | "isGateAttacker" | "isElite" | "isBoss">> = {},
): ChainsOfDamnationTarget => ({
    id,
    x,
    y: options.y ?? 500,
    hp: options.hp ?? 100,
    collisionRadius: 12,
    isGateAttacker: options.isGateAttacker ?? false,
    isElite: options.isElite ?? false,
    isBoss: options.isBoss ?? false,
});

describe("Chains of Damnation", () => {
    it.each([
        { rank: 1 as const, cooldownMs: 7_500, radius: 260, maxTargets: 1, damage: 16, regular: 90, elite: 20 },
        { rank: 2 as const, cooldownMs: 6_500, radius: 280, maxTargets: 2, damage: 22, regular: 110, elite: 30 },
        { rank: 3 as const, cooldownMs: 5_500, radius: 300, maxTargets: 3, damage: 30, regular: 130, elite: 40 },
    ])("odczytuje kanoniczny profil rangi $rank", ({ rank, cooldownMs, radius, maxTargets, damage, regular, elite }) => {
        expect(getChainsOfDamnationProfile(rank, false)).toEqual({
            cooldownMs,
            radius,
            maxTargets,
            rawDamage: damage,
            regularPullPx: regular,
            elitePullPx: elite,
            regularSpeedMultiplier: 1,
            eliteSpeedMultiplier: 1,
            slowDurationMs: 0,
        });
    });

    it("wybiera gate attackerów przed bliższymi celami i rozstrzyga remisy przez id", () => {
        const nearest = target(3, 600);
        const attackerSecond = target(2, 720, { isGateAttacker: true });
        const attackerFirst = target(1, 720, { isGateAttacker: true });

        expect(selectChainsOfDamnationTargets(gate, 300, [nearest, attackerSecond, attackerFirst], 3)
            .map(({ id }) => id)).toEqual([1, 2, 3]);
    });

    it("respektuje zasięg, limit celów, cooldown i pauzę", () => {
        const runtime = new ChainsOfDamnationRuntime();
        const targets = [target(1, 760), target(2, 780), target(3, 781)];

        expect(runtime.advance(0, true, 2, false, gate, world, targets).map(({ targetId }) => targetId))
            .toEqual([1, 2]);
        expect(runtime.advance(10_000, false, 2, false, gate, world, targets)).toEqual([]);
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 6500, durationMs: 6500, activation: 1 });
        expect(runtime.advance(6_499, true, 2, false, gate, world, targets)).toEqual([]);
        expect(runtime.advance(1, true, 2, false, gate, world, targets)).toHaveLength(2);
        expect(runtime.getCooldownSnapshot().activation).toBe(2);
    });

    it("stosuje pełny pull regularnego i osłabiony pull elity", () => {
        const runtime = new ChainsOfDamnationRuntime();
        const effects = runtime.advance(0, true, 2, false, gate, world, [
            target(1, 780),
            target(2, 780, { isElite: true }),
        ]);

        expect(effects.map(({ pullDistance }) => pullDistance)).toEqual([110, 30]);
        runtime.recordPull();
        runtime.recordPull();
        expect(runtime.getEnemiesPulled()).toBe(2);
        expect(effects.every(({ hit }) => hit.sourceId === "gate_chains" && hit.damage === 22)).toBe(true);
    });

    it("nie umieszcza celu w bryle Wrót ani poza światem", () => {
        expect(resolveChainsPullDestination({ x: 670, y: 500 }, 130, 20, gate, world)).toEqual({ x: 670, y: 500 });
        expect(resolveChainsPullDestination({ x: 10, y: 500 }, 130, 20, gate, world).x).toBeGreaterThanOrEqual(20);
        expect(resolveChainsPullDestination({ x: 500, y: 500 }, 130, 20, gate, world)).toEqual({ x: 330, y: 500 });
    });

    it("Ascended odświeża jeden profil slow, a Gabriel pozostaje odporny na kontrolę", () => {
        const runtime = new ChainsOfDamnationRuntime();
        const effects = runtime.advance(0, true, 3, true, gate, world, [
            target(1, 790),
            target(2, 795, { isElite: true }),
            target(0, 800, { isBoss: true }),
        ]);

        expect(effects[0]).toMatchObject({ speedMultiplier: 0.75, slowDurationMs: 1_500 });
        expect(effects[1]).toMatchObject({ speedMultiplier: 0.9, slowDurationMs: 1_500 });
        expect(effects[2]).toMatchObject({ pullDistance: 0, speedMultiplier: 1, slowDurationMs: 0 });
        expect(effects[2]?.hit).toMatchObject({ targetId: 0, damage: 30 });
    });

    it("odświeża slow bez mnożenia kolejnych aplikacji", () => {
        const first = refreshChainsSlow({ speedMultiplier: 1, remainingMs: 0 }, 0.75, 1_500);
        const refreshed = refreshChainsSlow(first, 0.75, 1_500);

        expect(first).toEqual({ speedMultiplier: 0.75, remainingMs: 1_500 });
        expect(refreshed).toEqual(first);
    });

    it("reset usuwa cooldown i licznik kontroli", () => {
        const runtime = new ChainsOfDamnationRuntime();
        runtime.advance(0, true, 1, false, gate, world, [target(1, 700)]);
        runtime.reset();

        expect(runtime.getEnemiesPulled()).toBe(0);
        expect(runtime.advance(0, true, 1, false, gate, world, [target(1, 700)])).toHaveLength(1);
    });
});
