export interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

export interface DamageableTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
}

export type EnemyRole = "penitent" | "crusader";
export type EnemyObjective = "gate" | "leviathan";

export interface EnemyAttack {
    readonly target: EnemyObjective;
    readonly damage: number;
}

export interface TickDamage {
    readonly leviathan: number;
    readonly gate: number;
}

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
): EnemyObjective {
    if (role === "crusader") {
        return "leviathan";
    }

    return distanceBetween(enemy, leviathan) <= blockDistance ? "leviathan" : "gate";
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
