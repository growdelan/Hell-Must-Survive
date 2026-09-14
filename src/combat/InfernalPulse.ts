import { getProjectedPulseRadius, sweepProjectedPulse } from "./ProjectedPulse";
import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit } from "./GateDamage";
import { distanceToGateOutline, type GateBounds } from "./LateEnemyBehaviors";

export interface InfernalPulseTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly collisionRadius: number;
    readonly isElite: boolean;
    readonly isBoss: boolean;
}

export interface InfernalPulseProfile {
    readonly cooldownMs: number;
    readonly radius: number;
    readonly rawDamage: number;
    readonly regularKnockbackPx: number;
    readonly eliteKnockbackPx: number;
}

export interface InfernalPulseWorldBounds {
    readonly left: number;
    readonly right: number;
    readonly top: number;
    readonly bottom: number;
}

export interface InfernalPulseHit extends GateDamageHit {
    readonly kind: "pulse";
}

export interface InfernalPulseEffect {
    readonly targetId: number;
    readonly from: WorldPoint;
    readonly to: WorldPoint;
    readonly knockbackDistance: number;
    readonly hit: InfernalPulseHit;
}

export interface InfernalPulseEmission {
    readonly origin: WorldPoint;
    readonly obstacles?: readonly GateBounds[];
}

export interface InfernalPulseBurst {
    readonly castId: number;
    readonly emitterId: "gate" | "organ";
    readonly origin: WorldPoint;
    readonly radius: number;
    readonly effects: readonly InfernalPulseEffect[];
}

export function getInfernalPulseProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): InfernalPulseProfile {
    const definition = getGateUpgradeDefinition("infernal_pulse");
    const parameters = definition.ranks[rank - 1].parameters;
    return {
        cooldownMs: parameters.cooldownMs * (ascended ? definition.ascended.parameters.cooldownMultiplier : 1),
        radius: parameters.radius + (ascended ? definition.ascended.parameters.radiusBonus : 0),
        rawDamage: parameters.rawDamage + (ascended ? definition.ascended.parameters.rawDamageBonus : 0),
        regularKnockbackPx: parameters.regularKnockbackPx,
        eliteKnockbackPx: parameters.eliteKnockbackPx,
    };
}

export function resolveInfernalPulseDestination(
    origin: WorldPoint,
    target: WorldPoint,
    targetId: number,
    requestedDistance: number,
    collisionRadius: number,
    gate: GateBounds,
    world: InfernalPulseWorldBounds,
): WorldPoint {
    const safeRadius = Math.max(0, collisionRadius);
    const direction = getRadialDirection(origin, target, targetId);
    const desired = {
        x: target.x + direction.x * Math.max(0, requestedDistance),
        y: target.y + direction.y * Math.max(0, requestedDistance),
    };
    const expandedGate = {
        left: gate.x - gate.width / 2 - safeRadius,
        right: gate.x + gate.width / 2 + safeRadius,
        top: gate.y - gate.height / 2 - safeRadius,
        bottom: gate.y + gate.height / 2 + safeRadius,
    };
    const outsideGate = isInsideRectangle(desired, expandedGate)
        ? projectToRectangleBoundary(origin, direction, expandedGate)
        : desired;
    return {
        x: Math.max(world.left + safeRadius, Math.min(world.right - safeRadius, outsideGate.x)),
        y: Math.max(world.top + safeRadius, Math.min(world.bottom - safeRadius, outsideGate.y)),
    };
}

export class InfernalPulseRuntime {
    private cycleDurationMs = 0;
    private activation = 0;

    public getCooldownSnapshot(): Readonly<{ remainingMs: number; durationMs: number; activation: number }> {
        return Object.freeze({ remainingMs: this.cooldownRemainingMs, durationMs: this.cycleDurationMs, activation: this.activation });
    }
    private cooldownRemainingMs = 0;
    private enemiesKnockedBack = 0;
    private castId = 0;

    public getCooldownRemainingMs(): number { return this.cooldownRemainingMs; }

