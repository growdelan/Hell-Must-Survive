import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit } from "./GateDamage";
import type { GateBounds } from "./LateEnemyBehaviors";

export const demonicBattlementsBoltSpeed = 840;
export const demonicBattlementsBoltRadius = 8;

export interface DemonicBattlementsTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly isGateAttacker: boolean;
    readonly collisionRadius: number;
}

export interface DemonicBattlementsProfile {
    readonly hellwatcherCount: 1 | 2;
    readonly range: number;
    readonly cooldownMs: number;
    readonly rawDamage: number;
    readonly additionalPierceTargets: 0 | 1;
    readonly pierceDamageMultiplier: number;
    readonly splashRawDamage: number;
    readonly splashRadius: number;
}

export interface HellwatcherState extends WorldPoint {
    readonly index: number;
    readonly targetId: number | undefined;
}

export interface DemonicBattlementsBolt extends WorldPoint {
    readonly slot: number;
    readonly guardianIndex: number;
    readonly targetId: number;
    readonly targetX: number;
    readonly targetY: number;
}

export interface DemonicBattlementsHit extends GateDamageHit {
    readonly kind: "battlements-direct" | "battlements-pierce" | "battlements-splash";
}

export interface DemonicBattlementsImpact extends WorldPoint {
    readonly slot: number;
    readonly guardianIndex: number;
    readonly radius: number;
    readonly hits: readonly DemonicBattlementsHit[];
}

export interface DemonicBattlementsAdvance {
    readonly fired: number;
    readonly guardians: readonly HellwatcherState[];
    readonly bolts: readonly DemonicBattlementsBolt[];
    readonly impacts: readonly DemonicBattlementsImpact[];
}

interface BoltSlot {
    x: number;
    y: number;
    readonly guardianIndex: number;
    readonly originX: number;
    readonly originY: number;
    readonly targetId: number;
    targetX: number;
    targetY: number;
    readonly rawDamage: number;
    readonly range: number;
    readonly additionalPierceTargets: 0 | 1;
    readonly pierceDamageMultiplier: number;
    readonly splashRawDamage: number;
    readonly splashRadius: number;
}

export function getDemonicBattlementsProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
): DemonicBattlementsProfile {
    const definition = getGateUpgradeDefinition("demonic_battlements");
    const parameters = definition.ranks[rank - 1].parameters;
    return {
        hellwatcherCount: parameters.hellwatcherCount as 1 | 2,
        range: parameters.range,
        cooldownMs: parameters.cooldownMs,
        rawDamage: parameters.rawDamage,
        additionalPierceTargets: parameters.additionalPierceTargets as 0 | 1,
        pierceDamageMultiplier: parameters.pierceDamageMultiplier,
        splashRawDamage: ascended ? definition.ascended.parameters.splashRawDamage : 0,
        splashRadius: ascended ? definition.ascended.parameters.splashRadius : 0,
    };
}

export function getHellwatcherPositions(gate: GateBounds, count: 1 | 2): readonly WorldPoint[] {
    const top = gate.y - gate.height * 0.32;
    if (count === 1) {
        return [{ x: gate.x, y: top }];
    }
    return [
        { x: gate.x - gate.width * 0.24, y: top },
        { x: gate.x + gate.width * 0.24, y: top },
    ];
}

export function selectDemonicBattlementsTarget(
    gate: WorldPoint,
    origin: WorldPoint,
    range: number,
    targets: readonly DemonicBattlementsTarget[],
    excludedIds: ReadonlySet<number> = new Set<number>(),
): DemonicBattlementsTarget | undefined {
    return targets
        .filter((target) => target.hp > 0
            && !excludedIds.has(target.id)
            && Math.hypot(target.x - origin.x, target.y - origin.y) <= range)
        .sort((left, right) => Number(right.isGateAttacker) - Number(left.isGateAttacker)
            || Math.hypot(left.x - gate.x, left.y - gate.y) - Math.hypot(right.x - gate.x, right.y - gate.y)
            || left.id - right.id)[0];
}

