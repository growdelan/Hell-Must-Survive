import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import { distanceToGateOutline, type GateBounds } from "./LateEnemyBehaviors";
import { DamageSource, type GateDamageHit } from "./GateDamage";

export interface HellfireMoatTarget {
    readonly id: number;
    readonly x: number;
    readonly y: number;
    readonly hp: number;
}

export interface HellfireMoatProfile {
    readonly radius: number;
    readonly rawDamagePerSecond: number;
    readonly tickMs: number;
    readonly burnDurationMs: number;
    readonly burnDamageMultiplier: number;
}

export interface HellfireMoatHit extends GateDamageHit {
    readonly kind: "moat" | "burn";
}

export function getHellfireMoatProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): HellfireMoatProfile {
    const definition = getGateUpgradeDefinition("hellfire_moat");
    const rankParameters = definition.ranks[rank - 1].parameters;
    return ascended ? {
        ...rankParameters,
        ...definition.ascended.parameters,
    } : rankParameters;
}

export class HellfireMoatRuntime {
    private tickAccumulatorMs = 0;
    private readonly burnRemainingByTarget = new Map<number, number>();

    public advance(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        gate: GateBounds,
        targets: readonly HellfireMoatTarget[],
    ): readonly HellfireMoatHit[] {
        if (rank === 0) {
            this.reset();
            return [];
        }
        if (!active || !Number.isFinite(deltaMs) || deltaMs <= 0) {
            return [];
        }

        const profile = getHellfireMoatProfile(rank, ascended);
        if (profile.burnDurationMs <= 0) {
            this.burnRemainingByTarget.clear();
        }
        this.removeMissingTargets(targets);
        this.tickAccumulatorMs += deltaMs;
        const hits: HellfireMoatHit[] = [];
        while (this.tickAccumulatorMs >= profile.tickMs) {
            this.tickAccumulatorMs -= profile.tickMs;
            hits.push(...this.resolveTick(profile, gate, targets));
        }
        return hits;
    }

    public reset(): void {
        this.tickAccumulatorMs = 0;
        this.burnRemainingByTarget.clear();
    }

    private resolveTick(
        profile: HellfireMoatProfile,
        gate: GateBounds,
        targets: readonly HellfireMoatTarget[],
    ): HellfireMoatHit[] {
        const hits: HellfireMoatHit[] = [];
        for (const target of targets) {
            if (target.hp <= 0) {
                this.burnRemainingByTarget.delete(target.id);
                continue;
            }
            const inside = distanceToGateOutline(target, gate) <= profile.radius;
            if (inside) {
                hits.push(this.createHit(
                    target.id,
                    profile.rawDamagePerSecond * profile.tickMs / 1_000,
                    "moat",
                ));
                if (profile.burnDurationMs > 0) {
                    this.burnRemainingByTarget.set(target.id, profile.burnDurationMs);
                }
                continue;
            }

            const burnRemainingMs = this.burnRemainingByTarget.get(target.id) ?? 0;
            if (burnRemainingMs <= 0) {
                continue;
            }
            hits.push(this.createHit(
                target.id,
                profile.rawDamagePerSecond * profile.burnDamageMultiplier * profile.tickMs / 1_000,
                "burn",
            ));
            const nextRemainingMs = burnRemainingMs - profile.tickMs;
            if (nextRemainingMs <= 0) {
                this.burnRemainingByTarget.delete(target.id);
            } else {
                this.burnRemainingByTarget.set(target.id, nextRemainingMs);
            }
        }
        return hits;
    }

    private createHit(targetId: number, damage: number, kind: "moat" | "burn"): HellfireMoatHit {
        return {
            targetId,
            damage,
            kind,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_moat",
        };
    }

    private removeMissingTargets(targets: readonly HellfireMoatTarget[]): void {
        const activeTargetIds = new Set(targets.filter((target) => target.hp > 0).map((target) => target.id));
        for (const targetId of this.burnRemainingByTarget.keys()) {
            if (!activeTargetIds.has(targetId)) {
                this.burnRemainingByTarget.delete(targetId);
            }
        }
    }
}
