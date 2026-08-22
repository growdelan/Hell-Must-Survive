import type { WorldPoint } from "../combat/Combat";
import { SeededRandom } from "../progression/SeededRandom";
import { corruptionBalanceProfile } from "./CorruptionBalance";
import type { CorruptionSpecialization, CorruptionStage } from "./CorruptionProgression";
import type { CorruptionEnemyClass } from "./CorruptionSpecializations";

export interface CorruptionOffenseTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly targetClass: CorruptionEnemyClass;
}

export interface CorruptionOffenseHit {
    readonly targetId: number;
    readonly damage: number;
    readonly pull: WorldPoint;
}

export interface CorruptionOffenseEffect extends WorldPoint {
    readonly kind: "rift" | "spikes";
    readonly hits: readonly CorruptionOffenseHit[];
}

export class CorruptionOffense {
    private riftAccumulatorMs = 0;
    private spikesAccumulatorMs = 0;

    public constructor(private readonly random: SeededRandom) {}

    public advance(
        deltaMs: number,
        specialization: CorruptionSpecialization | undefined,
        stage: CorruptionStage,
        targets: readonly CorruptionOffenseTarget[],
        isActiveAt: (point: WorldPoint) => boolean,
        createEffect: (effect: CorruptionOffenseEffect) => boolean,
    ): void {
        if (!Number.isFinite(deltaMs) || deltaMs <= 0 || !stageAtLeastInfernalGrowth(stage)) {
            if (!stageAtLeastInfernalGrowth(stage)) {
                this.resetAccumulators();
            }
            return;
        }
        if (specialization === "abyssal-dominion") {
            this.spikesAccumulatorMs = 0;
            this.riftAccumulatorMs += deltaMs;
            if (this.riftAccumulatorMs < corruptionBalanceProfile.abyssalRiftIntervalMs) {
                return;
            }
            const effect = resolveAbyssalRift(targets, isActiveAt, this.random, stage);
            if (effect !== undefined) {
                createEffect(effect);
                this.riftAccumulatorMs %= corruptionBalanceProfile.abyssalRiftIntervalMs;
            } else {
                this.riftAccumulatorMs = corruptionBalanceProfile.abyssalRiftIntervalMs;
            }
            return;
        }
        if (specialization === "infernal-brood") {
            this.riftAccumulatorMs = 0;
            this.spikesAccumulatorMs += deltaMs;
            if (this.spikesAccumulatorMs < corruptionBalanceProfile.infernalSpikesIntervalMs) {
                return;
            }
            const effect = resolveInfernalSpikes(targets, isActiveAt, this.random, stage);
            if (effect !== undefined) {
                createEffect(effect);
                this.spikesAccumulatorMs %= corruptionBalanceProfile.infernalSpikesIntervalMs;
            } else {
                this.spikesAccumulatorMs = corruptionBalanceProfile.infernalSpikesIntervalMs;
            }
            return;
        }
        this.resetAccumulators();
    }

    private resetAccumulators(): void {
        this.riftAccumulatorMs = 0;
        this.spikesAccumulatorMs = 0;
    }
}

export function resolveAbyssalRift(
    targets: readonly CorruptionOffenseTarget[],
    isActiveAt: (point: WorldPoint) => boolean,
    random: SeededRandom,
    stage: CorruptionStage = "infernal-growth",
): CorruptionOffenseEffect | undefined {
    const legalTargets = stableLegalTargets(targets, isActiveAt);
    if (legalTargets.length === 0) {
        return undefined;
    }
    const radius = corruptionBalanceProfile.abyssalRiftRadius;
    const densities = legalTargets.map((candidate) => legalTargets.filter((target) => distance(candidate, target) <= radius).length);
    const maximumDensity = Math.max(...densities);
    const centers = legalTargets.filter((_candidate, index) => densities[index] === maximumDensity);
    const center = centers[Math.floor(random.next() * centers.length)]!;
    const hits = legalTargets.flatMap((target) => {
        if (distance(center, target) > radius) {
            return [];
        }
        return [{
            targetId: target.id,
            damage: stage === "hell-claims-all" ? 80 : corruptionBalanceProfile.abyssalRiftDamage,
            pull: getPull(target, center, stage),
        }];
    });
    return { kind: "rift", x: center.x, y: center.y, hits };
}

export function resolveInfernalSpikes(
    targets: readonly CorruptionOffenseTarget[],
    isActiveAt: (point: WorldPoint) => boolean,
    random: SeededRandom,
    stage: CorruptionStage = "infernal-growth",
): CorruptionOffenseEffect | undefined {
    const legalTargets = stableLegalTargets(targets, isActiveAt);
    if (legalTargets.length === 0) {
        return undefined;
    }
    const target = legalTargets[Math.floor(random.next() * legalTargets.length)]!;
    return {
        kind: "spikes",
        x: target.x,
        y: target.y,
        hits: [{
            targetId: target.id,
            damage: corruptionBalanceProfile.infernalSpikesDamage * (stage === "hell-claims-all" ? 2 : 1),
            pull: { x: 0, y: 0 },
        }],
    };
}

function stableLegalTargets(
    targets: readonly CorruptionOffenseTarget[],
    isActiveAt: (point: WorldPoint) => boolean,
): CorruptionOffenseTarget[] {
    return targets.filter((target) => target.hp > 0 && isActiveAt(target)).sort((left, right) => left.id - right.id);
}

function getPull(target: CorruptionOffenseTarget, center: WorldPoint, stage: CorruptionStage): WorldPoint {
    if (target.targetClass === "boss") {
        return { x: 0, y: 0 };
    }
    const distanceToCenter = distance(target, center);
    if (distanceToCenter === 0) {
        return { x: 0, y: 0 };
    }
    const baseStrength = target.targetClass === "elite"
        ? corruptionBalanceProfile.abyssalRiftElitePull
        : corruptionBalanceProfile.abyssalRiftRegularPull;
    const strength = baseStrength * (stage === "hell-claims-all" ? 2 : 1);
    const applied = Math.min(distanceToCenter, strength);
    return {
        x: (center.x - target.x) / distanceToCenter * applied,
        y: (center.y - target.y) / distanceToCenter * applied,
    };
}

function distance(first: WorldPoint, second: WorldPoint): number {
    return Math.hypot(second.x - first.x, second.y - first.y);
}

function stageAtLeastInfernalGrowth(stage: CorruptionStage): boolean {
    return stage === "infernal-growth" || stage === "hell-claims-all";
}
