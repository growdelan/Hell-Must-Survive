import type { WorldPoint } from "./Combat";

export const gabrielSpawnTimeMs = 840_000;
export const gabrielMaxHp = 2_400;
export const gabrielRadius = 46;
export const gabrielEscortCount = 2;
export const gabrielCorruptionClearRadius = 360;
export const gabrielDefeatCorruptionRadius = 140;
export const gabrielSoulsValue = 500;
export const gabrielChargeHalfWidth = 58;
export const gabrielBeamHalfWidth = 42;
export const gabrielLaneLengthMultiplier = 1.25;
export const gabrielWideStrikeRadius = 245;
export const gabrielAuraRadius = 280;
export const gabrielAuraTelegraphMs = 1_500;

export type GabrielPhase = 1 | 2;
export type GabrielAttack = "charge" | "wide-strike" | "aura" | "beam";

export interface GabrielDamageResult {
    readonly hp: number;
    readonly executed: false;
    readonly displacement: Readonly<{ x: 0; y: 0 }>;
    readonly enteredPhaseTwo: boolean;
}

export class GabrielBattle {
    private hp = gabrielMaxHp;
    private phase: GabrielPhase = 1;

    public get snapshot(): Readonly<{ hp: number; maxHp: number; phase: GabrielPhase; defeated: boolean }> {
        return Object.freeze({ hp: this.hp, maxHp: gabrielMaxHp, phase: this.phase, defeated: this.hp <= 0 });
    }

    public applyDamage(damage: number, _execution = false, _displacement?: WorldPoint): GabrielDamageResult {
        const previousPhase = this.phase;
        if (Number.isFinite(damage) && damage > 0 && this.hp > 0) {
            this.hp = Math.max(0, this.hp - damage);
        }
        if (this.hp > 0 && this.hp < gabrielMaxHp / 2) {
            this.phase = 2;
        }
        return {
            hp: this.hp,
            executed: false,
            displacement: { x: 0, y: 0 },
            enteredPhaseTwo: previousPhase === 1 && this.phase === 2,
        };
    }
}

export class GabrielDefeatFinalizer {
    private finalized = false;

    public finalize(applyEffects: () => void): boolean {
        if (this.finalized) {
            return false;
        }
        this.finalized = true;
        applyEffects();
        return true;
    }
}

export function getGabrielAttack(sequence: number, phase: GabrielPhase): GabrielAttack {
    const phaseOne: readonly GabrielAttack[] = ["charge", "wide-strike", "aura"];
    const phaseTwo: readonly GabrielAttack[] = ["charge", "wide-strike", "beam", "aura"];
    const attacks = phase === 1 ? phaseOne : phaseTwo;
    return attacks[Math.max(0, Math.floor(sequence)) % attacks.length]!;
}

export function getGabrielLaneEnd(origin: WorldPoint, target: WorldPoint): WorldPoint {
    return {
        x: origin.x + (target.x - origin.x) * gabrielLaneLengthMultiplier,
        y: origin.y + (target.y - origin.y) * gabrielLaneLengthMultiplier,
    };
}

export function isPointInChargeLane(
    point: WorldPoint,
    origin: WorldPoint,
    target: WorldPoint,
    halfWidth = gabrielChargeHalfWidth,
): boolean {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) {
        return false;
    }
    const projection = ((point.x - origin.x) * dx + (point.y - origin.y) * dy) / lengthSquared;
    if (projection < 0 || projection > gabrielLaneLengthMultiplier) {
        return false;
    }
    const closest = { x: origin.x + dx * projection, y: origin.y + dy * projection };
    return Math.hypot(point.x - closest.x, point.y - closest.y) <= halfWidth;
}

export function isPointInWideStrike(point: WorldPoint, origin: WorldPoint, facing: WorldPoint): boolean {
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    const distance = Math.hypot(dx, dy);
    if (distance > gabrielWideStrikeRadius || distance === 0) {
        return false;
    }
    const facingLength = Math.hypot(facing.x, facing.y) || 1;
    return (dx * facing.x + dy * facing.y) / (distance * facingLength) >= -0.2;
}

export function isPointInBeam(point: WorldPoint, origin: WorldPoint, target: WorldPoint): boolean {
    return isPointInChargeLane(point, origin, target, gabrielBeamHalfWidth);
}

export function getMinimumEscapeTimeMs(radius: number, speed: number, startDistance = 0): number {
    if (!Number.isFinite(radius) || !Number.isFinite(speed) || speed <= 0) {
        return Number.POSITIVE_INFINITY;
    }
    return Math.max(0, radius - Math.max(0, startDistance)) / speed * 1_000;
}
