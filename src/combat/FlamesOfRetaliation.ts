import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit } from "./GateDamage";

export const flamesOfRetaliationBurnTickMs = 500;

export interface FlamesOfRetaliationTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
}

export interface FlamesOfRetaliationProfile {
    readonly attackerCooldownMs: number;
    readonly directRawDamage: number;
    readonly splashRawDamage: number;
    readonly splashRadius: number;
    readonly burnRawDamagePerSecond: number;
    readonly burnDurationMs: number;
}

export interface FlamesOfRetaliationHit extends GateDamageHit {
    readonly kind: "retaliation" | "retaliation-splash" | "retaliation-burn";
}

export interface FlamesOfRetaliationBurst extends WorldPoint {
    readonly attackerId: number;
    readonly splashRadius: number;
    readonly hits: readonly FlamesOfRetaliationHit[];
}

interface BurnState {
    remainingMs: number;
    tickAccumulatorMs: number;
}

export function getFlamesOfRetaliationProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): FlamesOfRetaliationProfile {
    const definition = getGateUpgradeDefinition("flames_of_retaliation");
    const parameters = definition.ranks[rank - 1].parameters;
    return {
        ...parameters,
        burnRawDamagePerSecond: ascended ? definition.ascended.parameters.burnRawDamagePerSecond : 0,
        burnDurationMs: ascended ? definition.ascended.parameters.burnDurationMs : 0,
    };
}

export class FlamesOfRetaliationRuntime {
    private readonly lastTriggerByAttacker = new Map<number, number>();
    private readonly burnByTarget = new Map<number, BurnState>();

    public resolveApprovedGateHits(
        attackerIds: readonly number[],
        activeTimeMs: number,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        targets: readonly FlamesOfRetaliationTarget[],
    ): readonly FlamesOfRetaliationBurst[] {
        return attackerIds.flatMap((attackerId) => {
            const burst = this.resolveApprovedGateHit(attackerId, activeTimeMs, rank, ascended, targets);
            return burst === undefined ? [] : [burst];
        });
    }

    public resolveApprovedGateHit(
        attackerId: number,
        activeTimeMs: number,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        targets: readonly FlamesOfRetaliationTarget[],
    ): FlamesOfRetaliationBurst | undefined {
        if (rank === 0 || !Number.isFinite(attackerId) || !Number.isFinite(activeTimeMs)) {
            return undefined;
        }
        const attacker = targets.find((target) => target.id === attackerId && target.hp > 0);
        if (attacker === undefined) {
            return undefined;
        }
        const profile = getFlamesOfRetaliationProfile(rank, ascended);
        const lastTriggerAtMs = this.lastTriggerByAttacker.get(attackerId) ?? Number.NEGATIVE_INFINITY;
        if (activeTimeMs - lastTriggerAtMs < profile.attackerCooldownMs) {
            return undefined;
        }
        this.lastTriggerByAttacker.set(attackerId, activeTimeMs);

        const hits: FlamesOfRetaliationHit[] = [this.createHit(attackerId, profile.directRawDamage, "retaliation")];
        if (profile.splashRawDamage > 0 && profile.splashRadius > 0) {
            hits.push(...targets
                .filter((target) => target.id !== attackerId && target.hp > 0
                    && Math.hypot(target.x - attacker.x, target.y - attacker.y) <= profile.splashRadius)
                .map((target) => this.createHit(target.id, profile.splashRawDamage, "retaliation-splash")));
        }
        if (profile.burnDurationMs > 0) {
            const burn = this.burnByTarget.get(attackerId);
            if (burn === undefined) {
                this.burnByTarget.set(attackerId, { remainingMs: profile.burnDurationMs, tickAccumulatorMs: 0 });
            } else {
                burn.remainingMs = profile.burnDurationMs;
            }
        }
        return { attackerId, x: attacker.x, y: attacker.y, splashRadius: profile.splashRadius, hits };
    }

    public advanceBurn(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        targets: readonly FlamesOfRetaliationTarget[],
    ): readonly FlamesOfRetaliationHit[] {
        if (rank === 0) {
            this.reset();
            return [];
        }
        if (!active || !ascended || !Number.isFinite(deltaMs) || deltaMs <= 0) {
            return [];
        }
        const profile = getFlamesOfRetaliationProfile(rank, true);
        const targetsById = new Map(targets.filter((target) => target.hp > 0).map((target) => [target.id, target]));
        const hits: FlamesOfRetaliationHit[] = [];
        for (const [targetId, burn] of this.burnByTarget) {
            if (!targetsById.has(targetId)) {
                this.burnByTarget.delete(targetId);
                continue;
            }
            const elapsedMs = Math.min(deltaMs, burn.remainingMs);
            burn.remainingMs -= elapsedMs;
            burn.tickAccumulatorMs += elapsedMs;
            while (burn.tickAccumulatorMs >= flamesOfRetaliationBurnTickMs) {
                burn.tickAccumulatorMs -= flamesOfRetaliationBurnTickMs;
                hits.push(this.createHit(
                    targetId,
                    profile.burnRawDamagePerSecond * flamesOfRetaliationBurnTickMs / 1_000,
                    "retaliation-burn",
                ));
            }
            if (burn.remainingMs <= 0) {
                this.burnByTarget.delete(targetId);
            }
        }
        return hits;
    }

    public reset(): void {
        this.lastTriggerByAttacker.clear();
        this.burnByTarget.clear();
    }

    private createHit(
        targetId: number,
        damage: number,
        kind: FlamesOfRetaliationHit["kind"],
    ): FlamesOfRetaliationHit {
        return {
            targetId,
            damage,
            kind,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_retaliation",
        };
    }
}
