import { describe, expect, it } from "vitest";

import { DamageSource } from "../combat/GateDamage";
import { createGateRunSummary, GateRunSummaryState } from "./GateRunSummary";

describe("lokalne podsumowanie Gate Fortifications", () => {
    it("agreguje szczegółowe źródła bez dublowania i zamraża wynik", () => {
        const summary = createGateRunSummary({
            upgrades: { hellfire_moat: 2, brand_of_ruin: 1 },
            damageBySource: {
                gate_moat: 12.5,
                gate_brand_amplification: 4,
                gate_brand_explosion: 3,
                gate_artillery: 0,
            },
            soulFurnaceHealing: 14.25,
            soulWardAbsorbed: 9,
            enemiesPulled: 3,
            enemiesKnockedBack: 4,
            enemiesDevoured: 2,
            ascendedAtMs: 720_000,
            gateHpAtGabriel: 411.5,
        });

        expect(summary).toEqual({
            upgrades: { hellfire_moat: 2, brand_of_ruin: 1 },
            damageBySource: { hellfire_moat: 12.5, brand_of_ruin: 7 },
            soulFurnaceHealing: 14.25,
            soulWardAbsorbed: 9,
            enemiesPulled: 3,
            enemiesKnockedBack: 4,
            enemiesDevoured: 2,
            ascendedAtMs: 720_000,
            gateHpAtGabriel: 411.5,
        });
        expect(Object.isFrozen(summary)).toBe(true);
        expect(Object.isFrozen(summary.upgrades)).toBe(true);
        expect(Object.isFrozen(summary.damageBySource)).toBe(true);
    });

    it("normalizuje nielegalne metryki i pomija nieosiągnięte momenty", () => {
        expect(createGateRunSummary({
            upgrades: {},
            damageBySource: { gate_moat: Number.NaN },
            soulFurnaceHealing: -1,
            soulWardAbsorbed: Number.POSITIVE_INFINITY,
            enemiesPulled: 2.9,
            enemiesKnockedBack: -2,
            enemiesDevoured: Number.NaN,
            ascendedAtMs: -1,
        })).toEqual({
            upgrades: {},
            damageBySource: {},
            soulFurnaceHealing: 0,
            soulWardAbsorbed: 0,
            enemiesPulled: 2,
            enemiesKnockedBack: 0,
            enemiesDevoured: 0,
        });
    });

    it("nowy stan runu nie dziedziczy damage ani HP Gabriela", () => {
        const firstRun = new GateRunSummaryState();
        firstRun.damage.apply(100, {
            targetId: 1,
            damage: 25,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_pulse",
        }, (hp, damage) => hp - damage);
        firstRun.captureGateHpAtGabriel(400);

        const nextRun = new GateRunSummaryState();

        expect(firstRun.damage.getDamageBySource()).toEqual({ gate_pulse: 25 });
        expect(firstRun.getGateHpAtGabriel()).toBe(400);
        expect(nextRun.damage.getDamageBySource()).toEqual({});
        expect(nextRun.getGateHpAtGabriel()).toBeUndefined();
    });
});
