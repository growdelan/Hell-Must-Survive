import type { EnemyRole, WorldBounds, WorldPoint } from "../combat/Combat";
import { isEliteEnemyRole } from "../combat/EnemyDefinitions";

export type TransformationRecoveryKind = "awakens" | "ascendant";

export interface TransformationState {
    readonly gluttonyAwakened: boolean;
    readonly abyssAwakened: boolean;
    readonly hellspawnAwakened: boolean;
    readonly ascendant: boolean;
}

export interface TransformationRecoveryProfile {
    readonly healingFraction: number;
    readonly protectionMs: number;
    readonly radius: number;
    readonly regularDisplacement: number;
    readonly eliteDisplacement: number;
}

export interface RecoveryEnemy extends WorldPoint {
    readonly id: number;
    readonly role: EnemyRole | "gabriel";
    readonly collisionRadius: number;
}

export interface RecoveryGateBounds extends WorldPoint {
    readonly width: number;
    readonly height: number;
}

export interface TransformationRecoveryBatch {
    readonly healingAmount: number;
    readonly protectionUntilMs: number;
    readonly vfxUntilMs: number;
    readonly vfxRadius: number;
    readonly clearsTemporarySlows: boolean;
    readonly enemyPositions: readonly Readonly<{ id: number; x: number; y: number }>[];
}

export const transformationRecoveryProfiles: Readonly<Record<
    TransformationRecoveryKind,
    TransformationRecoveryProfile
>> = Object.freeze({
    awakens: Object.freeze({
        healingFraction: 0.12,
        protectionMs: 900,
        radius: 200,
        regularDisplacement: 80,
        eliteDisplacement: 20,
    }),
    ascendant: Object.freeze({
        healingFraction: 0.10,
        protectionMs: 1_200,
        radius: 280,
        regularDisplacement: 140,
        eliteDisplacement: 50,
    }),
});

const centerDirectionStep = Math.PI * (3 - Math.sqrt(5));

export class TransformationRecoveryQueue {
    private readonly pending: TransformationRecoveryKind[] = [];

    public observe(before: TransformationState, after: TransformationState): void {
        if (!hasAwakened(before) && hasAwakened(after)) {
            this.pending.push("awakens");
        }
        if (!before.ascendant && after.ascendant) {
            this.pending.push("ascendant");
        }
    }

    public consume(active: boolean): readonly TransformationRecoveryKind[] {
        if (!active || this.pending.length === 0) {
            return [];
        }
        return this.pending.splice(0);
    }

    public get size(): number {
        return this.pending.length;
    }
}

export function getTransformationDisplacement(role: EnemyRole | "gabriel", profile: TransformationRecoveryProfile): number {
    if (role === "gabriel") return 0;
    return isEliteEnemyRole(role) ? profile.eliteDisplacement : profile.regularDisplacement;
}

export function resolveTransformationDisplacement(
    origin: WorldPoint,
    enemy: RecoveryEnemy,
    profile: TransformationRecoveryProfile,
    world: WorldBounds,
    gate: RecoveryGateBounds,
): WorldPoint {
    const distance = Math.hypot(enemy.x - origin.x, enemy.y - origin.y);
    if (distance > profile.radius) {
        return { x: enemy.x, y: enemy.y };
    }

    const displacement = getTransformationDisplacement(enemy.role, profile);
    if (distance === 0 && displacement < 0) {
        return { x: enemy.x, y: enemy.y };
    }
    const direction = distance === 0
        ? directionFromEnemyId(enemy.id)
        : { x: (enemy.x - origin.x) / distance, y: (enemy.y - origin.y) / distance };
    const appliedDisplacement = displacement < 0 ? Math.max(displacement, -distance) : displacement;
    const target = {
        x: clamp(
            enemy.x + direction.x * appliedDisplacement,
            world.left + enemy.collisionRadius,
            world.right - enemy.collisionRadius,
        ),
        y: clamp(
            enemy.y + direction.y * appliedDisplacement,
            world.top + enemy.collisionRadius,
            world.bottom - enemy.collisionRadius,
        ),
    };

    return clipBeforeGate(enemy, target, enemy.collisionRadius, gate);
}

export function resolveTransformationRecoveryBatch(
    recoveries: readonly TransformationRecoveryKind[],
    activeTimeMs: number,
    leviathanMaxHp: number,
    origin: WorldPoint,
    enemies: readonly RecoveryEnemy[],
    world: WorldBounds,
    gate: RecoveryGateBounds,
    profileOverrides: Readonly<Partial<Record<TransformationRecoveryKind, TransformationRecoveryProfile>>> = {},
): TransformationRecoveryBatch | undefined {
    if (recoveries.length === 0) {
        return undefined;
    }

    const safeActiveTimeMs = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    const safeMaxHp = Number.isFinite(leviathanMaxHp) ? Math.max(0, leviathanMaxHp) : 0;
    let healingAmount = 0;
    let protectionUntilMs = safeActiveTimeMs;
    let vfxRadius = 0;
    let positions = enemies.map((enemy) => ({ ...enemy }));
    for (const recovery of recoveries) {
        const profile = profileOverrides[recovery] ?? transformationRecoveryProfiles[recovery];
        healingAmount += safeMaxHp * profile.healingFraction;
        protectionUntilMs = Math.max(protectionUntilMs, safeActiveTimeMs + profile.protectionMs);
        vfxRadius = Math.max(vfxRadius, profile.radius);
        positions = positions.map((enemy) => ({
            ...enemy,
            ...resolveTransformationDisplacement(origin, enemy, profile, world, gate),
        }));
    }

    return {
        healingAmount,
        protectionUntilMs,
        vfxUntilMs: protectionUntilMs,
        vfxRadius,
        clearsTemporarySlows: true,
        enemyPositions: positions.map(({ id, x, y }) => ({ id, x, y })),
    };
}

