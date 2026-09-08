import { describe, expect, it } from "vitest";
import { analyzeSynergyDiagnostics, OutgoingDamageLedger } from "./SynergyDiagnostics";
import type { BalanceEventV1 } from "./BalanceRunTrace";

const event = (sequence: number, type: BalanceEventV1["type"], payload: unknown): BalanceEventV1 => ({
    schemaVersion: 1, sequence, type, activeTimeMs: sequence * 100, payload,
});
describe("diagnostyka synergii", () => {
    it("przypisuje premię Głodu w pojedynczym rzeczywistym trafieniu bez podwójnych sum", () => {
        const ledger = new OutgoingDamageLedger();
        const hit = ledger.record(1, "gate_artillery", 100, 88, 2)!;
        expect(hit).toMatchObject({ beforeHp: 100, afterHp: 88, damage: 12, bonusDamage: 2 });
        expect(ledger.snapshot()).toEqual({ gate_artillery: 10, "hunger-of-ruin": 2 });
        const snapshot = { synergies: { enabled: true, counters: { "hunger-of-ruin": { damage: 2, triggers: 1, rejected: 0, wardAdded: 0, hatched: 0 } },
            peaks: { burns: 0, trails: 0, spores: 0, defenders: 0, marks: 1 }, damageBySource: ledger.snapshot() } };
        const analysis = analyzeSynergyDiagnostics([event(1, "enemy-damage", hit), event(2, "snapshot", snapshot)], "prd-012-m159-m161-v1");
        expect(analysis.errors).toEqual([]);
        expect(analysis.totalDamage).toBe(12);
    });
    it("uzgadnia faktyczne HP i wykrywa podwójny wpis, błędną kwotę oraz unknown", () => {
        const ledger = new OutgoingDamageLedger();
        const hit = ledger.record(1, "bastion-feast", 12, 0)!;
        const snapshot = { synergies: { enabled: true, counters: { "bastion-feast": { damage: 12, triggers: 1, rejected: 0, wardAdded: 0, hatched: 0 } },
            peaks: { burns: 0, trails: 0, spores: 0 }, damageBySource: ledger.snapshot() } };
        const events = [event(1, "enemy-damage", hit), event(2, "snapshot", snapshot)];
        expect(analyzeSynergyDiagnostics(events, "prd-012-m156-v1").errors).toEqual([]);
        expect(analyzeSynergyDiagnostics([events[0]!, event(2, "enemy-damage", hit), event(3, "snapshot", snapshot)], "prd-012-m156-v1").errors).toContain("Podwójny hitId 1.");
        expect(analyzeSynergyDiagnostics([event(1, "enemy-damage", { ...hit, damage: 40 }), events[1]!], "prd-012-m156-v1").errors).toContain("Niepoprawny bilans skutecznego trafienia.");
        expect(analyzeSynergyDiagnostics([event(1, "enemy-damage", { ...hit, sourceId: "unknown" }), events[1]!], "prd-012-m156-v1").unknownSources).toBe(1);
        expect(ledger.record(1, "bastion-feast", 0, 0)).toBeUndefined();
    });
    it("stary trace ma jawny brak danych, a nie udawane zero; checkpoint kończy się na ostatnim snapshotcie", () => {
        expect(analyzeSynergyDiagnostics([], "old")).toMatchObject({ supported: false, errors: [] });
        expect(analyzeSynergyDiagnostics([], "prd-012-m156-v1").errors).not.toEqual([]);
        const snapshot = { synergies: { enabled: false, counters: {}, peaks: { burns: 0, trails: 0, spores: 0 }, damageBySource: {} } };
        const pendingHit = new OutgoingDamageLedger().record(1, "leviathan-direct", 10, 5);
        expect(analyzeSynergyDiagnostics([event(1, "snapshot", snapshot), event(2, "enemy-damage", pendingHit)], "prd-012-m156-v1").errors).toEqual([]);
    });
});
