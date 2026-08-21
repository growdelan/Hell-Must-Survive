import type { EnemyRole, WorldPoint } from "../combat/Combat";

export type DevourTargetClass = "regular" | "elite" | "boss";

export interface DevourTarget extends WorldPoint {
    readonly id: number;
    readonly targetClass: DevourTargetClass;
    readonly hp: number;
}

export interface DevourHit {
    readonly targetId: number;
    readonly damage: number;
    readonly executed: boolean;
}

export interface DevourProfile {
    readonly cooldownMs: number;
    readonly range: number;
    readonly halfAngleRadians: number;
    readonly maxTargets: number;
    readonly eliteDamage: number;
}

export function getDevourTargetClass(_role: EnemyRole): DevourTargetClass {
    return "regular";
}

const profiles: readonly DevourProfile[] = [
    { cooldownMs: 5200, range: 190, halfAngleRadians: 0.55, maxTargets: 1, eliteDamage: 65 },
    { cooldownMs: 4200, range: 235, halfAngleRadians: 0.72, maxTargets: 2, eliteDamage: 90 },
    { cooldownMs: 3200, range: 285, halfAngleRadians: 0.9, maxTargets: 3, eliteDamage: 120 },
];

export function getDevourProfile(rank: number): DevourProfile | undefined {
    return profiles[Math.floor(rank) - 1];
}

export function resolveDevour(
    origin: WorldPoint,
    facing: WorldPoint,
    targets: readonly DevourTarget[],
    rank: number,
): DevourHit[] {
    const profile = getDevourProfile(rank);
    if (profile === undefined) {
        return [];
    }

    const facingLength = Math.hypot(facing.x, facing.y);
    const direction = facingLength > 0 ? { x: facing.x / facingLength, y: facing.y / facingLength } : { x: 1, y: 0 };
    const eligible = targets.flatMap((target) => {
        if (target.hp <= 0 || target.targetClass === "boss") {
            return [];
        }
        const dx = target.x - origin.x;
        const dy = target.y - origin.y;
        const distance = Math.hypot(dx, dy);
        if (distance === 0 || distance > profile.range) {
            return [];
        }
        const cosine = (dx * direction.x + dy * direction.y) / distance;
        if (cosine < Math.cos(profile.halfAngleRadians)) {
            return [];
        }
        return [{ target, distance }];
    }).sort((first, second) => first.distance - second.distance || first.target.id - second.target.id);

    return eligible.slice(0, profile.maxTargets).map(({ target }) => target.targetClass === "regular"
        ? { targetId: target.id, damage: target.hp, executed: true }
        : { targetId: target.id, damage: profile.eliteDamage, executed: false });
}
