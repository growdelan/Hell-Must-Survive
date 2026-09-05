import type { WorldPoint } from "../combat/Combat";
import type { DevourTarget, DevourTargetClass } from "./DevouringMaw";

export const abyssAwakeningThreshold = 4;
export const abyssAscendantThreshold = 10;
export const beneathAllThingsCooldownMs = 7000;
export const beneathAllThingsAcquisitionRange = 420;
export const beneathAllThingsRadius = 140;

export interface AbyssRanks {
    readonly grasp: number;
    readonly manyArmed: number;
    readonly drag: number;
    readonly reach: number;
    readonly eyes: number;
}

export interface TentacleProfile {
    readonly damage: number;
    readonly cooldownMs: number;
    readonly range: number;
    readonly tentacleCount: number;
    readonly independentTargetCount: number;
    readonly pullDistance: number;
    readonly pullTargetCount: number;
}

export interface TentacleHit {
    readonly targetId: number;
    readonly targetClass: DevourTargetClass;
    readonly damage: number;
    readonly strikeCount: number;
    readonly pull: WorldPoint;
}

export interface BeneathAllThingsResolution {
    readonly center?: WorldPoint;
    readonly hits: readonly TentacleHit[];
}

export interface AbyssVisualState {
    readonly graspRank: number;
    readonly armsRank: number;
    readonly reachRank: number;
    readonly eyesRank: number;
    readonly awakened: boolean;
    readonly ascendant: boolean;
}

export interface AbyssVisualProfile {
    readonly limbCount: number;
    readonly limbLength: number;
    readonly eyeCount: number;
}

const graspDamage = [36, 46, 58] as const;
const graspCooldownMs = [1850, 1580, 1350] as const;
const tentacleBaseRange = 210;
const reachDistance = [0, 70, 140, 210] as const;
const pullDistance = [0, 34, 50, 68] as const;

export function getTentacleProfile(ranks: AbyssRanks, empowered = false): TentacleProfile | undefined {
    const graspRank = clampRank(ranks.grasp);
    if (graspRank === 0) {
        return undefined;
    }
    const armRank = clampRank(ranks.manyArmed);
    const dragRank = clampRank(ranks.drag);
    const eyesRank = clampRank(ranks.eyes);
    const tentacleCount = 1 + armRank + (empowered ? 2 : 0);
    return {
        damage: graspDamage[graspRank - 1]!,
        cooldownMs: Math.round(graspCooldownMs[graspRank - 1]! * (1 - eyesRank * 0.07)),
        range: (tentacleBaseRange + reachDistance[clampRank(ranks.reach)]!) * (empowered ? 1.2 : 1),
        tentacleCount,
        independentTargetCount: Math.min(tentacleCount, Math.max(1, armRank) + eyesRank),
        pullDistance: pullDistance[dragRank]!,
        pullTargetCount: dragRank === 0 ? 0 : Math.min(tentacleCount, dragRank + 1),
    };
}

export function getAbyssVisualProfile(state: AbyssVisualState): AbyssVisualProfile {
    const graspRank = clampRank(state.graspRank);
    const armsRank = clampRank(state.armsRank);
    const reachRank = clampRank(state.reachRank);
    const eyesRank = clampRank(state.eyesRank);
    const transformed = state.awakened || state.ascendant;
    const attackLimbs = graspRank > 0 ? 1 + armsRank : armsRank;
    return {
        limbCount: attackLimbs + (transformed ? 2 : 0),
        limbLength: 92 + reachRank * 22 + (state.ascendant ? 34 : 0),
        eyeCount: eyesRank * 2 + (transformed ? 3 : 0) + (state.ascendant ? 4 : 0),
    };
}

