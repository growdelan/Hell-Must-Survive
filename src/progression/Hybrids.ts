import type { WorldPoint } from "../combat/Combat";
import type { TentacleHit } from "./Abyss";

export interface HybridTentacleResolution {
    readonly damage: number;
    readonly pull: WorldPoint;
    readonly devoured: boolean;
    readonly infected: boolean;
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
