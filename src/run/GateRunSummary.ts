import { GateDamagePipeline, type GateDamageSourceId } from "../combat/GateDamage";
import type { GateRunSummary, GateUpgradeId, GateUpgradeRank } from "../progression/GateUpgrades";

const gateUpgradeByDamageSource: Readonly<Record<GateDamageSourceId, GateUpgradeId>> = Object.freeze({
    gate_moat: "hellfire_moat",
    gate_artillery: "infernal_artillery",
    gate_chains: "chains_of_damnation",
    gate_retaliation: "flames_of_retaliation",
    gate_pulse: "infernal_pulse",
    gate_battlements: "demonic_battlements",
    gate_maw: "maw_beneath_gate",
    gate_brand_amplification: "brand_of_ruin",
    gate_brand_explosion: "brand_of_ruin",
});

export interface GateRunSummaryInput {
    readonly upgrades: Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>;
    readonly damageBySource: Readonly<Partial<Record<GateDamageSourceId, number>>>;
    readonly soulFurnaceHealing: number;
    readonly soulWardAbsorbed: number;
    readonly enemiesPulled: number;
    readonly enemiesKnockedBack: number;
    readonly enemiesDevoured: number;
    readonly ascendedAtMs?: number;
    readonly gateHpAtGabriel?: number;
}

export class GateRunSummaryState {
    public readonly damage = new GateDamagePipeline();
    private gateHpAtGabriel: number | undefined;

    public captureGateHpAtGabriel(gateHp: number): void {
        if (this.gateHpAtGabriel === undefined && Number.isFinite(gateHp) && gateHp >= 0) {
            this.gateHpAtGabriel = gateHp;
        }
    }

    public getGateHpAtGabriel(): number | undefined {
        return this.gateHpAtGabriel;
    }
}

export function createGateRunSummary(input: GateRunSummaryInput): Readonly<GateRunSummary> {
    const damageBySource: Partial<Record<GateUpgradeId, number>> = {};
    for (const [sourceId, damage] of Object.entries(input.damageBySource)) {
        if (!Number.isFinite(damage) || damage <= 0) {
            continue;
        }
        const upgradeId = gateUpgradeByDamageSource[sourceId as GateDamageSourceId];
        damageBySource[upgradeId] = (damageBySource[upgradeId] ?? 0) + damage;
    }
    return Object.freeze({
        upgrades: Object.freeze({ ...input.upgrades }),
        damageBySource: Object.freeze(damageBySource),
        soulFurnaceHealing: normalizeMetric(input.soulFurnaceHealing),
        soulWardAbsorbed: normalizeMetric(input.soulWardAbsorbed),
        enemiesPulled: normalizeCount(input.enemiesPulled),
        enemiesKnockedBack: normalizeCount(input.enemiesKnockedBack),
        enemiesDevoured: normalizeCount(input.enemiesDevoured),
        ...(isNonNegativeFinite(input.ascendedAtMs) ? { ascendedAtMs: input.ascendedAtMs } : {}),
        ...(isNonNegativeFinite(input.gateHpAtGabriel) ? { gateHpAtGabriel: input.gateHpAtGabriel } : {}),
    });
}

function normalizeMetric(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function normalizeCount(value: number): number {
    return Math.floor(normalizeMetric(value));
}

function isNonNegativeFinite(value: number | undefined): value is number {
    return value !== undefined && Number.isFinite(value) && value >= 0;
}