export function resolveTentacleAttack(
    origin: WorldPoint,
    targets: readonly DevourTarget[],
    ranks: AbyssRanks,
    rangeMultiplier = 1,
    empowered = false,
): TentacleHit[] {
    const profile = getTentacleProfile(ranks, empowered);
    if (profile === undefined) {
        return [];
    }

    const legalTargets = targets
        .filter((target) => target.hp > 0)
        .flatMap((target) => {
            const distanceSquared = (target.x - origin.x) ** 2 + (target.y - origin.y) ** 2;
            return distanceSquared <= (profile.range * normalizeRangeMultiplier(rangeMultiplier)) ** 2
                ? [{ target, distanceSquared }]
                : [];
        })
        .sort((first, second) => first.distanceSquared - second.distanceSquared || first.target.id - second.target.id);
    if (legalTargets.length === 0) {
        return [];
    }

    const assignments = new Map<number, { target: DevourTarget; strikes: number }>();
    const distinctCount = Math.min(profile.independentTargetCount, profile.tentacleCount, legalTargets.length);
    for (let index = 0; index < distinctCount; index += 1) {
        const target = legalTargets[index]!.target;
        assignments.set(target.id, { target, strikes: 1 });
    }

    let remainingTentacles = profile.tentacleCount - distinctCount;
    while (remainingTentacles > 0) {
        let candidate: (typeof legalTargets)[number] | undefined;
        let bestEffectiveDamage = 0;
        for (const legalTarget of legalTargets) {
            const target = legalTarget.target;
            const assignedStrikes = assignments.get(target.id)?.strikes ?? 0;
            const assignedDamage = getTentacleDamage(profile.damage, assignedStrikes, target.targetClass);
            const nextDamage = getTentacleDamage(profile.damage, assignedStrikes + 1, target.targetClass) - assignedDamage;
            const effectiveDamage = Math.min(nextDamage, Math.max(0, target.hp - assignedDamage));
            if (effectiveDamage > bestEffectiveDamage) {
                candidate = legalTarget;
                bestEffectiveDamage = effectiveDamage;
            }
        }
        if (candidate === undefined) {
            break;
        }
        const assignment = assignments.get(candidate.target.id);
        assignments.set(candidate.target.id, {
            target: candidate.target,
            strikes: (assignment?.strikes ?? 0) + 1,
        });
        remainingTentacles -= 1;
    }

    let pullSlots = profile.pullTargetCount;
    return [...assignments.values()].map(({ target, strikes }) => {
        const canPull = pullSlots > 0 && profile.pullDistance > 0 && target.targetClass !== "boss";
        if (canPull) {
            pullSlots -= 1;
        }
        return {
            targetId: target.id,
            targetClass: target.targetClass,
            damage: Math.min(target.hp, getTentacleDamage(profile.damage, strikes, target.targetClass)),
            strikeCount: strikes,
            pull: canPull
                ? displacementTowards(target, origin, profile.pullDistance * pullResistance(target.targetClass))
                : { x: 0, y: 0 },
        };
    });
}

export function resolveBeneathAllThings(
    origin: WorldPoint,
    targets: readonly DevourTarget[],
    rangeMultiplier = 1,
): BeneathAllThingsResolution {
    const multiplier = normalizeRangeMultiplier(rangeMultiplier);
    const alive = targets.filter((target) => target.hp > 0
        && distanceSquared(origin, target) <= (beneathAllThingsAcquisitionRange * multiplier) ** 2);
    if (alive.length === 0) {
        return { hits: [] };
    }
    const center = alive.reduce((best, candidate) => {
        const count = alive.reduce((total, target) => total
            + (distanceSquared(candidate, target) <= (beneathAllThingsRadius * multiplier) ** 2 ? 1 : 0), 0);
        return count > best.count || (count === best.count && candidate.id < best.target.id)
            ? { target: candidate, count }
            : best;
    }, { target: alive[0]!, count: 0 }).target;
    const damage: Readonly<Record<DevourTargetClass, number>> = { regular: 160, elite: 210, boss: 120 };

    const hits = alive
        .filter((target) => distanceSquared(center, target) <= (beneathAllThingsRadius * multiplier) ** 2)
        .sort((first, second) => distanceSquared(center, first) - distanceSquared(center, second) || first.id - second.id)
        .slice(0, 8)
        .map((target) => ({
            targetId: target.id,
            targetClass: target.targetClass,
            damage: Math.min(target.hp, damage[target.targetClass]),
            strikeCount: 1,
            pull: target.targetClass === "boss"
                ? { x: 0, y: 0 }
                : displacementTowards(target, center, 105 * pullResistance(target.targetClass)),
        }));
    return { center: { x: center.x, y: center.y }, hits };
}

function pullResistance(targetClass: DevourTargetClass): number {
    return targetClass === "regular" ? 1 : targetClass === "elite" ? 0.3 : 0;
}

function getTentacleDamage(baseDamage: number, strikeCount: number, targetClass: DevourTargetClass): number {
    if (strikeCount <= 0) {
        return 0;
    }
    return targetClass === "boss"
        ? baseDamage * (1 + (strikeCount - 1) * 0.4)
        : baseDamage * strikeCount;
}

function displacementTowards(origin: WorldPoint, target: WorldPoint, distance: number): WorldPoint {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const length = Math.hypot(dx, dy);
    if (length === 0 || distance <= 0) {
        return { x: 0, y: 0 };
    }
    const appliedDistance = Math.min(distance, length);
    return { x: dx / length * appliedDistance, y: dy / length * appliedDistance };
}

function distanceSquared(first: WorldPoint, second: WorldPoint): number {
    return (first.x - second.x) ** 2 + (first.y - second.y) ** 2;
}

function clampRank(rank: number): number {
    return Math.max(0, Math.min(3, Math.floor(Number.isFinite(rank) ? rank : 0)));
}

function normalizeRangeMultiplier(multiplier: number): number {
    return Number.isFinite(multiplier) ? Math.max(0, multiplier) : 1;
}
