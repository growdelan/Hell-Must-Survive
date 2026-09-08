import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit, type GateDamageSourceId } from "./GateDamage";
import { distanceToGateOutline, type GateBounds } from "./LateEnemyBehaviors";

export enum BrandDamageSource {
    LeviathanDirect = "leviathan-direct",
    LeviathanAutonomous = "leviathan-autonomous",
    GateUpgrade = "gate-upgrade",
    CorruptionEnvironment = "corruption-environment",
}

export type BossDamageSourceClass =
    | "body-bound"
    | "spawned-autonomous"
    | "gate"
    | "corruption-environment";

export const bossDamageSourceScalars: Readonly<Record<BossDamageSourceClass, number>> = Object.freeze({
    "body-bound": 1,
    "spawned-autonomous": 0.55,
    gate: 0.75,
    "corruption-environment": 1,
});

export function getBossDamageSourceClass(source: BrandDamageSource): BossDamageSourceClass {
    switch (source) {
        case BrandDamageSource.LeviathanDirect: return "body-bound";
        case BrandDamageSource.LeviathanAutonomous: return "spawned-autonomous";
        case BrandDamageSource.GateUpgrade: return "gate";
        case BrandDamageSource.CorruptionEnvironment: return "corruption-environment";
    }
}

export function getBossDamageSourceScalar(source: BrandDamageSource): number {
    return bossDamageSourceScalars[getBossDamageSourceClass(source)];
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
    readonly transferredMark?: boolean;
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
    return source !== BrandDamageSource.CorruptionEnvironment && sourceId !== "gate_brand_explosion";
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
    const brandMultiplier = rank !== 0 && (isBrandOfRuinMarked(rank, gate, target) || hit.transferredMark === true)
        && isBrandOfRuinEligibleSource(hit.source, hit.sourceId)
        ? getBrandOfRuinProfile(rank).damageTakenMultiplier
        : 1;
    const bossSourceScalar = safeMultiplier(hit.bossSourceScalar);
    const remainingDamageMultiplier = safeMultiplier(hit.remainingDamageMultiplier);
    return safeDamage * brandMultiplier * bossSourceScalar * remainingDamageMultiplier;
}

export function withBrandOfRuinAttribution<Hit extends GateDamageHit>(
    hit: Hit,
    amplifiedDamage: number,
    baseDamageDealt: number,
    totalDamageDealt: number,
): Hit {
    const safeTotalDamageDealt = Number.isFinite(totalDamageDealt) ? Math.max(0, totalDamageDealt) : 0;
    const safeBaseDamageDealt = Number.isFinite(baseDamageDealt)
        ? Math.max(0, Math.min(safeTotalDamageDealt, baseDamageDealt))
        : 0;
    return {
        ...hit,
        damage: amplifiedDamage,
        ...(safeTotalDamageDealt > safeBaseDamageDealt
            ? { bonusSourceId: "gate_brand_amplification" as const, baseDamageDealt: safeBaseDamageDealt }
            : {}),
    };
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