export function isTransformationDamageProtected(
    target: "leviathan" | "gate",
    activeTimeMs: number,
    protectionUntilMs: number,
): boolean {
    return target === "leviathan" && activeTimeMs < protectionUntilMs;
}

export function resolveTransformationLeviathanDamage(
    enemyDamage: number,
    gabrielDamage: number,
    activeTimeMs: number,
    protectionUntilMs: number,
): number {
    return isTransformationDamageProtected("leviathan", activeTimeMs, protectionUntilMs)
        ? 0
        : enemyDamage + gabrielDamage;
}

function hasAwakened(state: TransformationState): boolean {
    return state.gluttonyAwakened || state.abyssAwakened || state.hellspawnAwakened;
}

function directionFromEnemyId(enemyId: number): WorldPoint {
    const angle = Math.abs(Math.trunc(enemyId)) * centerDirectionStep;
    return { x: Math.cos(angle), y: Math.sin(angle) };
}

function clipBeforeGate(
    start: WorldPoint,
    target: WorldPoint,
    radius: number,
    gate: RecoveryGateBounds,
): WorldPoint {
    const rectangle = {
        left: gate.x - gate.width / 2 - radius,
        right: gate.x + gate.width / 2 + radius,
        top: gate.y - gate.height / 2 - radius,
        bottom: gate.y + gate.height / 2 + radius,
    };
    if (isStrictlyInside(start, rectangle)) {
        return !isStrictlyInside(target, rectangle) && isMovingOutOfRectangle(start, target, rectangle)
            ? target
            : { x: start.x, y: start.y };
    }
    if (isInside(start, rectangle)) {
        return movesIntoRectangleInterior(start, target, rectangle)
            ? { x: start.x, y: start.y }
            : target;
    }

    const entry = getSegmentRectangleEntry(start, target, rectangle);
    if (entry === undefined) {
        return target;
    }

    const dx = target.x - start.x;
    const dy = target.y - start.y;
    const distance = Math.hypot(dx, dy);
    const safeEntry = Math.max(0, entry - (distance === 0 ? 0 : 0.01 / distance));
    return { x: start.x + dx * safeEntry, y: start.y + dy * safeEntry };
}

function movesIntoRectangleInterior(start: WorldPoint, target: WorldPoint, rectangle: WorldBounds): boolean {
    const dx = target.x - start.x;
    const dy = target.y - start.y;
    const inwardDirections: boolean[] = [];
    if (start.x === rectangle.left) {
        inwardDirections.push(dx > 0);
    }
    if (start.x === rectangle.right) {
        inwardDirections.push(dx < 0);
    }
    if (start.y === rectangle.top) {
        inwardDirections.push(dy > 0);
    }
    if (start.y === rectangle.bottom) {
        inwardDirections.push(dy < 0);
    }
    return inwardDirections.length > 0 && inwardDirections.every(Boolean);
}

function isMovingOutOfRectangle(start: WorldPoint, target: WorldPoint, rectangle: WorldBounds): boolean {
    const dx = target.x - start.x;
    const dy = target.y - start.y;
    const distances = {
        left: start.x - rectangle.left,
        right: rectangle.right - start.x,
        top: start.y - rectangle.top,
        bottom: rectangle.bottom - start.y,
    };
    const nearest = Math.min(distances.left, distances.right, distances.top, distances.bottom);
    return (distances.left === nearest && dx < 0)
        || (distances.right === nearest && dx > 0)
        || (distances.top === nearest && dy < 0)
        || (distances.bottom === nearest && dy > 0);
}

function getSegmentRectangleEntry(
    start: WorldPoint,
    target: WorldPoint,
    rectangle: WorldBounds,
): number | undefined {
    const dx = target.x - start.x;
    const dy = target.y - start.y;
    let entry = 0;
    let exit = 1;
    const edges: readonly [number, number][] = [
        [-dx, start.x - rectangle.left],
        [dx, rectangle.right - start.x],
        [-dy, start.y - rectangle.top],
        [dy, rectangle.bottom - start.y],
    ];
    for (const [direction, distance] of edges) {
        if (direction === 0) {
            if (distance < 0) {
                return undefined;
            }
            continue;
        }
        const ratio = distance / direction;
        if (direction < 0) {
            entry = Math.max(entry, ratio);
        } else {
            exit = Math.min(exit, ratio);
        }
        if (entry > exit) {
            return undefined;
        }
    }
    return entry >= 0 && entry <= 1 ? entry : undefined;
}

function isInside(point: WorldPoint, rectangle: WorldBounds): boolean {
    return point.x >= rectangle.left && point.x <= rectangle.right
        && point.y >= rectangle.top && point.y <= rectangle.bottom;
}

function isStrictlyInside(point: WorldPoint, rectangle: WorldBounds): boolean {
    return point.x > rectangle.left && point.x < rectangle.right
        && point.y > rectangle.top && point.y < rectangle.bottom;
}

function clamp(value: number, minimum: number, maximum: number): number {
    return Math.min(maximum, Math.max(minimum, value));
}
