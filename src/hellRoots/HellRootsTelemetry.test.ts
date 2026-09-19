import { describe, expect, it } from "vitest";
import { HellRootsTelemetry, type HellRootsMetadata } from "./HellRootsTelemetry";
import type { HellRootsSnapshot } from "./HellRootsRuntime";
const metadata: HellRootsMetadata = { schemaVersion: 1, experimentId: "hell-roots-e0", attemptId: "synthetic-1",
    participantId: "synthetic-test", sessionId: "synthetic", condition: "network", seed: 41001, fixtureRevision: "test-1",
    balanceRevision: "test-1", appVersion: "test", gitCommit: "synthetic", sourceDirty: true, sourceFingerprint: "synthetic",
    presetHash: "synthetic", inputKind: "synthetic", viewport: { width: 1280, height: 720 }, moderatorHelp: false };
const snapshot: HellRootsSnapshot = { mode: "network", state: "connected", emitter: "gate", projectionAvailable: true,
    activeTimeMs: 0, dwellMs: 0, cooldownRemainingMs: 0, organ: { x: 500, y: 500 }, connection: { gridRevision: 1,
        suppressionRevision: 0, topologicalConnected: true, operationalConnected: true, organSuppressed: false, path: [] } };

describe("bufor prób Żywego Piekła", () => {
    it("emituje zmiany tylko raz, próbkuje 1 Hz i wiąże jeden cast z jednym rozliczeniem", () => {
        const buffer = new HellRootsTelemetry("synthetic"); buffer.start(metadata);
        for (let now = 0; now <= 2000; now += 10) buffer.observe(snapshot, now, { playerHp: 420, gateHp: 650 });
        buffer.cast(2000, 1, "organ", 1, false, 2);
        buffer.record("pulse_resolved", 2000, { castId: 1, emitterId: "organ", hits: 2, damage: 32, kills: 1, knockedBack: 1 });
        buffer.finish(2010, "segment-complete", {}); buffer.finish(2010, "segment-complete", {});
        const events = buffer.export().attempts[0]!.events;
        expect(events.filter(e => e.type === "network_state_changed")).toHaveLength(1);
        expect(events.filter(e => e.type === "organ_revealed")).toHaveLength(1);
        expect(events.filter(e => e.type === "hell_roots_sample")).toHaveLength(3);
        expect(events.filter(e => e.type === "pulse_resolved")[0]?.data.damage).toBe(32);
        expect(events.filter(e => e.type === "hell_roots_session_ended")).toHaveLength(1);
        expect(events.map(e => e.sequence)).toEqual(events.map((_e, i) => i + 1));
    });
    it("liczy bajty UTF-8, zachowuje początek i oznacza przepełnienie bez przekroczenia limitu", () => {
        const buffer = new HellRootsTelemetry("synthetic", 4096); buffer.start(metadata);
        for (let i = 0; i < 100; i++) buffer.record("hint_shown", i, { id: "ą🔥".repeat(40) });
        buffer.finish(100, "segment-complete", {});
        expect(new TextEncoder().encode(buffer.serialize()).byteLength).toBeLessThanOrEqual(4096);
        expect(buffer.export().attempts[0]!.events[0]!.type).toBe("hell_roots_session_started");
        expect(buffer.export().attempts[0]!.incompleteReasons).toContain("buffer-limit");
    });
    it("odrzuca cofnięty czas i wartości nieskończone, nie udaje kompletności po restarcie", () => {
        const buffer = new HellRootsTelemetry("synthetic"); buffer.start(metadata);
        buffer.record("hint_shown", 10, { id: "one" });
        expect(buffer.record("hint_shown", 9, { id: "two" })).toBe(false);
        expect(buffer.record("hint_shown", 11, { id: "three", damage: Infinity })).toBe(false);
        buffer.start({ ...metadata, attemptId: "synthetic-2" });
        expect(buffer.export().attempts[0]!.incompleteReasons).toEqual(["invalid-time", "invalid-event", "interrupted"]);
        expect(buffer.export().attempts).toHaveLength(2);
    });
    it("błąd opcjonalnego collectora nie usuwa danych ani nie tworzy requestów domyślnie", async () => {
        const buffer = new HellRootsTelemetry("synthetic"); buffer.start(metadata);
        const before = buffer.serialize();
        expect(await buffer.send()).toBe(false);
        expect(await buffer.send(async () => { throw new Error("offline"); })).toBe(false);
        expect(buffer.serialize()).toBe(before); expect(buffer.transportFailed).toBe(true);
    });
});