export function selectDemonicBattlementsPierceTarget(
    origin: WorldPoint,
    impact: WorldPoint,
    range: number,
    directTargetId: number,
    targets: readonly DemonicBattlementsTarget[],
): DemonicBattlementsTarget | undefined {
    const dx = impact.x - origin.x;
    const dy = impact.y - origin.y;
    const impactDistance = Math.hypot(dx, dy);
    if (impactDistance <= 0) {
        return undefined;
    }
    const directionX = dx / impactDistance;
    const directionY = dy / impactDistance;
    return targets
        .flatMap((target) => {
            if (target.id === directTargetId || target.hp <= 0) {
                return [];
            }
            const targetDx = target.x - origin.x;
            const targetDy = target.y - origin.y;
            const projection = targetDx * directionX + targetDy * directionY;
            const perpendicularDistance = Math.abs(targetDx * directionY - targetDy * directionX);
            const collisionRadius = Number.isFinite(target.collisionRadius) ? Math.max(0, target.collisionRadius) : 0;
            return projection > impactDistance && projection <= range
                && perpendicularDistance <= collisionRadius + demonicBattlementsBoltRadius
                ? [{ target, projection, perpendicularDistance }]
                : [];
        })
        .sort((left, right) => left.projection - right.projection
            || left.perpendicularDistance - right.perpendicularDistance
            || left.target.id - right.target.id)[0]?.target;
}

export class DemonicBattlementsRuntime {
    private readonly slots: Array<BoltSlot | undefined>;
    private readonly cooldownRemainingMs = [0, 0];

    public constructor(
        capacity = 6,
        private readonly boltSpeed = demonicBattlementsBoltSpeed,
    ) {
        this.slots = Array.from({ length: Math.max(0, Math.floor(capacity)) });
    }

    public reset(): void {
        this.slots.fill(undefined);
        this.cooldownRemainingMs.fill(0);
    }

    public advance(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        gate: GateBounds,
        targets: readonly DemonicBattlementsTarget[],
    ): DemonicBattlementsAdvance {
        if (!active) {
            return this.createAdvance([], []);
        }
        const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        const impacts = this.advanceBolts(safeDeltaMs, targets);
        if (rank === 0) {
            this.reset();
            return this.createAdvance([], impacts);
        }

        const profile = getDemonicBattlementsProfile(rank, ascended);
        const positions = getHellwatcherPositions(gate, profile.hellwatcherCount);
        const selectedIds = new Set<number>();
        const guardians: HellwatcherState[] = [];
        let fired = 0;
        for (let index = 0; index < positions.length; index += 1) {
            this.cooldownRemainingMs[index] = Math.max(0, this.cooldownRemainingMs[index]! - safeDeltaMs);
            const position = positions[index]!;
            const excludedIds = index === 0 ? new Set<number>() : selectedIds;
            const splitTarget = selectDemonicBattlementsTarget(gate, position, profile.range, targets, excludedIds);
            const target = splitTarget ?? selectDemonicBattlementsTarget(gate, position, profile.range, targets);
            guardians.push({ index, ...position, targetId: target?.id });
            if (target === undefined) {
                continue;
            }
            selectedIds.add(target.id);
            if (this.cooldownRemainingMs[index]! > 0) {
                continue;
            }
            if (this.acquire({
                ...position,
                guardianIndex: index,
                originX: position.x,
                originY: position.y,
                targetId: target.id,
                targetX: target.x,
                targetY: target.y,
                rawDamage: profile.rawDamage,
                range: profile.range,
                additionalPierceTargets: profile.additionalPierceTargets,
                pierceDamageMultiplier: profile.pierceDamageMultiplier,
                splashRawDamage: profile.splashRawDamage,
                splashRadius: profile.splashRadius,
            })) {
                this.cooldownRemainingMs[index] = profile.cooldownMs;
                fired += 1;
            }
        }
        for (let index = positions.length; index < this.cooldownRemainingMs.length; index += 1) {
            this.cooldownRemainingMs[index] = 0;
        }
        return this.createAdvance(guardians, impacts, fired);
    }

