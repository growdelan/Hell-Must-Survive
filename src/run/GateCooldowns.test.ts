import { describe, expect, it } from "vitest";
import { collectGateCooldowns, visibleGateCooldowns } from "./GateCooldowns";
import { InfernalPulseRuntime } from "../combat/InfernalPulse";

describe("cooldowny Wrót", () => {
    it("kwalifikuje publiczny cykl, także reaktywny, powyżej 3 s i zachowuje kolejność", () => {
        const cycle = { remainingMs: 1000, durationMs: 4000, activation: 1 };
        const cycles = { infernal_artillery: cycle, chains_of_damnation: cycle, infernal_pulse: cycle, maw_beneath_gate: cycle };
        const items = collectGateCooldowns({ maw_beneath_gate: 1, soul_furnace: 3, infernal_pulse: 3,
            flames_of_retaliation: 3, demonic_battlements: 3, brand_of_ruin: 3, hellfire_moat: 3 }, true, cycles);
        expect(items.map(item => item.id)).toEqual(["maw_beneath_gate", "infernal_pulse"]);
        expect(items[1]!.effectiveCooldownMs).toBe(8000);
        expect(visibleGateCooldowns([{ ...cycle, id: "flames_of_retaliation", effectiveCooldownMs: 3001 }])).toHaveLength(1);
        expect(visibleGateCooldowns([{ ...items[0]!, effectiveCooldownMs: 3000 }, { ...items[1]!, remainingMs: 0 }])).toEqual([]);
    });
    it("odzwierciedla aktywację, rangę, pauzę, gotowość bez celu i reset", () => {
        const runtime = new InfernalPulseRuntime();
        const gate = { x: 500, y: 500, width: 300, height: 300 };
        const world = { left: 0, top: 0, right: 1000, bottom: 1000 };
        const targets = [{ id: 1, x: 660, y: 500, hp: 100, collisionRadius: 12, isElite: false, isBoss: false }];
        runtime.advance(0, true, 1, false, gate, world, []);
        expect(runtime.getCooldownSnapshot().activation).toBe(0);
        runtime.advance(0, true, 1, false, gate, world, targets);
        const first = runtime.getCooldownSnapshot();
        expect(first).toEqual({ remainingMs: 14000, durationMs: 14000, activation: 1 });
        runtime.advance(5000, false, 3, true, gate, world, targets);
        expect(runtime.getCooldownSnapshot()).toEqual(first);
        runtime.advance(7000, true, 3, true, gate, world, targets);
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 7000, durationMs: 14000, activation: 1 });
        runtime.advance(7000, true, 3, true, gate, world, []);
        expect(runtime.getCooldownSnapshot().remainingMs).toBe(0);
        runtime.advance(0, true, 3, true, gate, world, targets);
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 8000, durationMs: 8000, activation: 2 });
        expect(first.remainingMs).toBe(14000);
        runtime.reset();
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 0, durationMs: 0, activation: 0 });
    });
});
