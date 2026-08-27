import { describe, expect, it } from "vitest";

import {
    InfernalPulseRuntime,
    getInfernalPulseProfile,
    resolveInfernalPulseDestination,
    type InfernalPulseTarget,
} from "./InfernalPulse";

const gate = { x: 500, y: 500, width: 300, height: 300 };
const world = { left: 0, right: 1_000, top: 0, bottom: 1_000 };
const target = (
    id: number,
    x: number,
    options: Partial<Pick<InfernalPulseTarget, "y" | "hp" | "collisionRadius" | "isElite" | "isBoss">> = {},
): InfernalPulseTarget => ({
    id,
    x,
    y: options.y ?? 500,
    hp: options.hp ?? 100,
    collisionRadius: options.collisionRadius ?? 12,
    isElite: options.isElite ?? false,
    isBoss: options.isBoss ?? false,
});

describe("Infernal Pulse", () => {
    it.each([
        { rank: 1 as const, cooldownMs: 14_000, radius: 70, damage: 20, regular: 85, elite: 20 },
        { rank: 2 as const, cooldownMs: 12_000, radius: 100, damage: 35, regular: 105, elite: 30 },
        { rank: 3 as const, cooldownMs: 10_000, radius: 130, damage: 50, regular: 125, elite: 40 },
    ])("odczytuje kanoniczny profil rangi $rank", ({ rank, cooldownMs, radius, damage, regular, elite }) => {
        expect(getInfernalPulseProfile(rank, false)).toEqual({
            cooldownMs,
            radius,
            rawDamage: damage,
            regularKnockbackPx: regular,
            eliteKnockbackPx: elite,
        });
    });

    it("stosuje komplet riderów Ascended", () => {
        expect(getInfernalPulseProfile(3, true)).toEqual({
            cooldownMs: 8_000,
            radius: 150,
            rawDamage: 65,
            regularKnockbackPx: 125,
            eliteKnockbackPx: 40,
        });
    });

    it("trafia żywe cele przy boku i narożniku obrysu oraz respektuje cooldown i pauzę", () => {
        const runtime = new InfernalPulseRuntime();
        const targets = [
            target(2, 720),
            target(1, 600),
            target(3, 699, { y: 699 }),
            target(4, 620, { hp: 0 }),
            target(5, 200),
        ];

        expect(runtime.advance(0, true, 1, false, gate, world, targets)?.effects.map(({ targetId }) => targetId))
            .toEqual([1, 2, 3]);
        expect(runtime.advance(20_000, false, 1, false, gate, world, targets)).toBeUndefined();
        expect(runtime.advance(13_999, true, 1, false, gate, world, targets)).toBeUndefined();
        expect(runtime.advance(1, true, 1, false, gate, world, targets)?.effects).toHaveLength(3);
    });

    it("odpycha regularnego pełnym dystansem, a elitę osłabionym", () => {
        const burst = new InfernalPulseRuntime().advance(0, true, 2, false, gate, world, [
            target(1, 680),
            target(2, 680, { y: 510, isElite: true }),
        ]);

        expect(burst?.effects[0]?.knockbackDistance).toBeCloseTo(105);
        expect(burst?.effects[1]?.knockbackDistance).toBeCloseTo(30);
        expect(burst?.effects.every(({ hit }) => hit.sourceId === "gate_pulse" && hit.damage === 35)).toBe(true);
    });

    it("rozstrzyga cel dokładnie w środku deterministycznie i usuwa go z bryły Wrót", () => {
        expect(resolveInfernalPulseDestination(gate, gate, 4, 85, 12, gate, world)).toEqual({ x: 662, y: 500 });
        expect(resolveInfernalPulseDestination(gate, gate, 5, 85, 12, gate, world)).toEqual({ x: 500, y: 662 });
    });

    it("nie umieszcza celu w bryle Wrót ani poza granicami świata", () => {
        expect(resolveInfernalPulseDestination(gate, { x: 650, y: 500 }, 1, 20, 12, gate, world).x)
            .toBeGreaterThanOrEqual(662);
        expect(resolveInfernalPulseDestination(gate, { x: 990, y: 500 }, 1, 85, 12, gate, world))
            .toEqual({ x: 988, y: 500 });
    });

    it("zadaje Gabrielowi obrażenia bez knockbacku", () => {
        const effect = new InfernalPulseRuntime().advance(0, true, 3, true, gate, world, [
            target(0, 690, { collisionRadius: 36, isBoss: true }),
        ])?.effects[0];

        expect(effect).toMatchObject({ targetId: 0, knockbackDistance: 0, from: { x: 690, y: 500 }, to: { x: 690, y: 500 } });
        expect(effect?.hit).toMatchObject({ damage: 65, sourceId: "gate_pulse", kind: "pulse" });
    });

    it("nie uruchamia efektu po zatrzymaniu runtime'u i resetuje cooldown oraz statystykę", () => {
        const runtime = new InfernalPulseRuntime();
        runtime.advance(0, true, 1, false, gate, world, [target(1, 680)]);
        runtime.recordKnockback();

        expect(runtime.advance(20_000, false, 1, false, gate, world, [target(1, 680)])).toBeUndefined();
        runtime.reset();
        expect(runtime.getEnemiesKnockedBack()).toBe(0);
        expect(runtime.advance(0, true, 1, false, gate, world, [target(1, 680)])).toBeDefined();
    });
});
