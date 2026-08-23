export interface SoulLedgerSnapshot {
    readonly soulsProduced: number;
    readonly soulsCollected: number;
    readonly soulsCurrentlyOnArena: number;
    readonly soulsLost: 0;
}

export class SoulLedger {
    private soulsProduced = 0;
    private soulsCollected = 0;
    private soulsCurrentlyOnArena = 0;

    public recordProduced(value: number): void {
        if (!isPositiveFinite(value)) {
            return;
        }
        this.soulsProduced += value;
        this.soulsCurrentlyOnArena += value;
    }

    public recordCollected(value: number): void {
        if (!isPositiveFinite(value)) {
            return;
        }
        const collected = Math.min(value, this.soulsCurrentlyOnArena);
        this.soulsCollected += collected;
        this.soulsCurrentlyOnArena -= collected;
    }

    public getSnapshot(): SoulLedgerSnapshot {
        return Object.freeze({
            soulsProduced: this.soulsProduced,
            soulsCollected: this.soulsCollected,
            soulsCurrentlyOnArena: this.soulsCurrentlyOnArena,
            soulsLost: 0,
        });
    }
}

export interface SoulSpawnCandidate {
    readonly id: number;
    readonly x: number;
    readonly y: number;
}

export type SoulSpawnDecision =
    | Readonly<{ kind: "spawn" }>
    | Readonly<{ kind: "merge"; targetId: number }>
    | Readonly<{ kind: "collect-directly" }>;

export function getSoulSoftLimit(soulLimit: number): number {
    return Math.ceil(Math.max(0, soulLimit) * 0.8);
}

export function decideSoulSpawn(
    x: number,
    y: number,
    souls: readonly SoulSpawnCandidate[],
    soulLimit: number,
    localMergeRadius: number,
): SoulSpawnDecision {
    const softLimit = getSoulSoftLimit(soulLimit);
    if (souls.length >= softLimit) {
        const localTarget = findNearestSoul(x, y, souls, localMergeRadius);
        if (localTarget !== undefined) {
            return { kind: "merge", targetId: localTarget.id };
        }
    }
    if (souls.length < soulLimit) {
        return { kind: "spawn" };
    }
    const globalTarget = findNearestSoul(x, y, souls);
    return globalTarget === undefined
        ? { kind: "collect-directly" }
        : { kind: "merge", targetId: globalTarget.id };
}

export interface SoulPresentation {
    readonly scale: 1 | 1.15 | 1.35 | 1.55;
    readonly pulseStrength: 0.06 | 0.12;
}

export function getSoulPresentation(value: number): SoulPresentation {
    if (value >= 250) {
        return { scale: 1.55, pulseStrength: 0.12 };
    }
    if (value >= 100) {
        return { scale: 1.35, pulseStrength: 0.06 };
    }
    if (value >= 40) {
        return { scale: 1.15, pulseStrength: 0.06 };
    }
    return { scale: 1, pulseStrength: 0.06 };
}

function findNearestSoul(
    x: number,
    y: number,
    souls: readonly SoulSpawnCandidate[],
    radius = Number.POSITIVE_INFINITY,
): SoulSpawnCandidate | undefined {
    const maximumDistanceSquared = radius * radius;
    let nearest: SoulSpawnCandidate | undefined;
    let nearestDistanceSquared = Number.POSITIVE_INFINITY;
    for (const soul of souls) {
        const distanceSquared = (soul.x - x) ** 2 + (soul.y - y) ** 2;
        if (distanceSquared > maximumDistanceSquared) {
            continue;
        }
        if (distanceSquared < nearestDistanceSquared
            || (distanceSquared === nearestDistanceSquared && soul.id < (nearest?.id ?? Number.POSITIVE_INFINITY))) {
            nearest = soul;
            nearestDistanceSquared = distanceSquared;
        }
    }
    return nearest;
}

function isPositiveFinite(value: number): boolean {
    return Number.isFinite(value) && value > 0;
}
