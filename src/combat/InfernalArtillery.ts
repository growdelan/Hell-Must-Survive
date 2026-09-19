import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import { DamageSource, type GateDamageHit } from "./GateDamage";
import type { WorldPoint } from "./Combat";

export const infernalArtilleryProjectileSpeed = 720;

export interface InfernalArtilleryTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly isGateAttacker: boolean;
    readonly isElite: boolean;
}

export interface InfernalArtilleryProfile {
    readonly cooldownMs: number;
    readonly range: number;
    readonly directRawDamage: number;
    readonly splashRawDamage: number;
    readonly splashRadius: number;
    readonly projectileCount: 1 | 2;
    readonly secondaryDamageMultiplier: number;
}

export interface InfernalArtilleryProjectile extends WorldPoint {
    readonly slot: number;
    readonly targetId: number;
    readonly targetX: number;
    readonly targetY: number;
    readonly damageMultiplier: number;
}

export interface InfernalArtilleryImpact extends WorldPoint {
    readonly instanceId: number;
    readonly slot: number;
    readonly radius: number;
    readonly hits: readonly InfernalArtilleryHit[];
}

export interface InfernalArtilleryHit extends GateDamageHit {
    readonly kind: "artillery-direct" | "artillery-splash";
}

export interface InfernalArtilleryAdvance {
    readonly fired: number;
    readonly organFired: number;
    readonly impacts: readonly InfernalArtilleryImpact[];
    readonly projectiles: readonly InfernalArtilleryProjectile[];
}

interface ProjectileSlot {
    readonly instanceId: number;
    x: number;
    y: number;
    readonly targetId: number;
    targetX: number;
    targetY: number;
    readonly directRawDamage: number;
    readonly splashRawDamage: number;
    readonly splashRadius: number;
    readonly damageMultiplier: number;
}

export function getInfernalArtilleryProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): InfernalArtilleryProfile {
    const definition = getGateUpgradeDefinition("infernal_artillery");
    const parameters = definition.ranks[rank - 1].parameters;
    return {
        ...parameters,
        projectileCount: ascended ? definition.ascended.parameters.projectileCount as 2 : 1,
        secondaryDamageMultiplier: ascended ? definition.ascended.parameters.secondaryDamageMultiplier : 1,
    };
}

export function selectInfernalArtilleryTargets(
    origin: WorldPoint,
    range: number,
    targets: readonly InfernalArtilleryTarget[],
    count: 1 | 2,
): readonly InfernalArtilleryTarget[] {
    const legalTargets = targets
        .filter((target) => target.hp > 0 && Math.hypot(target.x - origin.x, target.y - origin.y) <= range)
        .sort((left, right) => Number(right.isGateAttacker) - Number(left.isGateAttacker)
            || Number(right.isElite) - Number(left.isElite)
            || Math.hypot(left.x - origin.x, left.y - origin.y)
                - Math.hypot(right.x - origin.x, right.y - origin.y)
            || left.id - right.id);
    if (legalTargets.length === 0) {
        return [];
    }
    if (count === 1) {
        return [legalTargets[0]!];
    }
    return [legalTargets[0]!, legalTargets[1] ?? legalTargets[0]!];
}

export class InfernalArtilleryRuntime {
    private cycleDurationMs = 0;
    private activation = 0;
    private organCooldownRemainingMs = 0;
    private organCycleDurationMs = 0;
    private organActivation = 0;

    public getOrganCooldownSnapshot(): Readonly<{ remainingMs: number; durationMs: number; activation: number }> {
        return Object.freeze({ remainingMs: this.organCooldownRemainingMs, durationMs: this.organCycleDurationMs, activation: this.organActivation });
    }

    public getCooldownSnapshot(): Readonly<{ remainingMs: number; durationMs: number; activation: number }> {
        return Object.freeze({ remainingMs: this.cooldownRemainingMs, durationMs: this.cycleDurationMs, activation: this.activation });
    }
    private readonly slots: Array<ProjectileSlot | undefined>;
    private cooldownRemainingMs = 0;
    private nextInstanceId = 0;

    public constructor(
        capacity = 6,
        private readonly projectileSpeed = infernalArtilleryProjectileSpeed,
    ) {
        this.slots = Array.from({ length: Math.max(0, Math.floor(capacity)) });
    }

    public reset(): void {
        this.cycleDurationMs = 0;
        this.activation = 0;
        this.slots.fill(undefined);
        this.cooldownRemainingMs = 0;
        this.organCooldownRemainingMs = 0;
        this.organCycleDurationMs = 0;
        this.organActivation = 0;
    }

