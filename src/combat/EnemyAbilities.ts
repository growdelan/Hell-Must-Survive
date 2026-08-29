import type { WorldPoint } from "./Combat";

export type PressureAbilityRole = "longbowman" | "priest" | "exorcist" | "paladin" | "siege-engine";
export type EnemyAbilityPhase = "telegraph" | "active";
export type AbilityZoneKind = "consecration" | "exorcism";
export type AbilityZoneProfileId = "desktop" | "mobile";

export function getAbilityZoneLimit(activeTimeMs: number, profileId: AbilityZoneProfileId): number | undefined {
    const safeTimeMs = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    if (safeTimeMs < 360_000) {
        return undefined;
    }
    if (profileId === "mobile") {
        return safeTimeMs >= 540_000 ? 2 : 1;
    }
    return safeTimeMs >= 540_000 ? 3 : 2;
}

export interface EnemyAbilityDefinition {
    readonly role: PressureAbilityRole;
    readonly telegraphMs: number;
    readonly cooldownMs: number;
    readonly effect: EnemyAbilityEffectDefinition;
}

export type EnemyAbilityEffectDefinition =
    | { readonly kind: "projectile"; readonly speed: number; readonly damage: number }
    | { readonly kind: "support"; readonly radius: number; readonly durationMs: number; readonly heal: number;
        readonly speedMultiplier: number; readonly attackCooldownMultiplier: number }
    | { readonly kind: "zone"; readonly radius: number; readonly durationMs: number; readonly tickMs: number;
        readonly damage: number; readonly speedMultiplier: number; readonly suppressesCorruption: boolean;
        readonly suppressesBrood: boolean }
    | { readonly kind: "charge-impact"; readonly speed: number; readonly radius: number; readonly damage: number;
        readonly speedMultiplier: number; readonly slowDurationMs: number }
    | { readonly kind: "siege-impact"; readonly gateDamage: number; readonly radius: number;
        readonly leviathanDamage: number };

export interface EnemyAbilityTelegraph {
    readonly role: PressureAbilityRole;
    readonly phase: "telegraph";
    readonly startedAtMs: number;
    readonly resolvesAtMs: number;
    readonly target: WorldPoint;
    readonly definition: EnemyAbilityDefinition;
}

export interface EnemyAbilityExecution {
    readonly role: PressureAbilityRole;
    readonly phase: "active";
    readonly executedAtMs: number;
    readonly target: WorldPoint;
    readonly definition: EnemyAbilityDefinition;
    readonly effect: EnemyAbilityEffectDefinition;
}

export const enemyAbilityDefinitions = {
    longbowman: {
        role: "longbowman", telegraphMs: 850, cooldownMs: 1_900,
        effect: { kind: "projectile", speed: 600, damage: 24 },
    },
    priestSupport: {
        role: "priest", telegraphMs: 1_200, cooldownMs: 6_500,
        effect: {
            kind: "support", radius: 210, durationMs: 3_200, heal: 20,
            speedMultiplier: 1.10, attackCooldownMultiplier: 0.88,
        },
    },
    priestConsecration: {
        role: "priest", telegraphMs: 1_200, cooldownMs: 6_500,
        effect: {
            kind: "zone", radius: 150, durationMs: 2_600, tickMs: 850, damage: 14,
            speedMultiplier: 0.82, suppressesCorruption: false, suppressesBrood: false,
        },
    },
    exorcist: {
        role: "exorcist", telegraphMs: 1_400, cooldownMs: 8_000,
        effect: {
            kind: "zone", radius: 190, durationMs: 3_200, tickMs: 900, damage: 15,
            speedMultiplier: 0.80, suppressesCorruption: true, suppressesBrood: true,
        },
    },
    paladin: {
        role: "paladin", telegraphMs: 850, cooldownMs: 5_500,
        effect: {
            kind: "charge-impact", speed: 620, radius: 110, damage: 60,
            speedMultiplier: 0.75, slowDurationMs: 1_000,
        },
    },
    siegeEngine: {
        role: "siege-engine", telegraphMs: 1_300, cooldownMs: 4_400,
        effect: { kind: "siege-impact", gateDamage: 78, radius: 180, leviathanDamage: 60 },
    },
} as const satisfies Readonly<Record<string, EnemyAbilityDefinition>>;

export interface EnemyAbilityScheduleDefinition {
    readonly firstCooldownMinMs: number;
    readonly firstCooldownMaxMs: number;
    readonly minimumStartGapMs: number;
}

export const enemyAbilityScheduleDefinitions: Readonly<Record<PressureAbilityRole, EnemyAbilityScheduleDefinition>> = {
    longbowman: { firstCooldownMinMs: 1_200, firstCooldownMaxMs: 2_200, minimumStartGapMs: 700 },
    priest: { firstCooldownMinMs: 2_400, firstCooldownMaxMs: 4_200, minimumStartGapMs: 1_200 },
    exorcist: { firstCooldownMinMs: 2_800, firstCooldownMaxMs: 4_800, minimumStartGapMs: 1_800 },
    paladin: { firstCooldownMinMs: 3_000, firstCooldownMaxMs: 4_500, minimumStartGapMs: 1_200 },
    "siege-engine": { firstCooldownMinMs: 2_500, firstCooldownMaxMs: 4_000, minimumStartGapMs: 1_500 },
};

