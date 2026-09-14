import { describe, expect, it } from "vitest";

import {
    getInfernalArtilleryProfile,
    InfernalArtilleryRuntime,
    selectInfernalArtilleryTargets,
    type InfernalArtilleryTarget,
} from "./InfernalArtillery";
import { isEliteEnemyRole } from "./EnemyDefinitions";

const gate = { x: 0, y: 0 };
const target = (
    id: number,
    x: number,
    options: Partial<Pick<InfernalArtilleryTarget, "hp" | "isGateAttacker" | "isElite">> = {},
): InfernalArtilleryTarget => ({
    id,
    x,
    y: 0,
    hp: options.hp ?? 100,
    isGateAttacker: options.isGateAttacker ?? false,
    isElite: options.isElite ?? false,
});

describe("Infernal Artillery", () => {
    it.each([
        { rank: 1 as const, cooldownMs: 4_500, range: 420, direct: 55, splash: 30, radius: 70 },
        { rank: 2 as const, cooldownMs: 4_000, range: 440, direct: 70, splash: 40, radius: 80 },
        { rank: 3 as const, cooldownMs: 3_500, range: 460, direct: 90, splash: 50, radius: 90 },
    ])("odczytuje kanoniczny profil rangi $rank", ({ rank, cooldownMs, range, direct, splash, radius }) => {
        expect(getInfernalArtilleryProfile(rank, false)).toEqual({
            cooldownMs,
            range,
            directRawDamage: direct,
            splashRawDamage: splash,
            splashRadius: radius,
            projectileCount: 1,
            secondaryDamageMultiplier: 1,
        });
    });

    it("wybiera gate attackera, potem elitę, a następnie najbliższy cel", () => {
        const nearest = target(1, 100);
        const elite = target(2, 200, { isElite: true });
        const gateAttacker = target(3, 300, { isGateAttacker: true });

        expect(selectInfernalArtilleryTargets(gate, 420, [nearest, elite, gateAttacker], 2).map(({ id }) => id))
            .toEqual([3, 2]);
        expect(selectInfernalArtilleryTargets(gate, 420, [nearest, elite], 1).map(({ id }) => id))
            .toEqual([2]);
        expect(selectInfernalArtilleryTargets(gate, 420, [nearest], 1).map(({ id }) => id))
            .toEqual([1]);
    });

    it("nadaje Templarowi priorytet elity przed bliższym regularnym celem", () => {
        const regular = target(1, 80);
        const templar = target(2, 180, { isElite: isEliteEnemyRole("templar") });

        expect(selectInfernalArtilleryTargets(gate, 420, [regular, templar], 1).map(({ id }) => id))
            .toEqual([2]);
    });

    it("respektuje zasięg i cooldown wyłącznie w aktywnym czasie", () => {
        const runtime = new InfernalArtilleryRuntime(2, 1_000);
        expect(runtime.advance(0, true, 1, false, gate, [target(1, 421)]).fired).toBe(0);
        expect(runtime.advance(0, true, 1, false, gate, [target(1, 420)]).fired).toBe(1);
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 4500, durationMs: 4500, activation: 1 });
        expect(runtime.advance(10_000, false, 1, false, gate, [target(1, 420)]).projectiles[0]?.x).toBe(0);
        runtime.advance(420, true, 1, false, gate, [target(1, 420)]);
        expect(runtime.advance(4_079, true, 1, false, gate, [target(1, 420)]).fired).toBe(0);
        expect(runtime.advance(1, true, 1, false, gate, [target(1, 420)]).fired).toBe(1);
        expect(runtime.getCooldownSnapshot().activation).toBe(2);
    });

    it("zadaje direct i pojedynczy splash bez ponownego trafienia celu głównego", () => {
        const runtime = new InfernalArtilleryRuntime(2, 1_000);
        runtime.advance(0, true, 2, false, gate, [target(1, 100), target(2, 160), target(2, 160)]);
        const result = runtime.advance(100, true, 2, false, gate, [target(1, 100), target(2, 160), target(2, 160)]);

        expect(result.impacts[0]?.hits).toEqual([
            expect.objectContaining({ targetId: 1, damage: 70, sourceId: "gate_artillery" }),
            expect.objectContaining({ targetId: 2, damage: 40, sourceId: "gate_artillery" }),
        ]);
    });

    it("leci do ostatniego punktu utraconego celu i nadal rozlicza splash", () => {
        const runtime = new InfernalArtilleryRuntime(2, 100);
        runtime.advance(0, true, 1, false, gate, [target(1, 100)]);
        expect(runtime.advance(500, true, 1, false, gate, [target(1, 120)]).projectiles[0])
            .toEqual(expect.objectContaining({ x: 50, targetX: 120 }));
        const impact = runtime.advance(700, true, 1, false, gate, [target(2, 130)]).impacts[0];

        expect(impact).toEqual(expect.objectContaining({ x: 120, y: 0 }));
        expect(impact?.hits).toEqual([
            expect.objectContaining({ targetId: 2, damage: 30 }),
        ]);
    });

    it("Ascended wybiera drugi cel i skaluje oba rodzaje obrażeń do 70%", () => {
        const runtime = new InfernalArtilleryRuntime(2, 1_000);
        const gabriel = target(0, 100, { isElite: true });
        const other = target(2, 110);
        const fired = runtime.advance(0, true, 3, true, gate, [gabriel, other]);

        expect(fired.projectiles.map(({ targetId, damageMultiplier }) => ({ targetId, damageMultiplier })))
            .toEqual([{ targetId: 0, damageMultiplier: 1 }, { targetId: 2, damageMultiplier: 0.7 }]);
        const impact = runtime.advance(110, true, 3, true, gate, [gabriel, other]);
        expect(impact.impacts.flatMap(({ hits }) => hits)).toEqual(expect.arrayContaining([
            expect.objectContaining({ targetId: 0, damage: 90 }),
            expect.objectContaining({ targetId: 2, damage: 50 }),
            expect.objectContaining({ targetId: 2, damage: 63 }),
            expect.objectContaining({ targetId: 0, damage: 35 }),
        ]));
    });

    it("może wystrzelić dwa pociski w Gabriela tylko bez alternatywnego celu", () => {
        const runtime = new InfernalArtilleryRuntime(2);
        expect(runtime.advance(0, true, 1, true, gate, [target(0, 100)]).projectiles.map(({ targetId }) => targetId))
            .toEqual([0, 0]);
    });

    it("nie przekracza pojemności puli i ponownie używa zwolnionego slotu", () => {
        const runtime = new InfernalArtilleryRuntime(1, 1_000);
        expect(runtime.advance(0, true, 1, true, gate, [target(1, 100), target(2, 110)]).fired).toBe(1);
        runtime.advance(100, true, 1, true, gate, [target(1, 100), target(2, 110)]);
        expect(runtime.advance(4_400, true, 1, true, gate, [target(1, 100), target(2, 110)]).fired).toBe(1);
    });
});
