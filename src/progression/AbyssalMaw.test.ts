import { describe, expect, it } from "vitest";
import { redirectAbyssalPull } from "./AbyssalMaw";
import { MawBeneathGateRuntime } from "../combat/MawBeneathGate";
import { SynergyState } from "./Synergies";
const gate = { x: 0, y: 0, width: 100, height: 100 };
const world = { left: -500, right: 500, top: -500, bottom: 500 };
const hit = { targetId: 1, targetClass: "regular" as const, damage: 10, strikeCount: 1, pull: { x: 0, y: 34 } };
const telegraph = { x: 160, y: 0, radius: 60, remainingMs: 100, durationMs: 600 };
describe("Paszcza Otchłani", () => {
    it("wybiera najbliższą aktywną paszczę, przy remisie Wrota, bez podwajania pull", () => {
        const counter = { triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 };
        const gateMaw = { ...telegraph, emitterId: "gate" as const };
        const organMaw = { ...telegraph, x: 260, emitterId: "organ" as const };
        expect(redirectAbyssalPull(hit, { x: 240, y: 0 }, [gateMaw, organMaw], gate, world, 12, counter)).toEqual({ x: 20, y: 0 });
        expect(counter).toMatchObject({ conditionsMet: 1 });
        expect(redirectAbyssalPull(hit, { x: 210, y: 0 }, [organMaw, gateMaw], gate, world, 12)).toEqual({ x: -34, y: 0 });
        expect(redirectAbyssalPull(hit, { x: 240, y: 0 }, [gateMaw, { ...organMaw, remainingMs: 0 }], gate, world, 12)).toEqual({ x: -34, y: 0 });
    });
    it("przekierowuje tylko istniejący pull w otwartym oknie, zachowując budżet elity i odporność bossa", () => {
        const counter = { triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 };
        expect(redirectAbyssalPull(hit, { x: 200, y: 0 }, telegraph, gate, world, 12, counter, 250)).toEqual({ x: -34, y: 0 });
        expect(counter).toMatchObject({ conditionsMet: 1, firstConditionAtMs: 250, triggers: 0 });
        expect(redirectAbyssalPull({ ...hit, pull: { x: 0, y: 17 }, targetClass: "elite" }, { x: 200, y: 0 }, telegraph, gate, world, 12)).toEqual({ x: -17, y: 0 });
        expect(redirectAbyssalPull({ ...hit, targetClass: "boss" }, { x: 200, y: 0 }, telegraph, gate, world, 12)).toBeUndefined();
        expect(redirectAbyssalPull(hit, { x: 400, y: 0 }, telegraph, gate, world, 12)).toBeUndefined();
        expect(redirectAbyssalPull(hit, { x: 200, y: 0 }, undefined, gate, world, 12)).toBeUndefined();
        const maw = new MawBeneathGateRuntime();
        const advance = maw.advance(0, true, 1, false, gate, [{ id: 1, x: 100, y: 0, hp: 100, targetClass: "regular" }]);
        expect(maw.getPullTelegraph(advance.telegraph!.remainingMs - 1)).toBeDefined();
        expect(maw.getPullTelegraph(advance.telegraph!.remainingMs)).toBeUndefined();
    });
    it("nie przenosi celu przez Wrota ani poza arenę", () => {
        const from = { x: 63, y: 0 };
        const pull = redirectAbyssalPull(hit, from, { ...telegraph, x: -63 }, gate, world, 12)!;
        expect(from.x + pull.x).toBeGreaterThanOrEqual(62);
        expect(Math.hypot(pull.x, pull.y)).toBeLessThanOrEqual(34);
    });
    it("aktywuje raz po obu kolejnościach składników", () => {
        for (const first of [true, false]) {
            const state = new SynergyState();
            state.synchronize({ upgradeRanks: first ? { "drag-them-below": 1 } : {}, gateRanks: first ? {} : { maw_beneath_gate: 1 } });
            expect(state.has("abyssal-maw")).toBe(false);
            const build = { upgradeRanks: { "drag-them-below": 1 }, gateRanks: { maw_beneath_gate: 1 } };
            state.synchronize(build); state.synchronize(build);
            expect(state.notifications).toEqual(["abyssal-maw"]);
        }
    });
});
