import type { EnemyRole, WorldPoint } from "./Combat";

export const gateAttackerLimit = 8;
export const exorcismRadius = 220;
export const exorcismDurationMs = 4_000;
export const paladinChargeSpeed = 620;
export const paladinChargeHitRadius = 110;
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

export interface GateAttackPositionCandidate {
    readonly id: number;
    readonly role: EnemyRole;
    readonly position: WorldPoint;
}

export interface GateBounds extends WorldPoint {
    readonly width: number;
    readonly height: number;
}

export function registerGateBodyColliders<TGate, TDynamicBody>(
    registerCollider: (dynamicBody: TDynamicBody, gate: TGate) => unknown,
    gate: TGate,
    dynamicBodies: readonly TDynamicBody[],
): void {
    for (const body of new Set(dynamicBodies)) {
        registerCollider(body, gate);
    }
}

export interface PaladinChargePlan {
    readonly origin: WorldPoint;
    readonly target: WorldPoint;
    readonly durationMs: number;
}

export function getPaladinChargeVelocity(origin: WorldPoint, target: WorldPoint): WorldPoint {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const distance = Math.hypot(dx, dy);
    return distance === 0
        ? { x: 0, y: 0 }
        : { x: dx / distance * paladinChargeSpeed, y: dy / distance * paladinChargeSpeed };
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

export function getGateAttackPoints(gate: GateBounds): readonly WorldPoint[] {
    const halfWidth = gate.width / 2;
    const halfHeight = gate.height / 2;
    return [
        { x: gate.x - halfWidth, y: gate.y - halfHeight },
        { x: gate.x, y: gate.y - halfHeight },
        { x: gate.x + halfWidth, y: gate.y - halfHeight },
        { x: gate.x + halfWidth, y: gate.y },
        { x: gate.x + halfWidth, y: gate.y + halfHeight },
        { x: gate.x, y: gate.y + halfHeight },
        { x: gate.x - halfWidth, y: gate.y + halfHeight },
        { x: gate.x - halfWidth, y: gate.y },
    ];
}

export function getNearestPointOnGateOutline(point: WorldPoint, gate: GateBounds): WorldPoint {
    const left = gate.x - gate.width / 2;
    const right = gate.x + gate.width / 2;
    const top = gate.y - gate.height / 2;
    const bottom = gate.y + gate.height / 2;
    const clamped = {
        x: Math.min(right, Math.max(left, point.x)),
        y: Math.min(bottom, Math.max(top, point.y)),
    };
    if (point.x < left || point.x > right || point.y < top || point.y > bottom) {
        return clamped;
    }
    const edges = [
        { distance: point.y - top, point: { x: point.x, y: top } },
        { distance: right - point.x, point: { x: right, y: point.y } },
        { distance: bottom - point.y, point: { x: point.x, y: bottom } },
        { distance: point.x - left, point: { x: left, y: point.y } },
    ];
    return edges.reduce((nearest, edge) => edge.distance < nearest.distance ? edge : nearest).point;
}

export function distanceToGateOutline(point: WorldPoint, gate: GateBounds): number {
    const nearest = getNearestPointOnGateOutline(point, gate);
    return Math.hypot(point.x - nearest.x, point.y - nearest.y);
}

export function assignGateAttackPoints(
    candidates: readonly GateAttackPositionCandidate[],
    gate: GateBounds,
    limit = gateAttackerLimit,
): ReadonlyMap<number, WorldPoint> {
    const safeLimit = Math.min(
        getGateAttackPoints(gate).length,
        Math.max(0, Math.floor(Number.isFinite(limit) ? limit : gateAttackerLimit)),
    );
    const ordered = [...candidates].sort((first, second) =>
        Number(second.role === "siege-engine") - Number(first.role === "siege-engine")
        || distanceToGateOutline(first.position, gate) - distanceToGateOutline(second.position, gate)
        || first.id - second.id);
    const availablePoints = [...getGateAttackPoints(gate)];
    const assignments = new Map<number, WorldPoint>();
    for (const candidate of ordered.slice(0, safeLimit)) {
        const pointIndex = availablePoints.reduce((nearestIndex, point, index) => {
            const nearest = availablePoints[nearestIndex]!;
            const distance = Math.hypot(candidate.position.x - point.x, candidate.position.y - point.y);
            const nearestDistance = Math.hypot(candidate.position.x - nearest.x, candidate.position.y - nearest.y);
            return distance < nearestDistance ? index : nearestIndex;
        }, 0);
        assignments.set(candidate.id, availablePoints.splice(pointIndex, 1)[0]!);
    }
    return assignments;
}

export function isGateAttackInRange(
    assignments: ReadonlyMap<number, WorldPoint>,
    attackerId: number,
    position: WorldPoint,
    attackRange: number,
): boolean {
    const attackPoint = assignments.get(attackerId);
    return attackPoint !== undefined
        && Number.isFinite(attackRange)
        && attackRange >= 0
        && Math.hypot(position.x - attackPoint.x, position.y - attackPoint.y) <= attackRange;
}

export function getCrossedGateThresholds(previousHp: number, currentHp: number, maxHp: number): readonly (50 | 25)[] {
    if (![previousHp, currentHp, maxHp].every(Number.isFinite) || maxHp <= 0 || currentHp >= previousHp) {
        return [];
    }
    const previousPercent = previousHp / maxHp * 100;
    const currentPercent = currentHp / maxHp * 100;
    return ([50, 25] as const).filter((threshold) => previousPercent > threshold && currentPercent <= threshold);
}
