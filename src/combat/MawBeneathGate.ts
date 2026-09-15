import { getGateUpgradeDefinition, type GateUpgradeRank } from "../progression/GateUpgrades";
import type { EnemyRole, WorldPoint } from "./Combat";
import { DamageSource, type GateDamageHit } from "./GateDamage";
import { distanceToGateOutline, type GateBounds } from "./LateEnemyBehaviors";
import { resolveTargetClass, type TargetClass } from "./TargetClassification";

export interface MawBeneathGateTarget extends WorldPoint {
    readonly id: number;
    readonly hp: number;
    readonly targetClass: TargetClass;
}

export interface MawBeneathGateProfile {
    readonly cooldownMs: number;
    readonly range: number;
    readonly telegraphMs: number;
    readonly maxRegularDevours: number;
    readonly eliteRawDamage: number;
    readonly gabrielRawDamage: number;
    readonly biteRadius: number;
    readonly tarDurationMs: number;
    readonly tarRadius: number;
    readonly regularSpeedMultiplier: number;
    readonly eliteSpeedMultiplier: number;
}

export interface MawBeneathGateHit extends GateDamageHit {
    readonly kind: "maw-elite" | "maw-boss";
}

export interface MawBeneathGateTelegraph extends WorldPoint {
    readonly emitterId?: "gate" | "organ";
    readonly radius: number;
    readonly remainingMs: number;
    readonly durationMs: number;
}

export interface MawBeneathGateTar extends WorldPoint {
    readonly radius: number;
    readonly remainingMs: number;
    readonly durationMs: number;
    readonly regularSpeedMultiplier: number;
    readonly eliteSpeedMultiplier: number;
}

export interface MawBeneathGateClosure extends WorldPoint {
    readonly emitterId?: "gate" | "organ";
    readonly radius: number;
    readonly devouredTargetIds: readonly number[];
    readonly hits: readonly MawBeneathGateHit[];
}

export interface MawBeneathGateAdvance {
    readonly telegraph: MawBeneathGateTelegraph | undefined;
    readonly closure: MawBeneathGateClosure | undefined;
    readonly tar: MawBeneathGateTar | undefined;
}

export interface MawBeneathGateWithOrganAdvance extends MawBeneathGateAdvance {
    readonly organ: MawBeneathGateAdvance;
}

interface PendingMaw extends WorldPoint {
    readonly emitterId: "gate" | "organ";
    remainingMs: number;
    readonly durationMs: number;
    readonly profile: MawBeneathGateProfile;
    readonly ascended: boolean;
}

interface ActiveTar extends WorldPoint {
    remainingMs: number;
    readonly durationMs: number;
    readonly radius: number;
    readonly regularSpeedMultiplier: number;
    readonly eliteSpeedMultiplier: number;
}

export function getMawBeneathGateProfile(
    rank: GateUpgradeRank,
    ascended: boolean,
    organ = false,
): MawBeneathGateProfile {
    const definition = getGateUpgradeDefinition("maw_beneath_gate");
    const parameters = definition.ranks[rank - 1].parameters;
    const ascendedParameters = definition.ascended.parameters;
    return {
        ...parameters,
        maxRegularDevours: organ ? rank + 1 : parameters.maxRegularDevours,
        biteRadius: organ ? 100 + rank * 10 : ascendedParameters.tarRadius,
        tarDurationMs: ascended ? ascendedParameters.tarDurationMs : 0,
        tarRadius: ascendedParameters.tarRadius,
        regularSpeedMultiplier: ascended ? ascendedParameters.regularSpeedMultiplier : 1,
        eliteSpeedMultiplier: ascended ? ascendedParameters.eliteSpeedMultiplier : 1,
    };
}

export function getMawTarSpeedMultiplier(
    tar: MawBeneathGateTar | undefined,
    target: Pick<MawBeneathGateTarget, "x" | "y" | "targetClass">,
): number {
    if (tar === undefined || tar.remainingMs <= 0 || target.targetClass === "boss"
        || Math.hypot(target.x - tar.x, target.y - tar.y) > tar.radius) {
        return 1;
    }
    return target.targetClass === "elite" ? tar.eliteSpeedMultiplier : tar.regularSpeedMultiplier;
}

export function getMawTargetClass(role: EnemyRole): TargetClass {
    return resolveTargetClass(role);
}

export function createMawDevourHit(targetId: number, hp: number): GateDamageHit {
    return {
        targetId,
        damage: Math.max(0, Number.isFinite(hp) ? hp : 0),
        source: DamageSource.GateUpgrade,
        sourceId: "gate_maw",
    };
}

