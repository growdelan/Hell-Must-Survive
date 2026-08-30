export interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

export interface DamageableTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
}

export type EnemyRole = "penitent" | "crusader" | "longbowman" | "templar"
    | "priest" | "exorcist" | "paladin" | "siege-engine";
export type EnemyObjective = "gate" | "leviathan";

export interface EnemyTargetContext {
    readonly leviathanInContact: boolean;
}

export interface WorldBounds {
    readonly left: number;
    readonly right: number;
    readonly top: number;
    readonly bottom: number;
}

export interface EnemyAttack {
    readonly target: EnemyObjective;
    readonly damage: number;
    readonly attackerId?: number;
    readonly sourceKind?: "melee" | "ranged" | "projectile" | "zone" | "siege-impact";
    readonly attackId?: string;
    readonly role?: EnemyRole;
    readonly phaseId?: string;
    readonly groupKind?: string;
}

export interface TickDamage {
    readonly leviathan: number;
    readonly gate: number;
}

export const leviathanAttackRange = 200;

export function applyDamage(currentHp: number, damage: number): number {
    if (!Number.isFinite(damage) || damage <= 0) {
        return Math.max(0, currentHp);
    }

    return Math.max(0, currentHp - damage);
}

export function selectNearestLegalTarget<T extends DamageableTarget>(
    origin: WorldPoint,
    targets: readonly T[],
    range: number,
): T | undefined {
    let nearest: T | undefined;
    let nearestDistanceSquared = range * range;

    for (const target of targets) {
        if (target.hp <= 0) {
            continue;
        }

        const distanceSquared = (target.x - origin.x) ** 2 + (target.y - origin.y) ** 2;
        if (
            distanceSquared <= nearestDistanceSquared &&
            (nearest === undefined || distanceSquared < nearestDistanceSquared || target.id < nearest.id)
        ) {
            nearest = target;
            nearestDistanceSquared = distanceSquared;
        }
    }

    return nearest;
}

export function chooseEnemyObjective(
    role: EnemyRole,
    enemy: WorldPoint,
    leviathan: WorldPoint,
    blockDistance: number,
    context: EnemyTargetContext = { leviathanInContact: true },
): EnemyObjective {
    if (role === "siege-engine") {
        return "gate";
    }
    if (role === "longbowman") {
        return context.leviathanInContact ? "leviathan" : "gate";
    }
    if (role !== "penitent") {
        return "leviathan";
    }

    return distanceBetween(enemy, leviathan) <= blockDistance ? "leviathan" : "gate";
}

export function rangedMovementTowardsBand(
    origin: WorldPoint,
    target: WorldPoint,
    minimumDistance: number,
    maximumDistance: number,
    speed: number,
    bounds?: WorldBounds,
    margin = 0,
): WorldPoint {
    const distance = distanceBetween(origin, target);
    let velocity: WorldPoint;
    if (distance < minimumDistance) {
        velocity = velocityTowardsTarget(target, origin, speed);
    } else if (distance > maximumDistance) {
        velocity = velocityTowardsTarget(origin, target, speed);
    } else {
        velocity = { x: 0, y: 0 };
    }
    if (bounds === undefined) {
        return velocity;
    }
    return {
        x: (origin.x <= bounds.left + margin && velocity.x < 0)
            || (origin.x >= bounds.right - margin && velocity.x > 0) ? 0 : velocity.x,
        y: (origin.y <= bounds.top + margin && velocity.y < 0)
            || (origin.y >= bounds.bottom - margin && velocity.y > 0) ? 0 : velocity.y,
    };
}

export function distanceBetween(first: WorldPoint, second: WorldPoint): number {
    return Math.hypot(first.x - second.x, first.y - second.y);
}

export function velocityTowardsTarget(origin: WorldPoint, target: WorldPoint, speed: number): WorldPoint {
    const distance = distanceBetween(origin, target);
    if (distance === 0 || speed <= 0) {
        return { x: 0, y: 0 };
    }

    return {
        x: ((target.x - origin.x) / distance) * speed,
        y: ((target.y - origin.y) / distance) * speed,
    };
}

export function collectTickDamage(attacks: readonly EnemyAttack[]): TickDamage {
    let leviathan = 0;
    let gate = 0;

    for (const attack of attacks) {
        if (attack.target === "leviathan") {
            leviathan += Math.max(0, attack.damage);
        } else {
            gate += Math.max(0, attack.damage);
        }
    }

    return { leviathan, gate };
}
