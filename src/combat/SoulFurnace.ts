import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";

export const soulFurnaceHealingSourceId = "gate_soul_furnace" as const;

export interface SoulFurnaceProfile {
    readonly radius: number;
    readonly healMaxHpRatio: number;
    readonly throttleMs: number;
    readonly soulWardMaxHpRatio: number;
    readonly soulWardDecayDelayMs: number;
    readonly soulWardDecayMaxHpRatioPerSecond: number;
}

export interface SoulFurnaceDeathResolution {
    readonly sourceId: typeof soulFurnaceHealingSourceId;
    readonly triggered: boolean;
    readonly gateHp: number;
    readonly healed: number;
    readonly soulWardGained: number;
}

export interface SoulFurnaceDamageResolution {
    readonly damageToGate: number;
    readonly absorbed: number;
}

export interface SoulFurnaceSnapshot {
    readonly soulWardHp: number;
    readonly soulWardMaxHp: number;
    readonly soulFurnaceHealing: number;
    readonly soulWardAbsorbed: number;
}

export function getSoulFurnaceProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): SoulFurnaceProfile {
    const definition = getGateUpgradeDefinition("soul_furnace");
    const parameters = definition.ranks[rank - 1].parameters;
    return ascended ? {
        ...parameters,
        ...definition.ascended.parameters,
    } : parameters;
}

export class SoulFurnaceRuntime {
    private readonly resolvedDeathIds = new Set<number>();
    private lastTriggerAtMs = Number.NEGATIVE_INFINITY;
    private soulWardAgeMs = 0;
    private soulWardHp = 0;
    private soulFurnaceHealing = 0;
    private soulWardAbsorbed = 0;

    public resolveDeath(
        deathId: number,
        distanceFromGate: number,
        gateHp: number,
        gateMaxHp: number,
        activeTimeMs: number,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
    ): SoulFurnaceDeathResolution {
        const safeGateMaxHp = Number.isFinite(gateMaxHp) ? Math.max(0, gateMaxHp) : 0;
        const safeGateHp = Number.isFinite(gateHp) ? Math.max(0, Math.min(safeGateMaxHp, gateHp)) : 0;
        if (!Number.isFinite(deathId) || this.resolvedDeathIds.has(deathId)) {
            return this.emptyResolution(safeGateHp);
        }
        this.resolvedDeathIds.add(deathId);
        if (rank === 0 || safeGateMaxHp <= 0 || !Number.isFinite(distanceFromGate)
            || !Number.isFinite(activeTimeMs)) {
            return this.emptyResolution(safeGateHp);
        }

        const profile = getSoulFurnaceProfile(rank, ascended);
        if (distanceFromGate > profile.radius || activeTimeMs - this.lastTriggerAtMs < profile.throttleMs) {
            return this.emptyResolution(safeGateHp);
        }

        this.lastTriggerAtMs = activeTimeMs;
        const requestedHealing = safeGateMaxHp * profile.healMaxHpRatio;
        const healed = Math.min(requestedHealing, safeGateMaxHp - safeGateHp);
        const overheal = Math.max(0, requestedHealing - healed);
        const wardCap = safeGateMaxHp * profile.soulWardMaxHpRatio;
        const soulWardGained = Math.min(overheal, Math.max(0, wardCap - this.soulWardHp));
        this.soulFurnaceHealing += healed;
        this.soulWardHp += soulWardGained;
        if (overheal > 0 && wardCap > 0) {
            this.soulWardAgeMs = 0;
        }

        return {
            sourceId: soulFurnaceHealingSourceId,
            triggered: true,
            gateHp: safeGateHp + healed,
            healed,
            soulWardGained,
        };
    }

    public advance(
        deltaMs: number,
        active: boolean,
        gateMaxHp: number,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
    ): void {
        if (!active || rank === 0 || this.soulWardHp <= 0 || !Number.isFinite(deltaMs) || deltaMs <= 0) {
            return;
        }
        const profile = getSoulFurnaceProfile(rank, ascended);
        const previousAgeMs = this.soulWardAgeMs;
        this.soulWardAgeMs += deltaMs;
        const decayTimeMs = Math.max(0, this.soulWardAgeMs - profile.soulWardDecayDelayMs)
            - Math.max(0, previousAgeMs - profile.soulWardDecayDelayMs);
        const safeGateMaxHp = Number.isFinite(gateMaxHp) ? Math.max(0, gateMaxHp) : 0;
        const decay = safeGateMaxHp * profile.soulWardDecayMaxHpRatioPerSecond * decayTimeMs / 1_000;
        this.soulWardHp = Math.max(0, this.soulWardHp - decay);
    }

    public absorbDamage(damage: number): SoulFurnaceDamageResolution {
        if (!Number.isFinite(damage) || damage <= 0) {
            return { damageToGate: 0, absorbed: 0 };
        }
        const absorbed = Math.min(damage, this.soulWardHp);
        this.soulWardHp -= absorbed;
        this.soulWardAbsorbed += absorbed;
        return { damageToGate: damage - absorbed, absorbed };
    }

    public healFromOrgan(gateHp: number, gateMaxHp: number, ratio: number): number {
        if (![gateHp, gateMaxHp, ratio].every(Number.isFinite) || gateHp <= 0 || gateMaxHp <= 0 || ratio <= 0) return 0;
        const healed = Math.max(0, Math.min(gateMaxHp - gateHp, gateMaxHp * Math.min(0.015, ratio)));
        this.soulFurnaceHealing += healed;
        return healed;
    }

    public addBastionWard(gateHp: number, gateMaxHp: number, rank: GateUpgradeRank | 0, ascended: boolean): number {
        if (gateHp <= 0 || gateMaxHp <= 0 || rank === 0) return 0;
        const cap = gateMaxHp * Math.max(0.02, getSoulFurnaceProfile(rank, ascended).soulWardMaxHpRatio);
        const added = Math.min(gateMaxHp * 0.02, Math.max(0, cap - this.soulWardHp));
        this.soulWardHp += added;
        if (added > 0) this.soulWardAgeMs = 0;
        return added;
    }

    public getSnapshot(
        gateMaxHp: number,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        bastionActive = false,
    ): SoulFurnaceSnapshot {
        const safeGateMaxHp = Number.isFinite(gateMaxHp) ? Math.max(0, gateMaxHp) : 0;
        const soulWardMaxHp = rank === 0
            ? 0
            : safeGateMaxHp * Math.max(bastionActive ? 0.02 : 0, getSoulFurnaceProfile(rank, ascended).soulWardMaxHpRatio);
        return Object.freeze({
            soulWardHp: this.soulWardHp,
            soulWardMaxHp,
            soulFurnaceHealing: this.soulFurnaceHealing,
            soulWardAbsorbed: this.soulWardAbsorbed,
        });
    }

    private emptyResolution(gateHp: number): SoulFurnaceDeathResolution {
        return { sourceId: soulFurnaceHealingSourceId, triggered: false, gateHp, healed: 0, soulWardGained: 0 };
    }
}