    private advanceBolts(
        deltaMs: number,
        targets: readonly DemonicBattlementsTarget[],
    ): DemonicBattlementsImpact[] {
        const impacts: DemonicBattlementsImpact[] = [];
        for (let slot = 0; slot < this.slots.length; slot += 1) {
            const bolt = this.slots[slot];
            if (bolt === undefined) {
                continue;
            }
            const liveTarget = targets.find((target) => target.id === bolt.targetId && target.hp > 0);
            if (liveTarget !== undefined) {
                bolt.targetX = liveTarget.x;
                bolt.targetY = liveTarget.y;
            }
            const dx = bolt.targetX - bolt.x;
            const dy = bolt.targetY - bolt.y;
            const distance = Math.hypot(dx, dy);
            const travelled = Math.max(0, this.boltSpeed) * deltaMs / 1_000;
            if (distance > travelled && distance > 0) {
                bolt.x += dx / distance * travelled;
                bolt.y += dy / distance * travelled;
                continue;
            }
            bolt.x = bolt.targetX;
            bolt.y = bolt.targetY;
            impacts.push({
                slot,
                guardianIndex: bolt.guardianIndex,
                x: bolt.x,
                y: bolt.y,
                radius: bolt.splashRadius,
                hits: this.resolveImpact(bolt, targets),
            });
            this.slots[slot] = undefined;
        }
        return impacts;
    }

    private resolveImpact(
        bolt: BoltSlot,
        targets: readonly DemonicBattlementsTarget[],
    ): DemonicBattlementsHit[] {
        const hits: DemonicBattlementsHit[] = [];
        const hitIds = new Set<number>();
        const directTarget = targets.find((target) => target.id === bolt.targetId && target.hp > 0);
        if (directTarget !== undefined) {
            hits.push(this.createHit(directTarget.id, bolt.rawDamage, "battlements-direct"));
            hitIds.add(directTarget.id);
        }
        const pierceTarget = bolt.additionalPierceTargets === 1
            ? selectDemonicBattlementsPierceTarget(
                { x: bolt.originX, y: bolt.originY },
                bolt,
                bolt.range,
                bolt.targetId,
                targets,
            )
            : undefined;
        if (pierceTarget !== undefined && !hitIds.has(pierceTarget.id)) {
            hits.push(this.createHit(
                pierceTarget.id,
                bolt.rawDamage * bolt.pierceDamageMultiplier,
                "battlements-pierce",
            ));
            hitIds.add(pierceTarget.id);
        }
        if (bolt.splashRawDamage > 0) {
            for (const target of targets) {
                if (target.hp <= 0 || hitIds.has(target.id)
                    || Math.hypot(target.x - bolt.x, target.y - bolt.y) > bolt.splashRadius) {
                    continue;
                }
                hits.push(this.createHit(target.id, bolt.splashRawDamage, "battlements-splash"));
                hitIds.add(target.id);
            }
        }
        return hits;
    }

    private acquire(bolt: BoltSlot): boolean {
        const slot = this.slots.findIndex((candidate) => candidate === undefined);
        if (slot < 0) {
            return false;
        }
        this.slots[slot] = bolt;
        return true;
    }

    private createHit(
        targetId: number,
        damage: number,
        kind: DemonicBattlementsHit["kind"],
    ): DemonicBattlementsHit {
        return {
            targetId,
            damage: Math.round(damage * 1_000) / 1_000,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_battlements",
            kind,
        };
    }

    private createAdvance(
        guardians: readonly HellwatcherState[],
        impacts: readonly DemonicBattlementsImpact[],
        fired = 0,
    ): DemonicBattlementsAdvance {
        return {
            fired,
            guardians,
            impacts,
            bolts: this.slots.flatMap((bolt, slot) => bolt === undefined ? [] : [{
                slot,
                guardianIndex: bolt.guardianIndex,
                x: bolt.x,
                y: bolt.y,
                targetId: bolt.targetId,
                targetX: bolt.targetX,
                targetY: bolt.targetY,
            }]),
        };
    }
}
