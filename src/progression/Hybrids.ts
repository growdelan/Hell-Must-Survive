import type { WorldPoint } from "../combat/Combat";
import type { TentacleHit } from "./Abyss";

export interface HybridTentacleResolution {
    readonly damage: number;
    readonly pull: WorldPoint;
    readonly devoured: boolean;
    readonly infected: boolean;
}

export const feedingTentaclesCooldownMs = 1250;

export class FeedingTentaclesRuntime {
    private cooldownRemainingMs = 0;

    public advance(deltaMs: number): void {
        if (Number.isFinite(deltaMs) && deltaMs > 0) {
            this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - deltaMs);
        }
    }

    public resolveHit(
        hit: TentacleHit,
        targetHp: number,
        hasFeedingTentacles: boolean,
        hasTentacledBrood: boolean,
    ): HybridTentacleResolution {
        const resolution = resolveHybridTentacleHit(
            hit,
            targetHp,
            hasFeedingTentacles && this.cooldownRemainingMs <= 0,
            hasTentacledBrood,
        );
        if (resolution.devoured) {
            this.cooldownRemainingMs = feedingTentaclesCooldownMs;
        }
        return resolution;
    }
}

export function resolveHybridTentacleHit(
    hit: TentacleHit,
    targetHp: number,
    hasFeedingTentacles: boolean,
    hasTentacledBrood: boolean,
): HybridTentacleResolution {
    const regularDevour = hasFeedingTentacles && hit.targetClass === "regular" && targetHp > 0;
    return {
        damage: regularDevour ? targetHp : hit.damage,
        pull: regularDevour ? { x: 0, y: 0 } : hit.pull,
        devoured: regularDevour,
        infected: hasTentacledBrood,
    };
}
