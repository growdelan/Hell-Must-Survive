import { trackLeviathanHealing } from "./ObjectiveHealing";
import { RunSession } from "../run/RunSession";
import { getAwakensDevourOutcome } from "../progression/AwakensVariants";
import { describe, expect, it } from "vitest";
import { analyzeBalanceRun } from "./BalanceRunAnalyzer";
import type { BalanceEventV1, BalanceRunMetadataV1, BalanceSnapshotV1 } from "./BalanceRunTrace";

const metadata: BalanceRunMetadataV1 = {
    schemaVersion: 1,
    runKey: "20260829010000000-test001",
    runId: 1,
    seed: 7,
    seedSource: "random",
    profile: "desktop",
    viewport: { width: 1280, height: 720 },
    deviceClass: "desktop",
    appVersion: "0.6.0",
    sourceRevision: "abc",
    sourceDirty: false,
    sourceFingerprint: "abc123",
    balanceRevision: "test",
    startedAt: "2026-08-29T01:00:00.000Z",
    status: "won",
    checkpointSequence: 4,
    checkpointActiveTimeMs: 2_000,
    outcome: "won",
    endReason: "gabriel-defeated",
};

function snapshot(hp: number, produced: number): BalanceSnapshotV1 {
    return {
        phaseId: "first-crusade",
        paused: false,
        leviathan: { hp, maxHp: 420 },
        gate: { hp: 650, maxHp: 650, soulWard: 0 },
        distanceToGate: 100,
        population: {
            byRole: { penitent: 1 },
            byTargetClass: { common: 1 },
            assignedToGate: 1,
            inGateRange: 1,
            readyToAttackGate: 1,
        },
        souls: { produced, collected: produced, remaining: 0, lost: 0 },
        progression: {
            level: 1,
            pathPoints: { gluttony: 0, abyss: 0, hellspawn: 0 },
            upgradeRanks: {},
            awakens: [],
            corruption: { current: 0, maximum: 0, stage: "stain" },
            gate: { upgrades: {}, ascended: false, contributions: {} },
        },
    };
}

