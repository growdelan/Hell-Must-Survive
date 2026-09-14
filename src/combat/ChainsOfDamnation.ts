import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit } from "./GateDamage";
import type { GateBounds } from "./LateEnemyBehaviors";

export interface ChainsOfDamnationTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly collisionRadius: number;
    readonly isGateAttacker: boolean;
    readonly isElite: boolean;
    readonly isBoss: boolean;
}

export interface ChainsOfDamnationProfile {
    readonly cooldownMs: number;
    readonly radius: number;
    readonly maxTargets: 1 | 2 | 3;
    readonly rawDamage: number;
    readonly regularPullPx: number;
    readonly elitePullPx: number;
    readonly regularSpeedMultiplier: number;
    readonly eliteSpeedMultiplier: number;
    readonly slowDurationMs: number;
}

export interface ChainsWorldBounds {
    readonly left: number;
    readonly right: number;
    readonly top: number;
    readonly bottom: number;
}

export interface ChainsOfDamnationHit extends GateDamageHit {
    readonly kind: "chains";
}

export interface ChainsOfDamnationEffect {
    readonly targetId: number;
    readonly from: WorldPoint;
    readonly to: WorldPoint;
    readonly pullDistance: number;
    readonly speedMultiplier: number;
    readonly slowDurationMs: number;
    readonly hit: ChainsOfDamnationHit;
}

export interface ChainsSlowState {
    readonly speedMultiplier: number;
    readonly remainingMs: number;
}

export function refreshChainsSlow(
    current: ChainsSlowState,
    speedMultiplier: number,
    durationMs: number,
): ChainsSlowState {
    if (!Number.isFinite(durationMs) || durationMs <= 0) {
        return current;
    }
    const normalizedMultiplier = Number.isFinite(speedMultiplier)
        ? Math.max(0, Math.min(1, speedMultiplier))
        : 1;
    return {
        speedMultiplier: current.remainingMs > 0
            ? Math.min(current.speedMultiplier, normalizedMultiplier)
            : normalizedMultiplier,
        remainingMs: durationMs,
    };
}

export function getChainsOfDamnationProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): ChainsOfDamnationProfile {
    const definition = getGateUpgradeDefinition("chains_of_damnation");
    const parameters = definition.ranks[rank - 1].parameters;
    return {
        ...parameters,
        maxTargets: parameters.maxTargets as 1 | 2 | 3,
        regularSpeedMultiplier: ascended ? definition.ascended.parameters.regularSpeedMultiplier : 1,
        eliteSpeedMultiplier: ascended ? definition.ascended.parameters.eliteSpeedMultiplier : 1,
        slowDurationMs: ascended ? definition.ascended.parameters.slowDurationMs : 0,
    };
}

export function selectChainsOfDamnationTargets(
    origin: WorldPoint,
    radius: number,
    targets: readonly ChainsOfDamnationTarget[],
    maxTargets: number,
): readonly ChainsOfDamnationTarget[] {
    return targets
        .filter((target) => target.hp > 0 && Math.hypot(target.x - origin.x, target.y - origin.y) <= radius)
        .sort((left, right) => Number(right.isGateAttacker) - Number(left.isGateAttacker)
            || Math.hypot(left.x - origin.x, left.y - origin.y)
                - Math.hypot(right.x - origin.x, right.y - origin.y)
            || left.id - right.id)
        .slice(0, Math.max(0, Math.floor(maxTargets)));
}

export function resolveChainsPullDestination(
    target: WorldPoint,
    requestedDistance: number,
    collisionRadius: number,
    gate: GateBounds,
    world: ChainsWorldBounds,
): WorldPoint {
    const safeRadius = Math.max(0, collisionRadius);
    const expanded = {
        left: gate.x - gate.width / 2 - safeRadius,
        right: gate.x + gate.width / 2 + safeRadius,
        top: gate.y - gate.height / 2 - safeRadius,
        bottom: gate.y + gate.height / 2 + safeRadius,
    };
    const startsInsideGate = target.x > expanded.left && target.x < expanded.right
        && target.y > expanded.top && target.y < expanded.bottom;
    const gateEdge = nearestPointOnRectangleBoundary(target, expanded);
    const dx = gateEdge.x - target.x;
    const dy = gateEdge.y - target.y;
    const distanceToEdge = Math.hypot(dx, dy);
    const pullDistance = Math.min(Math.max(0, requestedDistance), distanceToEdge);
    const destination = startsInsideGate
        ? gateEdge
        : distanceToEdge > 0
        ? { x: target.x + dx / distanceToEdge * pullDistance, y: target.y + dy / distanceToEdge * pullDistance }
        : gateEdge;
    return {
        x: Math.max(world.left + safeRadius, Math.min(world.right - safeRadius, destination.x)),
        y: Math.max(world.top + safeRadius, Math.min(world.bottom - safeRadius, destination.y)),
    };
}

