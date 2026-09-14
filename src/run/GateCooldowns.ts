import { getInfernalArtilleryProfile } from "../combat/InfernalArtillery";
import { getChainsOfDamnationProfile } from "../combat/ChainsOfDamnation";
import { getInfernalPulseProfile } from "../combat/InfernalPulse";
import { getMawBeneathGateProfile } from "../combat/MawBeneathGate";
import type { GateUpgradeId, GateUpgradeRank } from "../progression/GateUpgrades";

export interface GateCooldownCycle {
    readonly remainingMs: number;
    readonly durationMs: number;
    readonly activation: number;
}
export interface GateCooldownSnapshot extends GateCooldownCycle {
    readonly id: GateUpgradeId;
    readonly effectiveCooldownMs: number;
}
const profiles = {
    infernal_artillery: getInfernalArtilleryProfile,
    chains_of_damnation: getChainsOfDamnationProfile,
    infernal_pulse: getInfernalPulseProfile,
    maw_beneath_gate: getMawBeneathGateProfile,
};
export function collectGateCooldowns(upgrades: Readonly<Partial<Record<GateUpgradeId, number>>>, ascended: boolean,
    cycles: Readonly<Record<keyof typeof profiles, GateCooldownCycle>>): readonly GateCooldownSnapshot[] {
    return Object.freeze(Object.entries(upgrades).flatMap(([key, rank]) => {
        if (!(key in profiles) || !rank) return [];
        const id = key as keyof typeof profiles;
        return [Object.freeze({ id, ...cycles[id], effectiveCooldownMs: profiles[id](rank as GateUpgradeRank, ascended).cooldownMs })];
    }));
}
export function visibleGateCooldowns(snapshots: readonly GateCooldownSnapshot[]): readonly GateCooldownSnapshot[] {
    return snapshots.filter(item => item.effectiveCooldownMs > 3000 && item.remainingMs > 0 && item.durationMs > 0);
}
