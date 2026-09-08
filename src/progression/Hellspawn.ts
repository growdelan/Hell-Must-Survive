import type { WorldPoint } from "../combat/Combat";
import { SeededRandom } from "./SeededRandom";
import { corruptionBalanceProfile } from "../corruption/CorruptionBalance";

export const hellspawnAwakeningThreshold = 4;
export const hellspawnAscendantThreshold = 10;
export const parasiticBirthRange = 165;
export const exorcismBroodActivityMultiplier = 0.7;

export type BroodKind = "larva" | "parasite" | "hellspawn" | "imp";
export type BroodLifecycle = "maturing" | "seeking" | "hunting";
export type BroodSpawnSource = "standard" | "devour" | "corruption" | "awakens-variant" | "eternal-swarm";
export type EnemyDeathProvenance = "standard" | "devour" | "feedingTentacles" | "infernalSpines"
    | "hellspawnAttack" | "broodExplosion" | "corruptionFire" | "corruptionImp"
    | "corruptionRift" | "corruptionSpikes" | "gateMoat" | "gateArtillery" | "gateChains" | "gateRetaliation"
    | "gatePulse" | "gateBattlements" | "gateMaw" | "gateBrandExplosion"
    | "scorched-chains" | "bastion-feast" | "doom-spores" | "abyssal-maw" | "living-artillery" | "hunger-of-ruin" | "terrain-altar";

export interface HellspawnRanks {
    readonly broodWithin: number;
    readonly parasiticBirth: number;
    readonly infernalSpines: number;
    readonly livingCarcass: number;
    readonly broodmother: number;
}

export interface BroodTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
}

export interface BroodEntitySnapshot extends WorldPoint {
    readonly id: number;
    readonly kind: BroodKind;
    readonly lifecycle: BroodLifecycle;
    readonly remainingMs: number;
    readonly spawnSource: BroodSpawnSource;
    readonly activityMultiplier: number;
}

export interface BroodHit {
    readonly sourceId: number;
    readonly targetId: number;
    readonly damage: number;
    readonly provenance: "hellspawnAttack" | "broodExplosion" | "corruptionImp";
    readonly infects: boolean;
}

export interface BroodExplosion extends WorldPoint {
    readonly sourceId: number;
    readonly radius: number;
    readonly damage: number;
    readonly corruptionRadius: number;
    readonly provenance: "broodExplosion";
}

export interface BroodEndEvent extends WorldPoint {
    readonly instanceId: number;
    readonly kind: BroodKind;
    readonly spawnSource: BroodSpawnSource;
    readonly cause: "timeout" | "contact";
}

export interface BroodAdvanceResult {
    readonly ended: readonly BroodEndEvent[];
    readonly hits: readonly BroodHit[];
    readonly explosions: readonly BroodExplosion[];
    readonly transformedIds: readonly number[];
    readonly recycledIds: readonly number[];
}

export interface BroodSystemConfig {
    readonly maxActive: number;
    readonly poolCapacity?: number;
    readonly impLimit?: number;
}

export interface InfernalSpinesProfile {
    readonly cooldownMs: number;
    readonly range: number;
    readonly damage: number;
    readonly targetCount: number;
}

export interface BroodDefeatInput extends WorldPoint {
    readonly enemyId: number;
    readonly soulsValue: number;
    readonly infected: boolean;
    readonly provenance: EnemyDeathProvenance;
    readonly distanceFromLeviathan: number;
}

export interface BroodDefeatResolution {
    readonly soulsValue: number;
    readonly spawned: readonly BroodEntitySnapshot[];
}

export function getBroodWithinChance(rank: number): number {
    return [0, 0.25, 0.38, 0.50][clampRank(rank)]!;
}

export function getBroodmotherIntervalMs(rank: number): number | undefined {
    return [undefined, 6500, 5000, 3400][clampRank(rank)];
}

interface BroodSlot {
    instanceId: number;
    readonly id: number;
    active: boolean;
    kind: BroodKind;
    lifecycle: BroodLifecycle;
    x: number;
    y: number;
    remainingMs: number;
    attackCooldownMs: number;
    spawnSource: BroodSpawnSource;
}

