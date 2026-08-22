import type { WorldPoint } from "../combat/Combat";
import type { CorruptionBonusState, CorruptionSpecialization } from "./CorruptionProgression";

export const crimsonRegenerationPerSecond = 0.004;
export const abyssalRangeMultiplier = 1.15;
export const infernalFireDamagePerSecond = 6;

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

function positiveFinite(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
}
