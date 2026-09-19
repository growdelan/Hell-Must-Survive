import type { WorldPoint } from "../combat/Combat";
import { DamageSource, type GateDamageHit } from "../combat/GateDamage";

export interface OrganTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly isElite: boolean;
    readonly isBoss: boolean;
}

export interface OrganVisualState {
    readonly cooldownMs: number;
    readonly activation: number;
    readonly preparing: boolean;
    readonly flashMs: number;
    readonly radius: number;
    readonly targets: readonly WorldPoint[];
    readonly fullness?: number;
}

export function nearbyOrganTargets(origin: WorldPoint, radius: number, targets: readonly OrganTarget[]): OrganTarget[] {
    return targets.filter(target => target.hp > 0 && Number.isFinite(target.id)
        && Math.hypot(target.x - origin.x, target.y - origin.y) <= radius)
        .sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y)
            - Math.hypot(b.x - origin.x, b.y - origin.y) || a.id - b.id);
}

export function organHit(targetId: number, damage: number, sourceId: GateDamageHit["sourceId"]): GateDamageHit {
    return { targetId, damage, source: DamageSource.GateUpgrade, sourceId };
}
