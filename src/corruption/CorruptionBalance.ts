import type { CorruptionStage } from "./CorruptionProgression";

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
    readonly impLifetimeMs: number;
    readonly impDamage: number;
    readonly impAttackCooldownMs: number;
    readonly impLimit: Readonly<Record<"desktop" | "mobile", number>>;
}

export const corruptionBalanceProfile: CorruptionBalanceProfile = Object.freeze({
    growth: Object.freeze({
        "living-hell": Object.freeze({ lifetimeMs: 6_000, cellBudget: 14, intervalMs: 320 }),
        "infernal-growth": Object.freeze({ lifetimeMs: 6_000, cellBudget: 14, intervalMs: 320 }),
        "hell-claims-all": Object.freeze({ lifetimeMs: 6_000, cellBudget: 14, intervalMs: 320 }),
    }),
    crimsonStainAreaMultiplier: 1.35,
    crimsonDeathHealFraction: 0.005,
    crimsonDeathHealCooldownMs: 500,
    abyssalRegularSpeedMultiplier: 0.88,
    abyssalEliteSpeedMultiplier: 0.94,
    infernalImpChance: 0.15,
    impLifetimeMs: 8_000,
    impDamage: 24,
    impAttackCooldownMs: 900,
    impLimit: Object.freeze({ desktop: 6, mobile: 4 }),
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
