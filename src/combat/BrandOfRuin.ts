import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit, type GateDamageSourceId } from "./GateDamage";
import { distanceToGateOutline, type GateBounds } from "./LateEnemyBehaviors";

export enum BrandDamageSource {
    LeviathanDirect = "leviathan-direct",
    LeviathanAutonomous = "leviathan-autonomous",
    GateUpgrade = "gate-upgrade",
    EnemyEnvironment = "enemy-environment",
}

export interface BrandOfRuinProfile {
    readonly radius: number;
    readonly damageTakenMultiplier: number;
    readonly explosionRawDamage: number;
    readonly explosionRadius: number;
    readonly procCooldownMs: number;
}

export interface BrandOfRuinDamage {
    readonly damage: number;
    readonly source: BrandDamageSource;
    readonly sourceId?: GateDamageSourceId;
    readonly bossSourceScalar?: number;
    readonly remainingDamageMultiplier?: number;
}

export interface BrandOfRuinTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
}

export interface BrandOfRuinExplosion extends WorldPoint {
    readonly radius: number;
    readonly hits: readonly GateDamageHit[];
}

export function getBrandOfRuinProfile(rank: GateUpgradeRank): BrandOfRuinProfile {
    const definition = getGateUpgradeDefinition("brand_of_ruin");
    return {
        ...definition.ranks[rank - 1].parameters,
        ...definition.ascended.parameters,
    };
}

export function isBrandOfRuinEligibleSource(
    source: BrandDamageSource,
    sourceId?: GateDamageSourceId,
): boolean {
    return source !== BrandDamageSource.EnemyEnvironment && sourceId !== "gate_brand_explosion";
}

export function isBrandOfRuinMarked(
    rank: GateUpgradeRank | 0,
    gate: GateBounds,
    target: WorldPoint,
): boolean {
    if (rank === 0) {
        return false;
    }
    return distanceToGateOutline(target, gate) <= getBrandOfRuinProfile(rank).radius;
}

export function resolveBrandOfRuinDamage(
    rank: GateUpgradeRank | 0,
    gate: GateBounds,
    target: WorldPoint,
    hit: BrandOfRuinDamage,
): number {
    const safeDamage = Number.isFinite(hit.damage) ? Math.max(0, hit.damage) : 0;
    const brandMultiplier = rank !== 0 && isBrandOfRuinMarked(rank, gate, target)
        && isBrandOfRuinEligibleSource(hit.source, hit.sourceId)
        ? getBrandOfRuinProfile(rank).damageTakenMultiplier
        : 1;
    const bossSourceScalar = safeMultiplier(hit.bossSourceScalar);
    const remainingDamageMultiplier = safeMultiplier(hit.remainingDamageMultiplier);
    return safeDamage * brandMultiplier * bossSourceScalar * remainingDamageMultiplier;
}

function safeMultiplier(multiplier: number | undefined): number {
    return multiplier === undefined ? 1 : Number.isFinite(multiplier) ? Math.max(0, multiplier) : 0;
}

export class BrandOfRuinRuntime {
    private lastExplosionAtMs = Number.NEGATIVE_INFINITY;

    public reset(): void {
        this.lastExplosionAtMs = Number.NEGATIVE_INFINITY;
    }

    public tryExplode(
        activeTimeMs: number,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        gate: GateBounds,
        death: BrandOfRuinTarget,
        deathSourceId: GateDamageSourceId | undefined,
        targets: readonly BrandOfRuinTarget[],
    ): BrandOfRuinExplosion | undefined {
        if (!ascended || rank === 0 || deathSourceId === "gate_brand_explosion"
            || !isBrandOfRuinMarked(rank, gate, death)) {
            return undefined;
        }
        const profile = getBrandOfRuinProfile(rank);
        const safeActiveTimeMs = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
        if (safeActiveTimeMs - this.lastExplosionAtMs < profile.procCooldownMs) {
            return undefined;
        }
        this.lastExplosionAtMs = safeActiveTimeMs;
        return {
            x: death.x,
            y: death.y,
            radius: profile.explosionRadius,
            hits: targets
                .filter((target) => target.hp > 0
                    && Math.hypot(target.x - death.x, target.y - death.y) <= profile.explosionRadius)
                .sort((left, right) => left.id - right.id)
                .map((target) => ({
                    targetId: target.id,
                    damage: profile.explosionRawDamage,
                    source: DamageSource.GateUpgrade,
                    sourceId: "gate_brand_explosion",
                })),
        };
    }
}
