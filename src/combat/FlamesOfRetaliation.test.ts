import { describe, expect, it } from "vitest";

import { FlamesOfRetaliationRuntime } from "./FlamesOfRetaliation";

const targets = [
    { id: 1, x: 0, y: 0, hp: 100 },
    { id: 2, x: 40, y: 0, hp: 100 },
    { id: 3, x: 61, y: 0, hp: 100 },
];

describe("Flames of Retaliation", () => {
    it.each([
        { rank: 1 as const, direct: 12, splash: 0, splashTargets: 0 },
        { rank: 2 as const, direct: 20, splash: 10, splashTargets: 1 },
        { rank: 3 as const, direct: 30, splash: 18, splashTargets: 1 },
    ])("stosuje profil rangi $rank bez podwójnego trafienia napastnika", ({ rank, direct, splash, splashTargets }) => {
        const runtime = new FlamesOfRetaliationRuntime();
        const burst = runtime.resolveApprovedGateHit(1, 1_000, rank, false, targets);

        expect(burst?.hits[0]).toMatchObject({
            targetId: 1,
            damage: direct,
            kind: "retaliation",
            sourceId: "gate_retaliation",
        });
        expect(burst?.hits.filter((hit) => hit.kind === "retaliation-splash")).toHaveLength(splashTargets);
        if (splashTargets > 0) {
            expect(burst?.hits[1]).toMatchObject({ targetId: 2, damage: splash });
        }
    });

    it("utrzymuje niezależny cooldown 750 ms każdego napastnika", () => {
        const runtime = new FlamesOfRetaliationRuntime();

        expect(runtime.resolveApprovedGateHit(1, 1_000, 1, false, targets)).toBeDefined();
        expect(runtime.resolveApprovedGateHit(1, 1_749, 1, false, targets)).toBeUndefined();
        expect(runtime.resolveApprovedGateHit(2, 1_200, 1, false, targets)).toBeDefined();
        expect(runtime.resolveApprovedGateHit(1, 1_750, 1, false, targets)).toBeDefined();
    });

    it("przygotowuje wszystkie jednoczesne bursty z jednego snapshotu przed obrażeniami", () => {
        const runtime = new FlamesOfRetaliationRuntime();
        const simultaneousTargets = [
            { id: 1, x: 0, y: 0, hp: 100 },
            { id: 2, x: 40, y: 0, hp: 10 },
            { id: 3, x: 80, y: 0, hp: 100 },
        ];

        const bursts = runtime.resolveApprovedGateHits([1, 2], 1_000, 3, false, simultaneousTargets);

        expect(bursts.map(({ attackerId }) => attackerId)).toEqual([1, 2]);
        expect(bursts[0]?.hits).toContainEqual(expect.objectContaining({ targetId: 2, damage: 18 }));
        expect(bursts[1]?.hits).toContainEqual(expect.objectContaining({ targetId: 3, damage: 18 }));
    });

    it("trafia ranged attackera poza Wrotami i Gabriela", () => {
        const runtime = new FlamesOfRetaliationRuntime();
        const ranged = { id: 7, x: 900, y: 300, hp: 100 };
        const gabriel = { id: 0, x: 1_200, y: 500, hp: 2_800 };

        expect(runtime.resolveApprovedGateHit(7, 0, 1, false, [ranged])?.hits)
            .toEqual([expect.objectContaining({ targetId: 7, damage: 12 })]);
        expect(runtime.resolveApprovedGateHit(0, 0, 3, true, [gabriel])?.hits)
            .toEqual([expect.objectContaining({ targetId: 0, damage: 30 })]);
    });

    it("odświeża Ascended burn bez stackowania", () => {
        const runtime = new FlamesOfRetaliationRuntime();
        runtime.resolveApprovedGateHit(1, 0, 3, true, targets);
        expect(runtime.advanceBurn(500, true, 3, true, targets)).toEqual([
            expect.objectContaining({ targetId: 1, damage: 5, kind: "retaliation-burn" }),
        ]);

        runtime.resolveApprovedGateHit(1, 750, 3, true, targets);
        const refreshedTicks = [
            ...runtime.advanceBurn(1_500, true, 3, true, targets),
            ...runtime.advanceBurn(500, true, 3, true, targets),
        ];
        expect(refreshedTicks).toHaveLength(4);
        expect(runtime.advanceBurn(500, true, 3, true, targets)).toEqual([]);
    });

    it("nie przesuwa burn podczas pauzy i usuwa nieobecny cel", () => {
        const runtime = new FlamesOfRetaliationRuntime();
        runtime.resolveApprovedGateHit(1, 0, 3, true, targets);

        expect(runtime.advanceBurn(5_000, false, 3, true, targets)).toEqual([]);
        expect(runtime.advanceBurn(500, true, 3, true, targets)).toHaveLength(1);
        expect(runtime.advanceBurn(500, true, 3, true, [])).toEqual([]);
        expect(runtime.advanceBurn(2_000, true, 3, true, targets)).toEqual([]);
    });

    it("resetuje cooldowny i aktywny burn między runami", () => {
        const runtime = new FlamesOfRetaliationRuntime();
        runtime.resolveApprovedGateHit(1, 1_000, 3, true, targets);
        expect(runtime.advanceBurn(500, true, 3, true, targets)).toHaveLength(1);

        runtime.reset();

        expect(runtime.advanceBurn(500, true, 3, true, targets)).toEqual([]);
        expect(runtime.resolveApprovedGateHit(1, 1_000, 3, true, targets)).toBeDefined();
    });

    it("ignoruje brak rangi, nielegalnego napastnika i martwy cel", () => {
        const runtime = new FlamesOfRetaliationRuntime();

        expect(runtime.resolveApprovedGateHit(1, 0, 0, false, targets)).toBeUndefined();
        expect(runtime.resolveApprovedGateHit(99, 0, 1, false, targets)).toBeUndefined();
        expect(runtime.resolveApprovedGateHit(1, 0, 1, false, [{ ...targets[0], hp: 0 }])).toBeUndefined();
    });
});