const larvaMaturationMs = 1100;
const parasiteLifetimeMs = 3000;
const hellspawnLifetimeMs = 11_000;
const emptyRanks: HellspawnRanks = {
    broodWithin: 0,
    parasiticBirth: 0,
    infernalSpines: 0,
    livingCarcass: 0,
    broodmother: 0,
};

export class BroodSystem {
    private readonly slots: BroodSlot[];
    private nextInstanceId = 1;
    private ranks: HellspawnRanks = emptyRanks;
    private ascendant = false;
    private broodmotherAccumulatorMs = 0;
    private activeCount = 0;
    private impActiveCount = 0;
    private readonly impLimit: number;
    private awakensVariant?: "brood-bloom" | "molting-brood";
    private swarmAccumulatorMs = 0;

    public constructor(
        config: BroodSystemConfig,
        seed = 1,
        private readonly random = new SeededRandom(seed),
    ) {
        const maxActive = toPositiveInteger(config.maxActive);
        const capacity = Math.max(maxActive, toPositiveInteger(config.poolCapacity ?? maxActive));
        this.configuredLimit = maxActive;
        this.impLimit = Math.max(1, toPositiveInteger(config.impLimit ?? maxActive));
        this.slots = Array.from({ length: capacity + 3 }, (_, index) => ({
            id: index + 1,
            instanceId: 0,
            active: false,
            kind: "larva" as const,
            lifecycle: "maturing" as const,
            x: 0,
            y: 0,
            remainingMs: 0,
            attackCooldownMs: 0,
            spawnSource: "standard",
        }));
    }

    private readonly configuredLimit: number;

    public setBuild(ranks: HellspawnRanks, ascendant: boolean): void {
        this.ranks = {
            broodWithin: clampRank(ranks.broodWithin),
            parasiticBirth: clampRank(ranks.parasiticBirth),
            infernalSpines: clampRank(ranks.infernalSpines),
            livingCarcass: clampRank(ranks.livingCarcass),
            broodmother: clampRank(ranks.broodmother),
        };
        this.ascendant = ascendant;
    }

    public getActive(): readonly BroodEntitySnapshot[] {
        return this.slots.filter((slot) => slot.active).map((slot) => this.snapshot(slot));
    }

    public getActiveLimit(): number {
        const buildLimit = 4 + this.ranks.broodWithin * 2 + this.ranks.broodmother * 2 + (this.ascendant ? 4 : 0);
        return Math.min(this.configuredLimit, buildLimit) + (this.awakensVariant === "brood-bloom" ? 3 : 0);
    }

    public spawn(
        kind: BroodKind,
        origin: WorldPoint,
        spawnSource: BroodSpawnSource = kind === "imp" ? "corruption" : "standard",
    ): BroodEntitySnapshot | undefined {
        const swarmCount = this.slots.filter((slot) => slot.active && slot.spawnSource === "eternal-swarm").length;
        const isSwarm = spawnSource === "eternal-swarm";
        if (isSwarm && (this.awakensVariant !== "molting-brood" || swarmCount >= 3)) return undefined;
        const kindLimitReached = kind === "imp"
            ? this.impActiveCount >= this.impLimit
            : this.activeCount - this.impActiveCount - swarmCount >= this.getActiveLimit();
        if (!isSwarm && (this.activeCount - swarmCount >= this.configuredLimit
            + (this.awakensVariant === "brood-bloom" ? 3 : 0) || kindLimitReached)) {
            return undefined;
        }
        const slot = this.slots.find((candidate) => !candidate.active);
        if (slot === undefined) {
            return undefined;
        }
        activateSlot(slot, kind, origin);
        slot.instanceId = this.nextInstanceId++;
        slot.spawnSource = spawnSource;
        if (kind !== "imp" && kind !== "larva" && this.awakensVariant === "brood-bloom") slot.remainingMs *= 1.25;
        this.activeCount += 1;
        this.impActiveCount += kind === "imp" ? 1 : 0;
        return this.snapshot(slot);
    }

