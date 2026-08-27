import type { CorruptionStage } from "./CorruptionProgression";
import type { EnemyDeathProvenance } from "../progression/Hellspawn";

export type CorruptionKillProvenance = "standard" | "corruption-fire" | "corruption-rift"
    | "corruption-spikes" | "corruption-imp";

export interface CorruptionGrowthStageProfile {
    readonly lifetimeMs: number;
    readonly cellBudget: number;
    readonly intervalMs: number;
}

export interface CorruptionBalanceProfile {
    readonly growth: Readonly<Record<"living-hell" | "infernal-growth" | "hell-claims-all", CorruptionGrowthStageProfile>>;
    readonly crimsonStainAreaMultiplier: number;
    readonly crimsonDeathHealFraction: number;
    readonly crimsonDeathHealCooldownMs: number;
    readonly abyssalRegularSpeedMultiplier: number;
    readonly abyssalEliteSpeedMultiplier: number;
    readonly infernalImpChance: number;
    readonly crimsonLeviathanDamageMultiplier: number;
    readonly abyssalRiftIntervalMs: number;
    readonly abyssalRiftDamage: number;
    readonly abyssalRiftRadius: number;
    readonly abyssalRiftRegularPull: number;
    readonly abyssalRiftElitePull: number;
    readonly infernalSpikesIntervalMs: number;
    readonly infernalSpikesDamage: number;
    readonly infernalSpikesRange: number;
    readonly impLifetimeMs: number;
    readonly impDamage: number;
    readonly impAttackCooldownMs: number;
}

export const corruptionBalanceProfile: CorruptionBalanceProfile = Object.freeze({
    growth: Object.freeze({
        "living-hell": Object.freeze({ lifetimeMs: 6_000, cellBudget: 14, intervalMs: 320 }),
        "infernal-growth": Object.freeze({ lifetimeMs: 7_500, cellBudget: 22, intervalMs: 300 }),
        "hell-claims-all": Object.freeze({ lifetimeMs: 9_000, cellBudget: 36, intervalMs: 240 }),
    }),
    crimsonStainAreaMultiplier: 1.30,
    crimsonDeathHealFraction: 0.0035,
    crimsonDeathHealCooldownMs: 750,
    abyssalRegularSpeedMultiplier: 0.88,
    abyssalEliteSpeedMultiplier: 0.94,
    infernalImpChance: 0.15,
    crimsonLeviathanDamageMultiplier: 0.88,
    abyssalRiftIntervalMs: 3_000,
    abyssalRiftDamage: 40,
    abyssalRiftRadius: 140,
    abyssalRiftRegularPull: 60,
    abyssalRiftElitePull: 20,
    infernalSpikesIntervalMs: 2_500,
    infernalSpikesDamage: 32,
    infernalSpikesRange: 90,
    impLifetimeMs: 8_000,
    impDamage: 24,
    impAttackCooldownMs: 900,
});

export function getGrowthProfile(stage: CorruptionStage): CorruptionGrowthStageProfile | undefined {
    if (stage === "living-hell" || stage === "infernal-growth" || stage === "hell-claims-all") {
        return corruptionBalanceProfile.growth[stage];
    }
    return undefined;
}

export function isSecondaryCorruptionKill(provenance: CorruptionKillProvenance): boolean {
    return provenance !== "standard";
}

export function toCorruptionOffenseDeathProvenance(
    kind: "rift" | "spikes",
): Extract<EnemyDeathProvenance, "corruptionRift" | "corruptionSpikes"> {
    return kind === "rift" ? "corruptionRift" : "corruptionSpikes";
}

export function toCorruptionKillProvenance(provenance: EnemyDeathProvenance): CorruptionKillProvenance {
    switch (provenance) {
        case "corruptionFire": return "corruption-fire";
        case "corruptionImp": return "corruption-imp";
        case "corruptionRift": return "corruption-rift";
        case "corruptionSpikes": return "corruption-spikes";
        default: return "standard";
    }
}
