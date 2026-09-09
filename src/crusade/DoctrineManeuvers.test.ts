import type { EnemyRole } from "../combat/Combat";
import { describe, expect, it } from "vitest";
import { DoctrineManeuvers } from "./DoctrineManeuvers";
import { CrusadeDirector, CrusadePhasePopulationGate, type CrusadeSpawnRequest } from "./CrusadeDirector";
import { SeededRandom } from "../progression/SeededRandom";

function group(time: number, size = 5): CrusadeSpawnRequest[] {
    return Array.from({ length: size }, () => ({ role: "penitent", scheduledAtMs: time, phaseId: "first-crusade",
        groupKind: "regular", placement: "world-edge", edge: "top", edgeOffset: 0.5 }));
}
describe("wyzwania doktryn", () => {
    it.each(["desktop", "mobile"] as const)("wypuszcza pełny rdzeń przed 3:00 i powtarza go do finału: %s", profile => {
        for (const id of ["iron-siege", "holy-procession"] as const) {
            for (const seed of [6, 15, 168]) {
                const director = new CrusadeDirector(new SeededRandom(seed), profile, { id, revision: "doctrines-v3" }, seed);
                const runtime = director.maneuvers;
                const gate = new CrusadePhasePopulationGate(profile, id);
                // Puste pole izoluje harmonogram; blokady żywymi jednostkami są sprawdzane osobno.
                let produced = 0;
                let emitted = 0;
                for (let time = 0; time < 840_000; time += 100) {
                    runtime.advance(time, false);
                    const spawns = director.advance(time).spawns;
                    produced += spawns.length;
                    emitted += gate.release(time, 0, 100, spawns, (batch, immediate) =>
                        runtime.resolveBatch(batch, [], 0, 100, profile, immediate) ?? runtime.resolveOrdinaryBatch(batch, [], profile)).length;
                }
                expect(emitted / produced).toBeGreaterThan(0.98);
                const released = runtime.summaries.filter(item => item.state === "released");
                expect(released[0]!.resolvedAtMs).toBeLessThan(180_000);
                expect(released.length).toBeGreaterThanOrEqual(7);
                expect(released.some(item => item.resolvedAtMs! > 720_000)).toBe(true);
                for (const item of released) {
                    expect(item.releasedRoles!.slice(0, id === "iron-siege" ? 1 : 2)).toEqual(
                        id === "iron-siege" ? ["siege-engine"] : ["priest", "exorcist"]);
                    expect(item.releasedRoles!.length).toBeGreaterThanOrEqual(4);
                }
                expect(new Set(released.map(item => item.id)).size).toBe(released.length);
            }
        }
    });
    it("nie traci natarcia przez populację, zajęty rdzeń ani backlog", () => {
        const runtime = new DoctrineManeuvers("iron-siege", 168);
        const plan = runtime.summaries[0]!;
        runtime.advance(plan.announceAtMs, false);
        runtime.advance(plan.executeAtMs, false);
        expect(runtime.resolveBatch(group(plan.executeAtMs), [], 98, 100, "mobile", true)).toBeUndefined();
        expect(runtime.resolveOrdinaryBatch(group(plan.executeAtMs), [], "mobile")).toEqual([]);
        expect(runtime.resolveBatch(group(plan.executeAtMs), [], 0, 100, "mobile", false)).toBeUndefined();
        expect(runtime.resolveBatch(group(plan.executeAtMs), ["siege-engine"], 1, 100, "mobile", true)).toBeUndefined();
        runtime.advance(plan.executeAtMs + 20_000, false);
        const released = runtime.resolveBatch(group(plan.executeAtMs + 20_000), [], 0, 100, "mobile", true)!;
        expect(released.map(spawn => spawn.role)).toEqual(["siege-engine", "templar", "longbowman", "templar", "longbowman"]);
        expect(released.every(spawn => spawn.edge === plan.edge)).toBe(true);
        expect(released[1]!.edgeOffset - released[0]!.edgeOffset).toBeCloseTo(0.035);
        expect(runtime.resolveBatch(group(plan.executeAtMs + 20_000), [], 0, 100, "mobile", true)).toBeUndefined();
        expect(runtime.summaries[1]!.announceAtMs).toBeGreaterThan(plan.executeAtMs + 100_000);
    });
    it("konflikt odkłada manewr i wymaga nowej pełnej zapowiedzi bez nadrabiania", () => {
        const runtime = new DoctrineManeuvers("holy-procession", 15);
        const plan = runtime.summaries[0]!;
        runtime.advance(plan.announceAtMs, true);
        runtime.advance(plan.announceAtMs + 40_000, true);
        expect(runtime.summaries[0]!.state).toBe("waiting");
        const now = plan.announceAtMs + 41_000;
        runtime.advance(now, false);
        expect(runtime.summaries[0]!.executeAtMs).toBe(now + 6_000);
        expect(runtime.resolveBatch(group(now), [], 0, 100, "desktop", true)).toBeUndefined();
        const paused = runtime.summaries;
        runtime.advance(now, false);
        expect(runtime.summaries).toEqual(paused);
        runtime.advance(now + 6_000, false);
        expect(runtime.resolveBatch(group(now + 6_000), [], 0, 100, "desktop", true)).toHaveLength(5);
        runtime.cancel();
        runtime.advance(830_000, false);
        expect(runtime.summaries.filter(item => item.state === "released")).toHaveLength(1);
        expect(runtime.summaries[1]!.reason).toBe("run-ended");
    });
    it("duży krok zegara nie pomija zapowiedzi, Gabriel zamyka oczekiwanie", () => {
        const runtime = new DoctrineManeuvers("iron-siege", 1);
        runtime.advance(700_000, false);
        expect(runtime.resolveBatch(group(700_000), [], 0, 100, "desktop", true)).toBeUndefined();
        expect(runtime.summaries[0]!.executeAtMs).toBe(706_000);
        runtime.advance(840_000, false);
        expect(runtime.summaries[0]!.reason).toBe("gabriel-arrived");
    });
});

it.each(["iron-siege", "holy-procession"] as const)("późne natarcia uzupełniają rosnący rdzeń bez przekroczenia limitu: %s", id => {
    const core: EnemyRole[] = id === "iron-siege" ? ["siege-engine"] : ["priest", "exorcist"];
    const limit = id === "iron-siege" ? 4 : 5;
    for (const existing of [limit - 1, limit]) {
        const runtime = new DoctrineManeuvers(id, 6);
        runtime.advance(730_000, false);
        runtime.advance(736_000, false);
        const living = Array.from({ length: existing }, () => core).flat();
        const emitted = runtime.resolveBatch(group(736_000, 10), living, living.length, 90, "mobile", true);
        if (existing === limit) {
            expect(emitted).toBeUndefined();
            expect(runtime.summaries[0]!.reason).toBe("core-role-active");
        } else {
            expect(emitted!.slice(0, core.length).map(spawn => spawn.role)).toEqual(core);
            expect(runtime.summaries[1]!.announceAtMs - 736_000).toBeLessThan(id === "iron-siege" ? 44_000 : 38_000);
        }
    }
});