    public handleEnemyDeath(
        origin: WorldPoint,
        distanceFromLeviathan: number,
        provenance: EnemyDeathProvenance,
        isBirthSuppressed: (point: WorldPoint) => boolean = () => false,
    ): readonly BroodEntitySnapshot[] {
        if (provenance === "broodExplosion") {
            return [];
        }
        const spawned: BroodEntitySnapshot[] = [];
        const broodChance = getBroodWithinChance(this.ranks.broodWithin);
        if (this.random.next() < broodChance) {
            pushIfDefined(spawned, this.spawnUnlessSuppressed("larva", origin, isBirthSuppressed));
        }
        if (distanceFromLeviathan <= parasiticBirthRange && this.ranks.parasiticBirth > 0) {
            const parasiteCount = this.ranks.parasiticBirth;
            for (let index = 0; index < parasiteCount; index += 1) {
                pushIfDefined(spawned, this.spawnUnlessSuppressed(
                    "parasite",
                    offsetOrigin(origin, index),
                    isBirthSuppressed,
                ));
            }
        }
        if (this.ascendant) {
            pushIfDefined(spawned, this.spawnUnlessSuppressed("hellspawn", offsetOrigin(origin, 3), isBirthSuppressed));
        }
        return spawned;
    }

    public spawnFromDevour(origin: WorldPoint, birthsSuppressed = false): BroodEntitySnapshot | undefined {
        if (birthsSuppressed || this.random.next() >= 0.45) {
            return undefined;
        }
        return this.spawn("larva", origin, "devour");
    }

    public spawnFromAwakens(
        origin: WorldPoint,
        isBirthSuppressed: (point: WorldPoint) => boolean = () => false,
    ): readonly BroodEntitySnapshot[] {
        const spawned: BroodEntitySnapshot[] = [];
        for (let index = 0; index < 3; index += 1) {
            const spawnOrigin = offsetOrigin(origin, index);
            if (isBirthSuppressed(spawnOrigin)) continue;
            pushIfDefined(spawned, this.spawn("larva", spawnOrigin, "awakens-variant"));
        }
        return spawned;
    }

    public activateAwakensVariant(variant: "brood-bloom" | "molting-brood", origin: WorldPoint): void {
        if (this.awakensVariant !== undefined) return;
        this.awakensVariant = variant;
        if (variant === "brood-bloom") {
            for (const slot of this.slots) {
                if (slot.active && slot.kind !== "imp" && slot.kind !== "larva") slot.remainingMs *= 1.25;
            }
        } else {
            for (let index = 0; index < 3; index += 1) {
                this.spawn("hellspawn", offsetOrigin(origin, index), "eternal-swarm");
            }
        }
    }

