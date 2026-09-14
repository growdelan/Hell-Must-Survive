import { describe, expect, it } from "vitest";
import { HellRootsRuntime } from "./HellRootsRuntime";
import type { HellRootsConnection } from "./HellRootsConnectivity";
const connection: HellRootsConnection = { gridRevision: 1, suppressionRevision: 0, topologicalConnected: true,
    operationalConnected: true, organSuppressed: false, path: [] };
const input = { deltaMs: 0, active: true, ownsPulse: true, player: { x: 72, y: 0 }, organ: { x: 0, y: 0 },
    connection, cooldownRemainingMs: 1000 };

describe("wybór emitera ruchem", () => {
    it("wymaga 150 ms w 72 i utrzymuje wybór do 96 włącznie", () => {
        const runtime = new HellRootsRuntime("network");
        expect(runtime.advance({ ...input, deltaMs: 149 }).emitter).toBe("gate");
        expect(runtime.advance({ ...input, deltaMs: 1 }).emitter).toBe("organ");
        expect(runtime.advance({ ...input, player: { x: 96, y: 0 } }).emitter).toBe("organ");
        expect(runtime.advance({ ...input, player: { x: 96.01, y: 0 } }).emitter).toBe("gate");
    });
    it("pasmo nie wybiera i przerywa nieukończone wejście", () => {
        const runtime = new HellRootsRuntime("network");
        runtime.advance({ ...input, deltaMs: 149 });
        expect(runtime.advance({ ...input, deltaMs: 500, player: { x: 73, y: 0 } }).emitter).toBe("gate");
        expect(runtime.advance({ ...input, deltaMs: 1 }).emitter).toBe("gate");
        expect(runtime.advance({ ...input, deltaMs: 149 }).emitter).toBe("organ");
    });
    it("odłącza natychmiast i po odzyskaniu wymaga nowego pobytu", () => {
        const runtime = new HellRootsRuntime("network");
        runtime.advance({ ...input, deltaMs: 150 });
        expect(runtime.advance({ ...input, connection: { ...connection, operationalConnected: false } }))
            .toMatchObject({ emitter: "gate", state: "suppressed", dwellMs: 0 });
        expect(runtime.advance({ ...input, deltaMs: 149 }).emitter).toBe("gate");
        expect(runtime.advance({ ...input, deltaMs: 1 }).emitter).toBe("organ");
        expect(runtime.advance({ ...input, ownsPulse: false }).state).toBe("hidden");
    });
    it("P1 ignoruje brak drogi ale zachowuje surową topologię i tłumienie punktu", () => {
        const runtime = new HellRootsRuntime("projection");
        const disconnected = { ...connection, topologicalConnected: false, operationalConnected: false };
        expect(runtime.advance({ ...input, deltaMs: 150, connection: disconnected }))
            .toMatchObject({ emitter: "organ", projectionAvailable: true, connection: disconnected });
        expect(runtime.advance({ ...input, connection: { ...disconnected, organSuppressed: true } }).emitter).toBe("gate");
    });
    it.each(["off", "control"] as const)("%s nigdy nie wybiera organu", mode => {
        expect(new HellRootsRuntime(mode).advance({ ...input, deltaMs: 10000 }))
            .toMatchObject({ state: "hidden", emitter: "gate", projectionAvailable: false });
    });
    it("pauza nie odlicza czasu wejścia ani cooldownu i ignoruje niepoprawną deltę", () => {
        const runtime = new HellRootsRuntime("network");
        const before = runtime.advance({ ...input, deltaMs: 149 });
        expect(runtime.advance({ ...input, active: false, deltaMs: 10000 })).toBe(before);
        expect(runtime.advance({ ...input, deltaMs: NaN }).emitter).toBe("gate");
        expect(runtime.advance({ ...input, deltaMs: 1 })).toMatchObject({ emitter: "organ", activeTimeMs: 150, cooldownRemainingMs: 1000 });
    });
});