    public advance(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        origin: WorldPoint,
        targets: readonly InfernalArtilleryTarget[],
        projection?: { readonly origin: WorldPoint; readonly direction: WorldPoint },
    ): InfernalArtilleryAdvance {
        if (!active) {
            return this.createAdvance(0, []);
        }
        const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        const impacts = this.advanceProjectiles(safeDeltaMs, targets);
        if (rank === 0) {
            this.cooldownRemainingMs = 0;
            this.organCooldownRemainingMs = 0;
            return this.createAdvance(0, impacts);
        }

        this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - safeDeltaMs);
        this.organCooldownRemainingMs = Math.max(0, this.organCooldownRemainingMs - safeDeltaMs);
        const profile = getInfernalArtilleryProfile(rank, ascended);
        const fire = (emitterOrigin: WorldPoint, selectedTargets: readonly InfernalArtilleryTarget[]): number => {
            let fired = 0;
            for (let index = 0; index < selectedTargets.length; index += 1) {
                const target = selectedTargets[index]!;
                const damageMultiplier = index === 0 ? 1 : profile.secondaryDamageMultiplier;
                if (this.acquire({
                    instanceId: ++this.nextInstanceId,
                    x: emitterOrigin.x,
                    y: emitterOrigin.y,
                    targetId: target.id,
                    targetX: target.x,
                    targetY: target.y,
                    directRawDamage: profile.directRawDamage,
                    splashRawDamage: profile.splashRawDamage,
                    splashRadius: profile.splashRadius,
                    damageMultiplier,
                })) {
                    fired += 1;
                }
            }
            return fired;
        };
        const gateFired = this.cooldownRemainingMs === 0
            ? fire(origin, selectInfernalArtilleryTargets(origin, profile.range, targets, profile.projectileCount)) : 0;
        if (gateFired > 0) {
            this.cooldownRemainingMs = profile.cooldownMs;
            this.cycleDurationMs = profile.cooldownMs;
            this.activation += 1;
        }
        const organFired = projection !== undefined && this.organCooldownRemainingMs === 0
            ? fire(projection.origin, selectInfernalArtilleryTargets(projection.origin, profile.range,
                targets.filter(target => {
                    const dx = target.x - projection.origin.x; const dy = target.y - projection.origin.y;
                    return dx * projection.direction.x + dy * projection.direction.y >= Math.hypot(dx, dy) * 0.5;
                }), profile.projectileCount)) : 0;
        if (organFired > 0) {
            this.organCooldownRemainingMs = profile.cooldownMs * 1.5;
            this.organCycleDurationMs = this.organCooldownRemainingMs;
            this.organActivation += 1;
        }
        return this.createAdvance(gateFired + organFired, impacts, organFired);
    }

    private advanceProjectiles(
        deltaMs: number,
        targets: readonly InfernalArtilleryTarget[],
    ): InfernalArtilleryImpact[] {
        const impacts: InfernalArtilleryImpact[] = [];
        for (let slot = 0; slot < this.slots.length; slot += 1) {
            const projectile = this.slots[slot];
            if (projectile === undefined) {
                continue;
            }
            const liveTarget = targets.find((target) => target.id === projectile.targetId && target.hp > 0);
            if (liveTarget !== undefined) {
                projectile.targetX = liveTarget.x;
                projectile.targetY = liveTarget.y;
            }
            const dx = projectile.targetX - projectile.x;
            const dy = projectile.targetY - projectile.y;
            const distance = Math.hypot(dx, dy);
            const travelled = Math.max(0, this.projectileSpeed) * deltaMs / 1_000;
            if (distance > travelled && distance > 0) {
                projectile.x += dx / distance * travelled;
                projectile.y += dy / distance * travelled;
                continue;
            }
            projectile.x = projectile.targetX;
            projectile.y = projectile.targetY;
            impacts.push({
                instanceId: projectile.instanceId,
                slot,
                x: projectile.x,
                y: projectile.y,
                radius: projectile.splashRadius,
                hits: this.resolveImpact(projectile, targets),
            });
            this.slots[slot] = undefined;
        }
        return impacts;
    }

    private resolveImpact(
        projectile: ProjectileSlot,
        targets: readonly InfernalArtilleryTarget[],
    ): InfernalArtilleryHit[] {
        const hits: InfernalArtilleryHit[] = [];
        const hitIds = new Set<number>();
        const directTarget = targets.find((target) => target.id === projectile.targetId && target.hp > 0);
        if (directTarget !== undefined) {
            hits.push(this.createHit(
                directTarget.id,
                projectile.directRawDamage * projectile.damageMultiplier,
                "artillery-direct",
            ));
            hitIds.add(directTarget.id);
        }
        for (const target of targets) {
            if (target.hp <= 0 || hitIds.has(target.id)
                || Math.hypot(target.x - projectile.x, target.y - projectile.y) > projectile.splashRadius) {
                continue;
            }
            hits.push(this.createHit(
                target.id,
                projectile.splashRawDamage * projectile.damageMultiplier,
                "artillery-splash",
            ));
            hitIds.add(target.id);
        }
        return hits;
    }

    private acquire(projectile: ProjectileSlot): boolean {
        const slot = this.slots.findIndex((candidate) => candidate === undefined);
        if (slot < 0) {
            return false;
        }
        this.slots[slot] = projectile;
        return true;
    }

    private createHit(
        targetId: number,
        damage: number,
        kind: InfernalArtilleryHit["kind"],
    ): InfernalArtilleryHit {
        const normalizedDamage = Math.round(damage * 1_000) / 1_000;
        return {
            targetId,
            damage: normalizedDamage,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_artillery",
            kind,
        };
    }

    private createAdvance(fired: number, impacts: readonly InfernalArtilleryImpact[], organFired = 0): InfernalArtilleryAdvance {
        return {
            fired,
            organFired,
            impacts,
            projectiles: this.slots.flatMap((projectile, slot) => projectile === undefined ? [] : [{
                slot,
                x: projectile.x,
                y: projectile.y,
                targetId: projectile.targetId,
                targetX: projectile.targetX,
                targetY: projectile.targetY,
                damageMultiplier: projectile.damageMultiplier,
            }]),
        };
    }
}