    public advance(
        deltaMs: number,
        leviathan: WorldPoint,
        targets: readonly BroodTarget[],
        isCorrupted: (point: WorldPoint) => boolean = () => false,
        isSuppressed: (point: WorldPoint) => boolean = () => false,
        impDamageMultiplier = 1,
    ): BroodAdvanceResult {
        if (!Number.isFinite(deltaMs) || deltaMs <= 0) {
            return { hits: [], explosions: [], transformedIds: [], recycledIds: [], ended: [] };
        }
        if (this.awakensVariant === "molting-brood") {
            const missing = 3 - this.slots.filter((slot) => slot.active && slot.spawnSource === "eternal-swarm").length;
            this.swarmAccumulatorMs = missing > 0 ? this.swarmAccumulatorMs + deltaMs : 0;
            while (this.swarmAccumulatorMs >= 6_000) {
                this.swarmAccumulatorMs -= 6_000;
                if (this.spawn("hellspawn", leviathan, "eternal-swarm") === undefined) break;
                if (this.slots.filter((slot) => slot.active && slot.spawnSource === "eternal-swarm").length === 3) {
                    this.swarmAccumulatorMs = 0;
                }
            }
        }
        const hits: BroodHit[] = [];
        const explosions: BroodExplosion[] = [];
        const transformedIds: number[] = [];
        const recycledIds: number[] = [];
        const ended: BroodEndEvent[] = [];
        if (!isSuppressed(leviathan)) {
            this.advanceBroodmother(deltaMs, leviathan);
        }

        for (const slot of this.slots) {
            if (!slot.active) {
                continue;
            }
            const activityMultiplier = isSuppressed(slot) ? exorcismBroodActivityMultiplier : 1;
            slot.remainingMs -= deltaMs;
            const nextAttackCooldownMs = slot.attackCooldownMs - deltaMs * activityMultiplier;
            slot.attackCooldownMs = nextAttackCooldownMs <= Number.EPSILON * 1_000 ? 0 : nextAttackCooldownMs;
            if (slot.kind === "larva") {
                if (slot.remainingMs <= 0) {
                    transformSlot(slot, "hellspawn");
                    if (this.awakensVariant === "brood-bloom") slot.remainingMs *= 1.25;
                    transformedIds.push(slot.id);
                }
                continue;
            }

            const target = nearestTarget(slot, targets);
            if (target !== undefined) {
                const corruptedMultiplier = isCorrupted(slot) ? 1.35 : 1;
                moveTowards(
                    slot,
                    target,
                    deltaMs,
                    (slot.kind === "parasite" ? 245 : 145) * corruptedMultiplier * activityMultiplier,
                );
                const distance = Math.hypot(target.x - slot.x, target.y - slot.y);
                if (distance <= (slot.kind === "parasite" ? 30 : 42) && slot.attackCooldownMs <= 0) {
                    const infectChance = [0, 0.35, 0.6, 0.85][this.ranks.parasiticBirth]!;
                    hits.push({
                        sourceId: slot.id,
                        targetId: target.id,
                        damage: (slot.kind === "parasite" ? 12 + this.ranks.parasiticBirth * 7
                            : slot.kind === "imp"
                                ? corruptionBalanceProfile.impDamage * finiteMultiplier(
                                    isSuppressed(slot) ? 1 : impDamageMultiplier,
                                )
                                : 16) * (slot.kind !== "imp" && this.awakensVariant === "molting-brood" ? 1.25 : 1),
                        provenance: slot.kind === "imp" ? "corruptionImp" : "hellspawnAttack",
                        infects: slot.kind === "parasite" && this.random.next() < infectChance,
                    });
                    if (slot.kind === "parasite") {
                        ended.push({ instanceId: slot.instanceId, kind: slot.kind, spawnSource: slot.spawnSource, cause: "contact", x: slot.x, y: slot.y });
                        this.recycleSlot(slot);
                        recycledIds.push(slot.id);
                        continue;
                    }
                    slot.attackCooldownMs = slot.kind === "imp"
                        ? corruptionBalanceProfile.impAttackCooldownMs
                        : 800;
                }
            }
            if (slot.remainingMs <= 0) {
                ended.push({ instanceId: slot.instanceId, kind: slot.kind, spawnSource: slot.spawnSource, cause: "timeout", x: slot.x, y: slot.y });
                const explosion = this.createExplosion(slot);
                if (explosion !== undefined) {
                    explosions.push(explosion);
                }
                this.recycleSlot(slot);
                recycledIds.push(slot.id);
            }
        }
        return { hits, explosions, transformedIds, recycledIds, ended };
    }

    public retire(entityId: number, cause: "killed" | "broodExplosion" | "restart"): BroodExplosion | undefined {
        const slot = this.slots.find((candidate) => candidate.active && candidate.id === entityId);
        if (slot === undefined) {
            return undefined;
        }
        const explosion = cause === "killed" ? this.createExplosion(slot) : undefined;
        this.recycleSlot(slot);
        return explosion;
    }

