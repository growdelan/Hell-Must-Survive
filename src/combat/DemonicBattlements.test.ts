import { describe, expect, it } from "vitest";

import {
    DemonicBattlementsRuntime,
    getDemonicBattlementsProfile,
    getHellwatcherPositions,
    selectDemonicBattlementsTarget,
    selectDemonicBattlementsPierceTarget,
    type DemonicBattlementsTarget,
} from "./DemonicBattlements";

const gate = { x: 500, y: 500, width: 300, height: 300 };
const target = (
    id: number,
    x: number,
    y = 500,
    options: Partial<Pick<DemonicBattlementsTarget, "hp" | "isGateAttacker" | "collisionRadius">> = {},
): DemonicBattlementsTarget => ({
    id,
    x,
    y,
    hp: options.hp ?? 100,
    isGateAttacker: options.isGateAttacker ?? false,
    collisionRadius: options.collisionRadius ?? 16,
});

describe("Demonic Battlements", () => {
    it.each([
        { rank: 1 as const, count: 1, range: 320, cooldownMs: 1_400, damage: 18, pierce: 0 },
        { rank: 2 as const, count: 1, range: 350, cooldownMs: 1_200, damage: 22, pierce: 1 },
        { rank: 3 as const, count: 2, range: 360, cooldownMs: 1_250, damage: 22, pierce: 0 },
    ])("odczytuje kanoniczny profil rangi $rank", ({ rank, count, range, cooldownMs, damage, pierce }) => {
        expect(getDemonicBattlementsProfile(rank, false)).toEqual({
            hellwatcherCount: count,
            range,
            cooldownMs,
            rawDamage: damage,
            additionalPierceTargets: pierce,
            pierceDamageMultiplier: pierce === 1 ? 0.55 : 0,
            splashRawDamage: 0,
            splashRadius: 0,
        });
    });

    it("rozstawia jednego lub dwóch niezniszczalnych strażników jako punkty Wrót", () => {
        expect(getHellwatcherPositions(gate, 1)).toEqual([{ x: 500, y: 404 }]);
        expect(getHellwatcherPositions(gate, 2)).toEqual([{ x: 428, y: 404 }, { x: 572, y: 404 }]);
    });

    it("wybiera gate attackera, potem cel najbliższy Wrotom i respektuje zasięg", () => {
        const origin = getHellwatcherPositions(gate, 1)[0]!;
        expect(selectDemonicBattlementsTarget(gate, origin, 320, [
            target(1, 520),
            target(2, 700, 500, { isGateAttacker: true }),
            target(3, 500, 725, { isGateAttacker: true }),
        ])?.id).toBe(2);
        expect(selectDemonicBattlementsTarget(gate, origin, 100, [target(1, 500, 505)])?.id).toBeUndefined();
    });

    it("Rank III rozdziela cele, a przy jednym legalnym celu obaj strażnicy strzelają w ten sam", () => {
        const runtime = new DemonicBattlementsRuntime(4);
        const split = runtime.advance(0, true, 3, false, gate, [target(1, 500), target(2, 540)]);
        expect(split.guardians.map(({ targetId }) => targetId)).toEqual([1, 2]);
        expect(split.bolts.map(({ targetId }) => targetId)).toEqual([1, 2]);

        runtime.reset();
        expect(runtime.advance(0, true, 3, false, gate, [target(1, 500)]).bolts.map(({ targetId }) => targetId))
            .toEqual([1, 1]);
    });

    it("po przejściu Rank II → III rezerwuje cel chłodzącego się pierwszego strażnika", () => {
        const runtime = new DemonicBattlementsRuntime(4, 10_000);
        const targets = [target(1, 500), target(2, 540)];
        runtime.advance(0, true, 2, false, gate, targets);
        runtime.advance(100, true, 2, false, gate, targets);

        const upgraded = runtime.advance(0, true, 3, false, gate, targets);
        expect(upgraded.guardians.map(({ targetId }) => targetId)).toEqual([1, 2]);
        expect(upgraded.bolts.map(({ guardianIndex, targetId }) => ({ guardianIndex, targetId })))
            .toEqual([{ guardianIndex: 1, targetId: 2 }]);
    });

    it("wybiera pierce wyłącznie za impactem, na torze bolta i w zasięgu", () => {
        const origin = { x: 500, y: 404 };
        const impact = { x: 500, y: 500 };
        expect(selectDemonicBattlementsPierceTarget(origin, impact, 350, 1, [
            target(2, 500, 560),
            target(3, 500, 350),
            target(4, 650, 520),
            target(5, 500, 800),
        ])?.id).toBe(2);
        expect(selectDemonicBattlementsPierceTarget(origin, impact, 350, 1, [
            target(3, 500, 350), target(4, 650, 520), target(5, 500, 800),
        ])).toBeUndefined();
    });

    it("Rank II trafia drugi cel za 55% bez duplikowania direct", () => {
        const runtime = new DemonicBattlementsRuntime(2, 10_000);
        runtime.advance(0, true, 2, false, gate, [target(1, 500), target(2, 500, 540)]);
        const impact = runtime.advance(100, true, 2, false, gate, [
            target(1, 500), target(2, 500, 540),
        ]).impacts[0];

        expect(impact?.hits).toEqual([
            expect.objectContaining({ targetId: 1, damage: 22, kind: "battlements-direct" }),
            expect.objectContaining({ targetId: 2, damage: 12.1, kind: "battlements-pierce" }),
        ]);
    });

    it("nie zadaje pierce celowi, który opuścił tor przed impactem", () => {
        const runtime = new DemonicBattlementsRuntime(2, 10_000);
        runtime.advance(0, true, 2, false, gate, [target(1, 500), target(2, 500, 540)]);
        const impact = runtime.advance(100, true, 2, false, gate, [target(1, 500), target(2, 800, 540)])
            .impacts[0];

        expect(impact?.hits).toEqual([
            expect.objectContaining({ targetId: 1, damage: 22, kind: "battlements-direct" }),
        ]);
    });

    it("Ascended dodaje dokładnie jeden splash na bolt i nie dubluje direct ani pierce", () => {
        const runtime = new DemonicBattlementsRuntime(2, 10_000);
        runtime.advance(0, true, 2, true, gate, [
            target(0, 500), target(2, 500, 520), target(3, 535),
        ]);
        const impact = runtime.advance(100, true, 2, true, gate, [
            target(0, 500), target(2, 500, 520), target(3, 535),
        ]).impacts[0];

        expect(impact?.radius).toBe(45);
        expect(impact?.hits).toEqual([
            expect.objectContaining({ targetId: 0, damage: 22, sourceId: "gate_battlements" }),
            expect.objectContaining({ targetId: 2, damage: 12.1 }),
            expect.objectContaining({ targetId: 3, damage: 12, kind: "battlements-splash" }),
        ]);
    });

    it("zamraża cooldown i bolt podczas pauzy oraz resetuje pulę", () => {
        const runtime = new DemonicBattlementsRuntime(2, 100);
        runtime.advance(0, true, 1, false, gate, [target(1, 600)]);
        expect(runtime.advance(10_000, false, 1, false, gate, [target(1, 600)]).bolts[0]?.x).toBe(500);
        runtime.advance(1_000, true, 1, false, gate, [target(1, 600)]);
        expect(runtime.advance(399, true, 1, false, gate, [target(1, 600)]).fired).toBe(0);
        expect(runtime.advance(1, true, 1, false, gate, [target(1, 600)]).fired).toBe(1);
        runtime.reset();
        expect(runtime.advance(0, true, 0, false, gate, [target(1, 600)])).toEqual({
            fired: 0,
            guardians: [],
            bolts: [],
            impacts: [],
        });
    });

    it("legalnie trafia Gabriela przez źródło Gate Upgrade", () => {
        const runtime = new DemonicBattlementsRuntime(1, 10_000);
        runtime.advance(0, true, 1, false, gate, [target(0, 500)]);
        expect(runtime.advance(100, true, 1, false, gate, [target(0, 500)]).impacts[0]?.hits[0])
            .toEqual(expect.objectContaining({ targetId: 0, damage: 18, sourceId: "gate_battlements" }));
    });
});