export function resolveFirstEnemyAbilityCooldown(role: PressureAbilityRole, randomValue: number): number {
    const definition = enemyAbilityScheduleDefinitions[role];
    const normalized = Number.isFinite(randomValue) ? Math.max(0, Math.min(1, randomValue)) : 0;
    return definition.firstCooldownMinMs
        + (definition.firstCooldownMaxMs - definition.firstCooldownMinMs) * normalized;
}

export interface EnemyAbilityStartCandidate {
    readonly enemyId: number;
    readonly role: PressureAbilityRole;
    readonly plannedAtMs: number;
}

export interface EnemySupportBuff {
    readonly remainingMs: number;
    readonly speedMultiplier: number;
    readonly attackCooldownMultiplier: number;
}

export function resolveEnemySupportMultipliers(
    buffs: readonly EnemySupportBuff[],
): { readonly speedMultiplier: number; readonly attackCooldownMultiplier: number } {
    const active = buffs.filter((buff) => buff.remainingMs > 0);
    return {
        speedMultiplier: active.reduce((strongest, buff) => Math.max(strongest, buff.speedMultiplier), 1),
        attackCooldownMultiplier: active.reduce(
            (strongest, buff) => Math.min(strongest, buff.attackCooldownMultiplier),
            1,
        ),
    };
}

export class EnemyAbilityScheduler {
    private readonly lastStartByRole = new Map<PressureAbilityRole, number>();

    public selectStarts(
        candidates: readonly EnemyAbilityStartCandidate[],
        activeTimeMs: number,
    ): ReadonlySet<number> {
        const now = Math.max(0, Number.isFinite(activeTimeMs) ? activeTimeMs : 0);
        const starts = new Set<number>();
        const startedRoles = new Set<PressureAbilityRole>();
        const ordered = [...candidates].sort((left, right) =>
            left.plannedAtMs - right.plannedAtMs
            || (left.role < right.role ? -1 : left.role > right.role ? 1 : 0)
            || left.enemyId - right.enemyId);

        for (const candidate of ordered) {
            if (candidate.plannedAtMs > now || startedRoles.has(candidate.role)) {
                continue;
            }
            const lastStart = this.lastStartByRole.get(candidate.role) ?? Number.NEGATIVE_INFINITY;
            if (now - lastStart < enemyAbilityScheduleDefinitions[candidate.role].minimumStartGapMs) {
                continue;
            }
            starts.add(candidate.enemyId);
            startedRoles.add(candidate.role);
            this.lastStartByRole.set(candidate.role, now);
        }
        return starts;
    }
}

export function getPriestAbility(useCount: number): EnemyAbilityDefinition {
    return Math.max(0, Math.floor(useCount)) % 2 === 0
        ? enemyAbilityDefinitions.priestSupport
        : enemyAbilityDefinitions.priestConsecration;
}

export function beginEnemyAbility(
    definition: EnemyAbilityDefinition,
    target: WorldPoint,
    activeTimeMs: number,
): EnemyAbilityTelegraph {
    const startedAtMs = Math.max(0, Number.isFinite(activeTimeMs) ? activeTimeMs : 0);
    return {
        role: definition.role,
        phase: "telegraph",
        startedAtMs,
        resolvesAtMs: startedAtMs + definition.telegraphMs,
        target: { x: target.x, y: target.y },
        definition,
    };
}

export function executeEnemyAbility(
    telegraph: EnemyAbilityTelegraph,
    activeTimeMs: number,
): EnemyAbilityExecution | undefined {
    if (activeTimeMs < telegraph.resolvesAtMs) {
        return undefined;
    }
    return {
        role: telegraph.role,
        phase: "active",
        executedAtMs: activeTimeMs,
        target: { ...telegraph.target },
        definition: telegraph.definition,
        effect: telegraph.definition.effect,
    };
}

export interface TimedSlow {
    readonly speedMultiplier: number;
    readonly endsAtMs: number;
}

export function resolveStrongestSlowMultiplier(effects: readonly TimedSlow[], activeTimeMs: number): number {
    const strongest = effects
        .filter((effect) => effect.endsAtMs > activeTimeMs)
        .reduce((minimum, effect) => Math.min(minimum, effect.speedMultiplier), 1);
    return Math.max(0.7, Math.min(1, strongest));
}

export function isPointInAbilityRadius(origin: WorldPoint, target: WorldPoint, radius: number): boolean {
    return Math.hypot(target.x - origin.x, target.y - origin.y) <= Math.max(0, radius);
}

export function resolveProjectilePosition(
    origin: WorldPoint,
    lockedTarget: WorldPoint,
    speed: number,
    elapsedMs: number,
): WorldPoint {
    const distance = Math.hypot(lockedTarget.x - origin.x, lockedTarget.y - origin.y);
    if (distance === 0) {
        return { ...origin };
    }
    const travelled = Math.max(0, elapsedMs) / 1_000 * Math.max(0, speed);
    return {
        x: origin.x + (lockedTarget.x - origin.x) / distance * travelled,
        y: origin.y + (lockedTarget.y - origin.y) / distance * travelled,
    };
}

