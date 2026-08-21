import type { EnemyRole, WorldPoint } from "./Combat";

export const gateAttackerLimit = 5;
export const exorcismRadius = 250;
export const exorcismDurationMs = 4_000;
export const paladinChargeSpeed = 620;
export const paladinChargeHitRadius = 105;
export const gateThresholdWarningDurationMs = 2_600;

export interface ExorcismZone extends WorldPoint {
    readonly startsAtMs: number;
    readonly endsAtMs: number;
}

export interface GateAttackerCandidate {
    readonly id: number;
    readonly role: EnemyRole;
    readonly distanceToGate: number;
}

export interface PaladinChargePlan {
    readonly origin: WorldPoint;
    readonly target: WorldPoint;
    readonly durationMs: number;
}

export function createPaladinChargePlan(origin: WorldPoint, target: WorldPoint): PaladinChargePlan {
    const distance = Math.hypot(target.x - origin.x, target.y - origin.y);
    return {
        origin: { ...origin },
        target: { ...target },
        durationMs: distance / paladinChargeSpeed * 1_000 + 80,
    };
}

export function isPaladinChargeHit(plan: PaladinChargePlan, target: WorldPoint, elapsedMs: number): boolean {
    const totalDistance = Math.hypot(plan.target.x - plan.origin.x, plan.target.y - plan.origin.y);
    const travelled = Math.min(totalDistance, Math.max(0, elapsedMs) / 1_000 * paladinChargeSpeed);
    const ratio = totalDistance === 0 ? 1 : travelled / totalDistance;
    const chargePosition = {
        x: plan.origin.x + (plan.target.x - plan.origin.x) * ratio,
        y: plan.origin.y + (plan.target.y - plan.origin.y) * ratio,
    };
    return Math.hypot(target.x - chargePosition.x, target.y - chargePosition.y) <= paladinChargeHitRadius;
}

export class GateThresholdWarningQueue {
    private readonly pending: Array<50 | 25> = [];
    private current: 50 | 25 | undefined;
    private remainingMs = 0;

    public enqueue(thresholds: readonly (50 | 25)[]): void {
        this.pending.push(...thresholds);
        this.startNextIfNeeded();
    }

    public advance(deltaMs: number): 50 | 25 | undefined {
        let remainingDelta = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        while (this.current !== undefined && remainingDelta >= this.remainingMs) {
            remainingDelta -= this.remainingMs;
            this.current = undefined;
            this.remainingMs = 0;
            this.startNextIfNeeded();
        }
        this.remainingMs = Math.max(0, this.remainingMs - remainingDelta);
        return this.current;
    }

    private startNextIfNeeded(): void {
        if (this.current !== undefined) {
            return;
        }
        this.current = this.pending.shift();
        this.remainingMs = this.current === undefined ? 0 : gateThresholdWarningDurationMs;
    }
}

export function isExorcismActiveAt(
    zones: readonly ExorcismZone[],
    point: WorldPoint,
    activeTimeMs: number,
): boolean {
    return zones.some((zone) => activeTimeMs >= zone.startsAtMs
        && activeTimeMs < zone.endsAtMs
        && Math.hypot(point.x - zone.x, point.y - zone.y) <= exorcismRadius);
}

export function selectGateAttackers(
    candidates: readonly GateAttackerCandidate[],
    limit = gateAttackerLimit,
): ReadonlySet<number> {
    const safeLimit = Math.max(0, Math.floor(Number.isFinite(limit) ? limit : gateAttackerLimit));
    return new Set([...candidates]
        .sort((first, second) => Number(second.role === "siege-engine") - Number(first.role === "siege-engine")
            || first.distanceToGate - second.distanceToGate
            || first.id - second.id)
        .slice(0, safeLimit)
        .map((candidate) => candidate.id));
}

export function getCrossedGateThresholds(previousHp: number, currentHp: number, maxHp: number): readonly (50 | 25)[] {
    if (![previousHp, currentHp, maxHp].every(Number.isFinite) || maxHp <= 0 || currentHp >= previousHp) {
        return [];
    }
    const previousPercent = previousHp / maxHp * 100;
    const currentPercent = currentHp / maxHp * 100;
    return ([50, 25] as const).filter((threshold) => previousPercent > threshold && currentPercent <= threshold);
}