    public reset(): void {
        this.cycleDurationMs = 0;
        this.activation = 0;
        this.cooldownRemainingMs = 0;
        this.enemiesKnockedBack = 0;
        this.castId = 0;
    }

    public advance(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        gate: GateBounds,
        world: InfernalPulseWorldBounds,
        targets: readonly InfernalPulseTarget[],
        emission?: InfernalPulseEmission,
    ): InfernalPulseBurst | undefined {
        if (!active) {
            return undefined;
        }
        if (rank === 0) {
            this.cooldownRemainingMs = 0;
            return undefined;
        }
        const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - safeDeltaMs);
        if (this.cooldownRemainingMs > 0) {
            return undefined;
        }

        const profile = getInfernalPulseProfile(rank, ascended);
        const radius = emission === undefined ? profile.radius : getProjectedPulseRadius(gate, profile.radius);
        const selected = targets
            .filter((target) => target.hp > 0 && (emission === undefined ? distanceToGateOutline(target, gate) <= radius
                : Math.hypot(target.x - emission.origin.x, target.y - emission.origin.y) <= radius))
            .sort((left, right) => left.id - right.id);
        if (selected.length === 0) {
            return undefined;
        }
        this.cooldownRemainingMs = profile.cooldownMs;
        this.cycleDurationMs = profile.cooldownMs;
        this.activation += 1;
        return {
            castId: ++this.castId,
            emitterId: emission === undefined ? "gate" : "organ",
            origin: { ...(emission?.origin ?? gate) },
            radius,
            effects: selected.map((target) => {
                const requestedDistance = target.isBoss
                    ? 0
                    : target.isElite ? profile.eliteKnockbackPx : profile.regularKnockbackPx;
                const to = target.isBoss
                    ? { x: target.x, y: target.y }
                    : emission !== undefined ? sweepProjectedPulse(emission.origin, target, target.id, requestedDistance,
                        target.collisionRadius, gate, world, emission.obstacles)
                    : resolveInfernalPulseDestination(
                        gate,
                        target,
                        target.id,
                        requestedDistance,
                        target.collisionRadius,
                        gate,
                        world,
                    );
                return {
                    targetId: target.id,
                    from: { x: target.x, y: target.y },
                    to,
                    knockbackDistance: target.isBoss ? 0 : Math.hypot(to.x - target.x, to.y - target.y),
                    hit: {
                        targetId: target.id,
                        damage: profile.rawDamage,
                        source: DamageSource.GateUpgrade,
                        sourceId: "gate_pulse",
                        kind: "pulse",
                    },
                };
            }),
        };
    }

    public recordKnockback(): void {
        this.enemiesKnockedBack += 1;
    }

    public getEnemiesKnockedBack(): number {
        return this.enemiesKnockedBack;
    }
}

function getRadialDirection(origin: WorldPoint, target: WorldPoint, targetId: number): WorldPoint {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0) {
        return { x: dx / distance, y: dy / distance };
    }
    const angle = Math.abs(Math.floor(targetId)) % 4 * Math.PI / 2;
    return { x: Math.cos(angle), y: Math.sin(angle) };
}

function isInsideRectangle(
    point: WorldPoint,
    bounds: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number },
): boolean {
    return point.x > bounds.left && point.x < bounds.right
        && point.y > bounds.top && point.y < bounds.bottom;
}

function projectToRectangleBoundary(
    origin: WorldPoint,
    direction: WorldPoint,
    bounds: { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number },
): WorldPoint {
    const horizontalDistance = direction.x > 0
        ? (bounds.right - origin.x) / direction.x
        : direction.x < 0 ? (bounds.left - origin.x) / direction.x : Number.POSITIVE_INFINITY;
    const verticalDistance = direction.y > 0
        ? (bounds.bottom - origin.y) / direction.y
        : direction.y < 0 ? (bounds.top - origin.y) / direction.y : Number.POSITIVE_INFINITY;
    const distance = Math.max(0, Math.min(horizontalDistance, verticalDistance));
    return {
        x: origin.x + direction.x * distance,
        y: origin.y + direction.y * distance,
    };
}