describe("BalanceRunAnalyzer", () => {
    it("uzgadnia naprawę Wrót z wydarzenia bez zaliczania osłony jako HP", () => {
        const session = new RunSession();
        session.resolveCombatOutcome({ gate: 20 }, false);
        const before = { ...snapshot(420, 0), gate: { hp: session.getSnapshot().gateHp, maxHp: 650, soulWard: 0 } };
        const healed = session.healGateFromTerrainEvent();
        expect(healed).toBe(20);
        expect(session.terrainShield).toBeGreaterThan(0);
        const after = { ...before, gate: { ...before.gate, hp: session.getSnapshot().gateHp } };
        const events: BalanceEventV1[] = [
            { schemaVersion: 1, sequence: 1, activeTimeMs: 0, type: "snapshot", payload: before },
            { schemaVersion: 1, sequence: 2, activeTimeMs: 1000, type: "objective-healing",
                payload: { target: "gate", sourceId: "terrain-sinner", amount: healed } },
            { schemaVersion: 1, sequence: 3, activeTimeMs: 2000, type: "snapshot", payload: after },
        ];
        const summary = analyzeBalanceRun({ metadata: { ...metadata, status: "active", outcome: undefined,
            endReason: undefined, checkpointSequence: events.length },
            eventsJsonl: events.map(event => JSON.stringify(event)).join("\n") });
        expect(summary.validation.hpReconciliationError.gate).toBe(0);
    });

    it("uzgadnia faktyczne leczenie Wiecznego Głodu przy limicie HP i przyrost Drugiego Serca", () => {
        const session = new RunSession();
        session.damageLeviathan(3);
        const events: BalanceEventV1[] = [{ schemaVersion: 1, sequence: 1, activeTimeMs: 0,
            type: "snapshot", payload: snapshot(417, 0) }];
        const record = (amount: number) => events.push({ schemaVersion: 1, sequence: events.length + 1,
            activeTimeMs: 1_000, type: "objective-healing", payload: { target: "leviathan", sourceId: "awakens", amount } });
        const outcome = getAwakensDevourOutcome("feeding-frenzy", [
            { targetId: 1, targetClass: "regular", damage: 1, executed: true },
        ], 4_800, 420);
        trackLeviathanHealing(session, () => session.healLeviathan(outcome.healing), record);
        trackLeviathanHealing(session, () => session.healLeviathan(outcome.healing), record);
        trackLeviathanHealing(session, () => session.activateAwakensVariant("second-heart"), record);
        trackLeviathanHealing(session, () => session.activateAwakensVariant("second-heart"), record);
        expect(events.filter((event) => event.type === "objective-healing").map((event) => (event.payload as { amount: number }).amount)).toEqual([3, 63]);
        const after = snapshot(session.getSnapshot().leviathanHp, 0);
        events.push({ schemaVersion: 1, sequence: events.length + 1, activeTimeMs: 2_000,
            type: "snapshot", payload: { ...after, leviathan: { hp: 483, maxHp: 483 } } });
        const summary = analyzeBalanceRun({ metadata: { ...metadata, status: "active", outcome: undefined,
            endReason: undefined, checkpointSequence: events.length },
            eventsJsonl: events.map((event) => JSON.stringify(event)).join("\n") });
        expect(summary.validation.hpReconciliationError.leviathan).toBe(0);
    });

    it("tworzy zwarte podsumowanie wiarygodnego runu", () => {
        const events: BalanceEventV1[] = [
            { schemaVersion: 1, sequence: 1, activeTimeMs: 0, type: "snapshot", payload: snapshot(420, 0) },
            { schemaVersion: 1, sequence: 2, activeTimeMs: 1_200, type: "objective-damage", payload: {
                target: "leviathan",
                source: { kind: "melee", attackerId: 1, role: "penitent", attackId: "penitent-basic", phaseId: "first-crusade", groupKind: "regular" },
                nominalDamage: 20,
                scaledDamage: 20,
                blockedDamage: 0,
                wardAbsorbed: 0,
                hpDamage: 20,
                distanceToGate: 100,
                assignedToGate: false,
                inRange: true,
                ready: true,
            } },
            { schemaVersion: 1, sequence: 3, activeTimeMs: 2_000, type: "snapshot", payload: snapshot(400, 5) },
            { schemaVersion: 1, sequence: 4, activeTimeMs: 2_000, type: "run-finished", payload: {} },
        ];
        const summary = analyzeBalanceRun({ metadata, eventsJsonl: events.map((event) => JSON.stringify(event)).join("\n") });

        expect(summary.complete).toBe(true);
        expect(summary.damageBySource["leviathan:penitent:penitent-basic:regular"]).toBe(20);
        expect(summary.largestHpLossSeconds[0]).toEqual({ second: 1, target: "leviathan", hpDamage: 20 });
        expect(summary.gatePressure.exposureSeconds).toBe(2);
    });

    it("analizuje active tylko do checkpointu i zgłasza luki oraz unknown", () => {
        const activeMetadata = { ...metadata, status: "active" as const, checkpointSequence: 2,
            outcome: undefined, endReason: undefined };
        const lines = [
            JSON.stringify({ schemaVersion: 1, sequence: 1, activeTimeMs: 0, type: "snapshot", payload: snapshot(420, 0) }),
            JSON.stringify({ schemaVersion: 1, sequence: 3, activeTimeMs: 1, type: "objective-damage", payload: {
                target: "leviathan", source: { role: "unknown", attackId: "unknown" }, hpDamage: 1,
            } }),
            "{broken",
        ].join("\n");
        const summary = analyzeBalanceRun({ metadata: activeMetadata, eventsJsonl: lines });

        expect(summary.status).toBe("incomplete");
        expect(summary.validation.truncatedJsonl).toBe(true);
        expect(summary.validation.sequenceGaps).toBe(0);
    });
});