class MawEmitterRuntime {
    public constructor(private readonly isOrgan = false) {}
    private cycleDurationMs = 0;
    private activation = 0;

    public getCooldownSnapshot(): Readonly<{ remainingMs: number; durationMs: number; activation: number }> {
        return Object.freeze({ remainingMs: this.cooldownRemainingMs, durationMs: this.cycleDurationMs, activation: this.activation });
    }
    private cooldownRemainingMs = 0;
    private pending: PendingMaw | undefined;
    private tar: ActiveTar | undefined;
    private enemiesDevoured = 0;

    public reset(): void {
        this.cycleDurationMs = 0;
        this.activation = 0;
        this.cooldownRemainingMs = 0;
        this.pending = undefined;
        this.tar = undefined;
        this.enemiesDevoured = 0;
    }

    public advance(
        deltaMs: number,
        active: boolean,
        rank: GateUpgradeRank | 0,
        ascended: boolean,
        gate: GateBounds,
        targets: readonly MawBeneathGateTarget[],
        organ?: WorldPoint,
    ): MawBeneathGateAdvance {
        if (!active) {
            return this.createAdvance();
        }
        if (rank === 0) {
            this.reset();
            return this.createAdvance();
        }

        const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - safeDeltaMs);
        if (this.tar !== undefined) {
            this.tar.remainingMs = Math.max(0, this.tar.remainingMs - safeDeltaMs);
            if (this.tar.remainingMs === 0) {
                this.tar = undefined;
            }
        }

        if (this.pending !== undefined) {
            this.pending.remainingMs = Math.max(0, this.pending.remainingMs - safeDeltaMs);
            if (this.pending.remainingMs > 0) {
                return this.createAdvance();
            }
            const closure = this.resolvePending(targets);
            return this.createAdvance(closure);
        }

