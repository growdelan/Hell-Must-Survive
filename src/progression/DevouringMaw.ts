import type { WorldPoint } from "../combat/Combat";
import type { TargetClass } from "../combat/TargetClassification";

export type DevourTargetClass = TargetClass;

export interface DevourTarget extends WorldPoint {
    readonly id: number;
    readonly targetClass: DevourTargetClass;
    readonly hp: number;
}

export interface DevourHit {
    readonly targetId: number;
    readonly targetClass: DevourTargetClass;
    readonly damage: number;
    readonly executed: boolean;
}

export interface DevourVictim {
    readonly targetId: number;
    readonly targetClass: DevourTargetClass;
}

export type DevourBatchSource = "devour" | "feedingTentacles";

export interface DevourBatch {
    readonly source: DevourBatchSource;
    readonly victims: readonly DevourVictim[];
}

export interface DevourProfile {
    readonly cooldownMs: number;
    readonly range: number;
    readonly halfAngleRadians: number;
    readonly maxTargets: number;
    readonly eliteDamage: number;
    readonly bossDamage: number;
}

const profiles: readonly DevourProfile[] = [
    { cooldownMs: 4800, range: 155, halfAngleRadians: 0.55, maxTargets: 1, eliteDamage: 65, bossDamage: 32 },
    { cooldownMs: 4200, range: 175, halfAngleRadians: 0.72, maxTargets: 2, eliteDamage: 90, bossDamage: 45 },
    { cooldownMs: 3200, range: 210, halfAngleRadians: 0.9, maxTargets: 3, eliteDamage: 120, bossDamage: 60 },
];

export function getDevourProfile(rank: number): DevourProfile | undefined {
    return profiles[Math.floor(rank) - 1];
}

export function resolveDevour(
    origin: WorldPoint,
    facing: WorldPoint,
    targets: readonly DevourTarget[],
    rank: number,
    rangeMultiplier = 1,
): DevourHit[] {
    const profile = getDevourProfile(rank);
    if (profile === undefined) {
        return [];
    }

    const facingLength = Math.hypot(facing.x, facing.y);
    const direction = facingLength > 0 ? { x: facing.x / facingLength, y: facing.y / facingLength } : { x: 1, y: 0 };
    const eligible = targets.flatMap((target) => {
        if (target.hp <= 0) {
            return [];
        }
        const dx = target.x - origin.x;
        const dy = target.y - origin.y;
        const distance = Math.hypot(dx, dy);
        if (distance === 0 || distance > profile.range * normalizeRangeMultiplier(rangeMultiplier)) {
            return [];
        }
        const cosine = (dx * direction.x + dy * direction.y) / distance;
        if (cosine < Math.cos(profile.halfAngleRadians)) {
            return [];
        }
        return [{ target, distance }];
    }).sort((first, second) => first.distance - second.distance || first.target.id - second.target.id);

    return eligible.slice(0, profile.maxTargets).map(({ target }) => {
        if (target.targetClass === "regular") {
            return { targetId: target.id, targetClass: target.targetClass, damage: target.hp, executed: true };
        }
        const resistantDamage = target.targetClass === "elite" ? profile.eliteDamage : profile.bossDamage;
        return {
            targetId: target.id,
            targetClass: target.targetClass,
            damage: Math.min(target.hp, resistantDamage),
            executed: false,
        };
    });
}

function normalizeRangeMultiplier(multiplier: number): number {
    return Number.isFinite(multiplier) ? Math.max(0, multiplier) : 1;
}
