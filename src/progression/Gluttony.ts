import type { DevourHit, DevourTarget, DevourTargetClass } from "./DevouringMaw";
import type { WorldPoint } from "../combat/Combat";

export const gluttonyAwakeningThreshold = 4;
export const gluttonyAscendantThreshold = 10;
export const endlessMawCooldownMs = 4800;
export const endlessMawRadius = 260;
export const bottomlessDevourThreshold = 6;

export type DevourAttackMode = "none" | "devour" | "endlessMaw";

export interface RuptureProfile {
    readonly radius: number;
    readonly damage: number;
    readonly corruptionRadius: number;
}

export interface SecondMouthProfile {
    readonly cooldownMs: number;
    readonly range: number;
    readonly maxTargets: number;
    readonly damage: number;
}

export interface CorruptionPlacementRequest extends WorldPoint {
    readonly radius: number;
    readonly source: "ruptured-belly";
}

const feastHealing = [12, 20, 30] as const;
const bottomlessMaxHpGain = [16, 24, 32] as const;
const bottomlessMaxHpCap = [120, 210, 300] as const;
const ruptureProfiles: readonly RuptureProfile[] = [
    { radius: 90, damage: 34, corruptionRadius: 0 },
    { radius: 120, damage: 52, corruptionRadius: 0 },
    { radius: 150, damage: 76, corruptionRadius: 150 },
];
const secondMouthProfiles: readonly SecondMouthProfile[] = [
    { cooldownMs: 3300, range: 145, maxTargets: 1, damage: 42 },
    { cooldownMs: 2800, range: 155, maxTargets: 1, damage: 48 },
    { cooldownMs: 2100, range: 185, maxTargets: 2, damage: 62 },
];

export function getFeastHealing(rank: number, targetClass: DevourTargetClass): number {
    const base = feastHealing[Math.floor(rank) - 1] ?? 0;
    return targetClass === "elite" ? base * 2 : targetClass === "boss" ? base * 3 : base;
}

export function getBottomlessMaxHpGain(rank: number): number {
    return bottomlessMaxHpGain[Math.floor(rank) - 1] ?? 0;
}

export function getBottomlessMaxHpCap(rank: number): number {
    return bottomlessMaxHpCap[Math.floor(rank) - 1] ?? 0;
}

export function getRuptureProfile(rank: number): RuptureProfile | undefined {
    return ruptureProfiles[Math.floor(rank) - 1];
}

export function getRuptureBatchDamage(baseDamage: number, victimCount: number): number {
    const additionalVictims = Math.min(3, Math.max(0, Math.floor(victimCount) - 1));
    return baseDamage * (1 + additionalVictims * 0.15);
}

export function getSecondMouthProfile(rank: number): SecondMouthProfile | undefined {
    return secondMouthProfiles[Math.floor(rank) - 1];
}

export function createRuptureCorruptionRequest(origin: WorldPoint, rank: number): CorruptionPlacementRequest | undefined {
    const radius = getRuptureProfile(rank)?.corruptionRadius ?? 0;
    return radius > 0 ? { x: origin.x, y: origin.y, radius, source: "ruptured-belly" } : undefined;
}

export function resolveRadialDamage(
    origin: WorldPoint,
    targets: readonly DevourTarget[],
    radius: number,
    damage: number,
): DevourHit[] {
    return targets
        .filter((target) => target.hp > 0 && Math.hypot(target.x - origin.x, target.y - origin.y) <= radius)
        .map((target) => ({
            targetId: target.id,
            targetClass: target.targetClass,
            damage: Math.min(target.hp, damage),
            executed: false,
        }));
}

export function resolveSecondMouth(
    origin: WorldPoint,
    facing: WorldPoint,
    targets: readonly DevourTarget[],
    rank: number,
    rangeMultiplier = 1,
): DevourHit[] {
    const profile = getSecondMouthProfile(rank);
    if (profile === undefined) {
        return [];
    }
    const facingLength = Math.hypot(facing.x, facing.y) || 1;
    const rear = { x: -facing.x / facingLength, y: -facing.y / facingLength };
    return targets
        .filter((target) => target.hp > 0)
        .flatMap((target) => {
            const dx = target.x - origin.x;
            const dy = target.y - origin.y;
            const distance = Math.hypot(dx, dy);
            if (distance === 0 || distance > profile.range * normalizeRangeMultiplier(rangeMultiplier)
                || (dx * rear.x + dy * rear.y) / distance < 0.15) {
                return [];
            }
            return [{ target, distance }];
        })
        .sort((first, second) => first.distance - second.distance || first.target.id - second.target.id)
        .slice(0, profile.maxTargets)
        .map(({ target }) => ({
            targetId: target.id,
            targetClass: target.targetClass,
            damage: Math.min(target.hp, profile.damage),
            executed: false,
        }));
}

export function isEndlessMawAttack(devourAttackNumber: number): boolean {
    return devourAttackNumber > 0 && devourAttackNumber % 4 === 0;
}

export function getDevourAttackMode(rank: number, hasEndlessMaw: boolean, devourAttackNumber: number): DevourAttackMode {
    if (hasEndlessMaw && (rank <= 0 || isEndlessMawAttack(devourAttackNumber))) {
        return "endlessMaw";
    }
    return rank > 0 ? "devour" : "none";
}

export function resolveEndlessMaw(
    origin: WorldPoint,
    targets: readonly DevourTarget[],
    rangeMultiplier = 1,
): DevourHit[] {
    const damageByClass: Readonly<Record<DevourTargetClass, number>> = {
        regular: Number.POSITIVE_INFINITY,
        elite: 280,
        boss: 160,
    };
    return targets
        .filter((target) => target.hp > 0
            && Math.hypot(target.x - origin.x, target.y - origin.y)
                <= endlessMawRadius * normalizeRangeMultiplier(rangeMultiplier))
        .sort((first, second) => {
            const firstDistance = Math.hypot(first.x - origin.x, first.y - origin.y);
            const secondDistance = Math.hypot(second.x - origin.x, second.y - origin.y);
            return firstDistance - secondDistance || first.id - second.id;
        })
        .slice(0, 8)
        .map((target) => ({
            targetId: target.id,
            targetClass: target.targetClass,
            damage: Math.min(target.hp, damageByClass[target.targetClass]),
            executed: target.targetClass === "regular",
        }));
}

function normalizeRangeMultiplier(multiplier: number): number {
    return Number.isFinite(multiplier) ? Math.max(0, multiplier) : 1;
}