export class ChainsOfDamnationRuntime {
    private cycleDurationMs = 0;
    private activation = 0;

    public getCooldownSnapshot(): Readonly<{ remainingMs: number; durationMs: number; activation: number }> {
        return Object.freeze({ remainingMs: this.cooldownRemainingMs, durationMs: this.cycleDurationMs, activation: this.activation });
    }
    private cooldownRemainingMs = 0;
    private enemiesPulled = 0;

    public reset(): void {
        this.cycleDurationMs = 0;
        this.activation = 0;
        this.cooldownRemainingMs = 0;
        this.enemiesPulled = 0;
    }

    public advance(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        gate: GateBounds,
        world: ChainsWorldBounds,
        targets: readonly ChainsOfDamnationTarget[],
    ): readonly ChainsOfDamnationEffect[] {
        if (!active) {
            return [];
        }
        if (rank === 0) {
            this.cooldownRemainingMs = 0;
            return [];
        }
        const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - safeDeltaMs);
        if (this.cooldownRemainingMs > 0) {
            return [];
        }

        const profile = getChainsOfDamnationProfile(rank, ascended);
        const selected = selectChainsOfDamnationTargets(gate, profile.radius, targets, profile.maxTargets);
        if (selected.length === 0) {
            return [];
        }
        this.cooldownRemainingMs = profile.cooldownMs;
        this.cycleDurationMs = profile.cooldownMs;
        this.activation += 1;
        return selected.map((target) => {
            const requestedPull = target.isBoss ? 0 : target.isElite ? profile.elitePullPx : profile.regularPullPx;
            const to = resolveChainsPullDestination(target, requestedPull, target.collisionRadius, gate, world);
            const pullDistance = target.isBoss ? 0 : Math.hypot(to.x - target.x, to.y - target.y);
            return {
                targetId: target.id,
                from: nearestPointOnRectangleBoundary(target, {
                    left: gate.x - gate.width / 2,
                    right: gate.x + gate.width / 2,
                    top: gate.y - gate.height / 2,
                    bottom: gate.y + gate.height / 2,
                }),
                to: target.isBoss ? { x: target.x, y: target.y } : to,
                pullDistance,
                speedMultiplier: target.isBoss || !ascended
                    ? 1
                    : target.isElite ? profile.eliteSpeedMultiplier : profile.regularSpeedMultiplier,
                slowDurationMs: target.isBoss || !ascended ? 0 : profile.slowDurationMs,
                hit: {
                    targetId: target.id,
                    damage: profile.rawDamage,
                    source: DamageSource.GateUpgrade,
                    sourceId: "gate_chains",
                    kind: "chains",
                },
            };
        });
    }

    public getEnemiesPulled(): number {
        return this.enemiesPulled;
    }

    public recordPull(): void {
        this.enemiesPulled += 1;
    }
}

function nearestPointOnRectangleBoundary(
    point: WorldPoint,
    bounds: ChainsWorldBounds,
): WorldPoint {
    const insideX = point.x >= bounds.left && point.x <= bounds.right;
    const insideY = point.y >= bounds.top && point.y <= bounds.bottom;
    if (!insideX || !insideY) {
        return {
            x: Math.max(bounds.left, Math.min(bounds.right, point.x)),
            y: Math.max(bounds.top, Math.min(bounds.bottom, point.y)),
        };
    }
    const edges = [
        { distance: point.x - bounds.left, point: { x: bounds.left, y: point.y } },
        { distance: bounds.right - point.x, point: { x: bounds.right, y: point.y } },
        { distance: point.y - bounds.top, point: { x: point.x, y: bounds.top } },
        { distance: bounds.bottom - point.y, point: { x: point.x, y: bounds.bottom } },
    ];
    return edges.reduce((best, candidate) => candidate.distance < best.distance ? candidate : best).point;
}