    private advanceBroodmother(deltaMs: number, origin: WorldPoint): void {
        const rank = this.ranks.broodmother;
        if (rank === 0) {
            this.broodmotherAccumulatorMs = 0;
            return;
        }
        const intervalMs = getBroodmotherIntervalMs(rank)!;
        this.broodmotherAccumulatorMs += deltaMs;
        while (this.broodmotherAccumulatorMs >= intervalMs) {
            this.broodmotherAccumulatorMs -= intervalMs;
            this.spawn("hellspawn", origin);
        }
    }

    private createExplosion(slot: BroodSlot): BroodExplosion | undefined {
        if (slot.kind !== "hellspawn" || this.ranks.livingCarcass === 0) {
            return undefined;
        }
        const rank = this.ranks.livingCarcass;
        return {
            sourceId: slot.id,
            x: slot.x,
            y: slot.y,
            radius: [0, 65, 90, 120][rank]!,
            damage: [0, 28, 46, 68][rank]! * (this.awakensVariant === "molting-brood" ? 1.25 : 1),
            corruptionRadius: [0, 45, 80, 120][rank]!,
            provenance: "broodExplosion",
        };
    }

    private recycleSlot(slot: BroodSlot): void {
        this.impActiveCount -= slot.kind === "imp" ? 1 : 0;
        slot.active = false;
        this.activeCount = Math.max(0, this.activeCount - 1);
        slot.remainingMs = 0;
        slot.attackCooldownMs = 0;
        slot.spawnSource = "standard";
    }

    private snapshot(slot: BroodSlot): BroodEntitySnapshot {
        return {
            id: slot.id,
            kind: slot.kind,
            lifecycle: slot.lifecycle,
            x: slot.x,
            y: slot.y,
            remainingMs: slot.remainingMs,
            spawnSource: slot.spawnSource,
            activityMultiplier: 1,
        };
    }

    private spawnUnlessSuppressed(
        kind: BroodKind,
        origin: WorldPoint,
        isBirthSuppressed: (point: WorldPoint) => boolean,
    ): BroodEntitySnapshot | undefined {
        return isBirthSuppressed(origin) ? undefined : this.spawn(kind, origin);
    }
}

export class BroodDefeatResolver {
    private readonly resolvedEnemyIds = new Set<number>();

    public resolve(
        defeat: BroodDefeatInput,
        broodSystem: BroodSystem,
        isBirthSuppressed: (point: WorldPoint) => boolean = () => false,
    ): BroodDefeatResolution | undefined {
        if (this.resolvedEnemyIds.has(defeat.enemyId)) {
            return undefined;
        }
        this.resolvedEnemyIds.add(defeat.enemyId);
        if (["scorched-chains", "bastion-feast", "doom-spores", "living-artillery", "terrain-altar"].includes(defeat.provenance)) {
            return { soulsValue: defeat.soulsValue, spawned: [] };
        }
        const spawned = [...broodSystem.handleEnemyDeath(
            defeat,
            defeat.distanceFromLeviathan,
            defeat.provenance,
            isBirthSuppressed,
        )];
        if (defeat.infected && !isBirthSuppressed(defeat)) {
            pushIfDefined(spawned, broodSystem.spawn("hellspawn", defeat));
        }
        return { soulsValue: defeat.soulsValue, spawned };
    }
}

export function getInfernalSpinesProfile(rank: number): InfernalSpinesProfile | undefined {
    const safeRank = clampRank(rank);
    if (safeRank === 0) {
        return undefined;
    }
    return {
        cooldownMs: [0, 2200, 1650, 1350][safeRank]!,
        range: [0, 145, 165, 210][safeRank]!,
        damage: [0, 40, 48, 58][safeRank]!,
        targetCount: [0, 1, 2, 3][safeRank]!,
    };
}

export function getInfernalSpinesVfxExtension(remainingMs: number, durationMs = 160): number {
    if (!Number.isFinite(remainingMs) || !Number.isFinite(durationMs) || durationMs <= 0
        || remainingMs <= 0 || remainingMs >= durationMs) {
        return 0;
    }
    return Math.sin(Math.PI * (1 - remainingMs / durationMs));
}