        if (this.cooldownRemainingMs > 0) {
            return this.createAdvance();
        }
        const profile = getMawBeneathGateProfile(rank, ascended, this.isOrgan);
        const target = this.isOrgan ? undefined : targets
            .filter((candidate) => candidate.hp > 0
                && distanceToGateOutline(candidate, gate) <= profile.range)
            .sort((left, right) => targetClassPriority(left.targetClass) - targetClassPriority(right.targetClass)
                || distanceToGateOutline(left, gate) - distanceToGateOutline(right, gate)
                || left.id - right.id)[0];
        const organHasTarget = this.isOrgan && organ !== undefined && targets.some(candidate => candidate.hp > 0
            && Math.hypot(candidate.x - organ.x, candidate.y - organ.y) <= profile.biteRadius);
        if (target === undefined && !organHasTarget) {
            return this.createAdvance();
        }
        const origin = target ?? organ!;
        this.pending = {
            x: origin.x,
            y: origin.y,
            emitterId: target === undefined ? "organ" : "gate",
            remainingMs: profile.telegraphMs,
            durationMs: profile.telegraphMs,
            profile,
            ascended,
        };
        this.cooldownRemainingMs = profile.cooldownMs * (this.isOrgan ? 1.5 : 1);
        this.cycleDurationMs = this.cooldownRemainingMs;
        this.activation += 1;
        return this.createAdvance();
    }

    public getPullTelegraph(deltaMs: number): MawBeneathGateTelegraph | undefined {
        const telegraph = this.createAdvance().telegraph;
        return telegraph !== undefined && telegraph.remainingMs > deltaMs
            ? { ...telegraph, remainingMs: telegraph.remainingMs - deltaMs } : undefined;
    }

    public getTar(): MawBeneathGateTar | undefined { return this.tar === undefined ? undefined : { ...this.tar }; }

    public getSuction(deltaMs: number, targets: readonly MawBeneathGateTarget[]): readonly { id: number; distance: number }[] {
        const pending = this.pending;
        if (!this.isOrgan || !pending || !Number.isFinite(deltaMs) || deltaMs <= 0) return [];
        return targets.filter(target => target.hp > 0 && target.targetClass === "regular"
            && Math.hypot(target.x - pending.x, target.y - pending.y) <= pending.profile.biteRadius)
            .sort((a, b) => Math.hypot(a.x - pending.x, a.y - pending.y) - Math.hypot(b.x - pending.x, b.y - pending.y) || a.id - b.id)
            .slice(0, pending.profile.maxRegularDevours)
            .map(target => ({ id: target.id, distance: Math.min(deltaMs, pending.remainingMs) * 150 / 1000 }));
    }

    public recordDevours(count: number): void {
        this.enemiesDevoured += Math.max(0, Math.floor(count));
    }

    public getEnemiesDevoured(): number {
        return this.enemiesDevoured;
    }

    private resolvePending(targets: readonly MawBeneathGateTarget[]): MawBeneathGateClosure {
        const pending = this.pending!;
        this.pending = undefined;
        const occupants = targets
            .filter((target) => target.hp > 0
                && Math.hypot(target.x - pending.x, target.y - pending.y) <= pending.profile.biteRadius)
            .sort((left, right) => Math.hypot(left.x - pending.x, left.y - pending.y)
                - Math.hypot(right.x - pending.x, right.y - pending.y)
                || left.id - right.id);
        const devouredTargetIds = occupants
            .filter((target) => target.targetClass === "regular")
            .slice(0, pending.profile.maxRegularDevours)
            .map((target) => target.id);
        const damageTarget = devouredTargetIds.length === 0
            ? occupants.find((target) => target.targetClass !== "regular")
            : undefined;
        const hits = damageTarget === undefined ? [] : [{
            targetId: damageTarget.id,
            damage: damageTarget.targetClass === "boss"
                ? pending.profile.gabrielRawDamage
                : pending.profile.eliteRawDamage,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_maw" as const,
            kind: damageTarget.targetClass === "boss" ? "maw-boss" as const : "maw-elite" as const,
        }];
        if (pending.ascended) {
            this.tar = {
                x: pending.x,
                y: pending.y,
                remainingMs: pending.profile.tarDurationMs,
                durationMs: pending.profile.tarDurationMs,
                radius: pending.profile.tarRadius,
                regularSpeedMultiplier: pending.profile.regularSpeedMultiplier,
                eliteSpeedMultiplier: pending.profile.eliteSpeedMultiplier,
            };
        }
        return {
            x: pending.x,
            y: pending.y,
            emitterId: pending.emitterId,
            radius: pending.profile.biteRadius,
            devouredTargetIds,
            hits,
        };
    }

    private createAdvance(closure?: MawBeneathGateClosure): MawBeneathGateAdvance {
        return {
            telegraph: this.pending === undefined ? undefined : {
                emitterId: this.pending.emitterId,
                x: this.pending.x,
                y: this.pending.y,
                radius: this.pending.profile.biteRadius,
                remainingMs: this.pending.remainingMs,
                durationMs: this.pending.durationMs,
            },
            closure,
            tar: this.tar === undefined ? undefined : { ...this.tar },
        };
    }
}

export class MawBeneathGateRuntime extends MawEmitterRuntime {
    private readonly organRuntime = new MawEmitterRuntime(true);

    public override reset(): void {
        super.reset();
        this.organRuntime.reset();
    }

    public getOrganCooldownSnapshot(): ReturnType<MawEmitterRuntime["getCooldownSnapshot"]> {
        return this.organRuntime.getCooldownSnapshot();
    }

    public getOrganPullTelegraph(deltaMs: number): MawBeneathGateTelegraph | undefined {
        return this.organRuntime.getPullTelegraph(deltaMs);
    }

    public getOrganTar(): MawBeneathGateTar | undefined { return this.organRuntime.getTar(); }

    public getOrganSuction(deltaMs: number, targets: readonly MawBeneathGateTarget[]): readonly { id: number; distance: number }[] {
        return this.organRuntime.getSuction(deltaMs, targets);
    }

    public getPullTelegraphs(deltaMs: number): readonly MawBeneathGateTelegraph[] {
        return [this.getPullTelegraph(deltaMs), this.getOrganPullTelegraph(deltaMs)]
            .filter((telegraph): telegraph is MawBeneathGateTelegraph => telegraph !== undefined);
    }

    public override advance(deltaMs: number, active: boolean, rank: GateUpgradeRank | 0, ascended: boolean,
        gate: GateBounds, targets: readonly MawBeneathGateTarget[], organ?: WorldPoint): MawBeneathGateWithOrganAdvance {
        const gateAdvance = super.advance(deltaMs, active, rank, ascended, gate, targets);
        return { ...gateAdvance, organ: this.organRuntime.advance(deltaMs, active, rank, ascended, gate, targets, organ) };
    }
}

function targetClassPriority(targetClass: MawBeneathGateTarget["targetClass"]): number {
    return targetClass === "regular" ? 0 : targetClass === "elite" ? 1 : 2;
}
