import type { WorldPoint } from "../combat/Combat";
import { corruptionBalanceProfile } from "./CorruptionBalance";
import type { CorruptionBonusState, CorruptionSpecialization, CorruptionStage } from "./CorruptionProgression";

export const crimsonRegenerationPerSecond = 0.004;
export const abyssalRangeMultiplier = 1.15;
export const infernalFireDamagePerSecond = 6;

export type CorruptionEnemyClass = "regular" | "elite" | "boss";

export interface CorruptionDamageTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
}

export interface CorruptionDamage {
    readonly targetId: number;
    readonly damage: number;
}

export function getCrimsonRegeneration(
    maximumHp: number,
    deltaMs: number,
    specialization: CorruptionSpecialization | undefined,
    bonusState: CorruptionBonusState,
): number {
    if (specialization !== "crimson-dominion" || bonusState !== "active") {
        return 0;
    }
    return positiveFinite(maximumHp) * crimsonRegenerationPerSecond * positiveFinite(deltaMs) / 1000;
}

export function getDirectAttackRangeMultiplier(
    specialization: CorruptionSpecialization | undefined,
    bonusState: CorruptionBonusState,
): number {
    return specialization === "abyssal-dominion" && bonusState === "active" ? abyssalRangeMultiplier : 1;
}

export function resolveInfernalFireDamage(
    targets: readonly CorruptionDamageTarget[],
    deltaMs: number,
    specialization: CorruptionSpecialization | undefined,
    isActiveAt: (point: WorldPoint) => boolean,
): readonly CorruptionDamage[] {
    if (specialization !== "infernal-brood") {
        return [];
    }
    const damage = infernalFireDamagePerSecond * positiveFinite(deltaMs) / 1000;
    if (damage <= 0) {
        return [];
    }
    return targets.flatMap((target) => target.hp > 0 && isActiveAt(target)
        ? [{ targetId: target.id, damage: Math.min(target.hp, damage) }]
        : []);
}

export function getCrimsonStainRadiusMultiplier(
    specialization: CorruptionSpecialization | undefined,
    stage: CorruptionStage,
    active: boolean,
): number {
    return specialization === "crimson-dominion" && stageAtLeastLivingHell(stage) && active
        ? Math.sqrt(corruptionBalanceProfile.crimsonStainAreaMultiplier)
        : 1;
}

export function getCrimsonLeviathanDamageMultiplier(
    specialization: CorruptionSpecialization | undefined,
    stage: CorruptionStage,
    bonusState: CorruptionBonusState,
): number {
    return specialization === "crimson-dominion" && stageAtLeastInfernalGrowth(stage) && bonusState === "active"
        ? corruptionBalanceProfile.crimsonLeviathanDamageMultiplier
        : 1;
}

export function resolveCrimsonDeathHealing(
    maximumHp: number,
    activeTimeMs: number,
    lastHealingAtMs: number,
    specialization: CorruptionSpecialization | undefined,
    stage: CorruptionStage,
    active: boolean,
): number {
    if (specialization !== "crimson-dominion" || !stageAtLeastLivingHell(stage) || !active
        || activeTimeMs - lastHealingAtMs < corruptionBalanceProfile.crimsonDeathHealCooldownMs) {
        return 0;
    }
    return positiveFinite(maximumHp) * corruptionBalanceProfile.crimsonDeathHealFraction;
}

export function getAbyssalEnemySpeedMultiplier(
    targetClass: CorruptionEnemyClass,
    specialization: CorruptionSpecialization | undefined,
    stage: CorruptionStage,
    active: boolean,
): number {
    if (specialization !== "abyssal-dominion" || !stageAtLeastLivingHell(stage) || !active || targetClass === "boss") {
        return 1;
    }
    return targetClass === "elite"
        ? corruptionBalanceProfile.abyssalEliteSpeedMultiplier
        : corruptionBalanceProfile.abyssalRegularSpeedMultiplier;
}

export function shouldSpawnInfernalImp(
    roll: number,
    specialization: CorruptionSpecialization | undefined,
    stage: CorruptionStage,
    active: boolean,
    secondaryKill: boolean,
): boolean {
    return specialization === "infernal-brood" && stageAtLeastLivingHell(stage) && active && !secondaryKill
        && Number.isFinite(roll) && roll >= 0 && roll < corruptionBalanceProfile.infernalImpChance;
}

function stageAtLeastLivingHell(stage: CorruptionStage): boolean {
    return stage === "living-hell" || stage === "infernal-growth" || stage === "hell-claims-all";
}

function stageAtLeastInfernalGrowth(stage: CorruptionStage): boolean {
    return stage === "infernal-growth" || stage === "hell-claims-all";
}

function positiveFinite(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
}