export function resolveInfernalSpines(
    origin: WorldPoint,
    targets: readonly BroodTarget[],
    rank: number,
    rangeMultiplier = 1,
): BroodHit[] {
    const profile = getInfernalSpinesProfile(rank);
    if (profile === undefined) {
        return [];
    }
    return targets
        .filter((target) => target.hp > 0 && Math.hypot(target.x - origin.x, target.y - origin.y)
            <= profile.range * (Number.isFinite(rangeMultiplier) ? Math.max(0, rangeMultiplier) : 1))
        .sort((first, second) => Math.hypot(first.x - origin.x, first.y - origin.y)
            - Math.hypot(second.x - origin.x, second.y - origin.y) || first.id - second.id)
        .slice(0, profile.targetCount)
        .map((target) => ({
            sourceId: 0,
            targetId: target.id,
            damage: Math.min(target.hp, profile.damage),
            provenance: "hellspawnAttack" as const,
            infects: false,
        }));
}

export function resolveBroodExplosion(explosion: BroodExplosion, targets: readonly BroodTarget[]): BroodHit[] {
    return targets
        .filter((target) => target.hp > 0 && Math.hypot(target.x - explosion.x, target.y - explosion.y) <= explosion.radius)
        .map((target) => ({
            sourceId: explosion.sourceId,
            targetId: target.id,
            damage: Math.min(target.hp, explosion.damage),
            provenance: "broodExplosion" as const,
            infects: false,
        }));
}

function activateSlot(slot: BroodSlot, kind: BroodKind, origin: WorldPoint): void {
    slot.active = true;
    slot.kind = kind;
    slot.lifecycle = kind === "larva" ? "maturing" : kind === "parasite" ? "seeking" : "hunting";
    slot.x = origin.x;
    slot.y = origin.y;
    slot.remainingMs = getBroodLifetimeMs(kind);
    slot.attackCooldownMs = 0;
}

function transformSlot(slot: BroodSlot, kind: BroodKind): void {
    slot.kind = kind;
    slot.lifecycle = kind === "larva" ? "maturing" : kind === "parasite" ? "seeking" : "hunting";
    slot.remainingMs = getBroodLifetimeMs(kind);
    slot.attackCooldownMs = 0;
}

function getBroodLifetimeMs(kind: BroodKind): number {
    return kind === "larva" ? larvaMaturationMs : kind === "parasite" ? parasiteLifetimeMs
        : kind === "imp" ? corruptionBalanceProfile.impLifetimeMs : hellspawnLifetimeMs;
}

function nearestTarget(origin: WorldPoint, targets: readonly BroodTarget[]): BroodTarget | undefined {
    return targets.filter((target) => target.hp > 0).reduce<BroodTarget | undefined>((nearest, target) => {
        if (nearest === undefined) {
            return target;
        }
        const distance = (target.x - origin.x) ** 2 + (target.y - origin.y) ** 2;
        const nearestDistance = (nearest.x - origin.x) ** 2 + (nearest.y - origin.y) ** 2;
        return distance < nearestDistance || (distance === nearestDistance && target.id < nearest.id) ? target : nearest;
    }, undefined);
}

function moveTowards(origin: BroodSlot, target: WorldPoint, deltaMs: number, speed: number): void {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (distance === 0) {
        return;
    }
    const movement = Math.min(distance, speed * deltaMs / 1000);
    origin.x += dx / distance * movement;
    origin.y += dy / distance * movement;
}

function offsetOrigin(origin: WorldPoint, index: number): WorldPoint {
    const angle = index * 2.39996;
    return { x: origin.x + Math.cos(angle) * 14, y: origin.y + Math.sin(angle) * 14 };
}

function pushIfDefined(values: BroodEntitySnapshot[], value: BroodEntitySnapshot | undefined): void {
    if (value !== undefined) {
        values.push(value);
    }
}

function clampRank(rank: number): number {
    return Math.max(0, Math.min(3, Math.floor(Number.isFinite(rank) ? rank : 0)));
}

function toPositiveInteger(value: number): number {
    return Math.max(1, Math.floor(Number.isFinite(value) ? value : 1));
}

function finiteMultiplier(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 1;
}