export function resolveSiegeImpact(
    impact: WorldPoint,
    leviathan: WorldPoint,
): { readonly gateDamage: number; readonly leviathanDamage: number } {
    const effect = enemyAbilityDefinitions.siegeEngine.effect;
    return {
        gateDamage: effect.gateDamage,
        leviathanDamage: isPointInAbilityRadius(impact, leviathan, effect.radius) ? effect.leviathanDamage : 0,
    };
}

export interface ZoneTickResolution {
    readonly due: boolean;
    readonly appliesDamage: boolean;
    readonly nextTickAtMs: number;
}

export function resolveZoneTick(
    nextTickAtMs: number,
    tickMs: number,
    activeTimeMs: number,
    targetInside: boolean,
    protectionMs: number,
): ZoneTickResolution {
    if (activeTimeMs < nextTickAtMs) {
        return { due: false, appliesDamage: false, nextTickAtMs };
    }
    const safeTickMs = Number.isFinite(tickMs) && tickMs > 0 ? tickMs : 1;
    const elapsedTicks = Math.floor((activeTimeMs - nextTickAtMs) / safeTickMs) + 1;
    return {
        due: true,
        appliesDamage: targetInside && protectionMs <= 0,
        nextTickAtMs: nextTickAtMs + elapsedTicks * safeTickMs,
    };
}

export interface PooledTimedEffect {
    readonly endsAtMs: number;
}

export interface CategorizedTimedEffect extends PooledTimedEffect {
    readonly kind: string;
    readonly startsAtMs: number;
}

export class CategorizedTimedEffectPool<T extends CategorizedTimedEffect> {
    private readonly slots: Array<T | undefined>;

    public constructor(capacity: number) {
        this.slots = Array.from({ length: Math.max(0, Math.floor(capacity)) });
    }

    public acquire(effect: T, activeTimeMs: number, categoryLimit: number): "acquired" | "replaced" | "rejected" {
        const safeLimit = Math.max(0, Math.floor(Number.isFinite(categoryLimit) ? categoryLimit : 0));
        if (safeLimit === 0) {
            return "rejected";
        }
        this.releaseExpired(activeTimeMs);
        const sameCategorySlots = this.slots.flatMap((candidate, index) =>
            candidate?.kind === effect.kind ? [{ effect: candidate, index }] : []);
        if (sameCategorySlots.length >= safeLimit) {
            const oldest = sameCategorySlots.reduce((current, candidate) =>
                candidate.effect.startsAtMs < current.effect.startsAtMs
                || (candidate.effect.startsAtMs === current.effect.startsAtMs && candidate.index < current.index)
                    ? candidate
                    : current);
            this.slots[oldest.index] = effect;
            return "replaced";
        }
        const freeSlot = this.slots.findIndex((candidate) => candidate === undefined);
        if (freeSlot < 0) {
            return "rejected";
        }
        this.slots[freeSlot] = effect;
        return "acquired";
    }

    public active(activeTimeMs: number): T[] {
        this.releaseExpired(activeTimeMs);
        return this.slots.filter((effect): effect is T => effect !== undefined);
    }

    public enforceCategoryLimit(kind: T["kind"], activeTimeMs: number, categoryLimit: number): void {
        const safeLimit = Math.max(0, Math.floor(Number.isFinite(categoryLimit) ? categoryLimit : 0));
        this.releaseExpired(activeTimeMs);
        const sameCategorySlots = this.slots.flatMap((candidate, index) =>
            candidate?.kind === kind ? [{ effect: candidate, index }] : []);
        sameCategorySlots.sort((left, right) =>
            left.effect.startsAtMs - right.effect.startsAtMs || left.index - right.index);
        for (const candidate of sameCategorySlots.slice(0, Math.max(0, sameCategorySlots.length - safeLimit))) {
            this.slots[candidate.index] = undefined;
        }
    }

    public clear(): void {
        this.slots.fill(undefined);
    }

    private releaseExpired(activeTimeMs: number): void {
        for (let index = 0; index < this.slots.length; index += 1) {
            if (this.slots[index] !== undefined && this.slots[index]!.endsAtMs <= activeTimeMs) {
                this.slots[index] = undefined;
            }
        }
    }
}

export class TimedEffectPool<T extends PooledTimedEffect> {
    private readonly slots: Array<T | undefined>;

    public constructor(capacity: number) {
        this.slots = Array.from({ length: Math.max(0, Math.floor(capacity)) });
    }

    public acquire(effect: T, activeTimeMs: number): boolean {
        const slot = this.slots.findIndex((candidate) => candidate === undefined || candidate.endsAtMs <= activeTimeMs);
        if (slot < 0) {
            return false;
        }
        this.slots[slot] = effect;
        return true;
    }

    public active(activeTimeMs: number): T[] {
        return this.slots.filter((effect): effect is T => effect !== undefined && effect.endsAtMs > activeTimeMs);
    }

    public clear(): void {
        this.slots.fill(undefined);
    }
}
