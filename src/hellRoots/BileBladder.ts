import type { WorldPoint } from "../combat/Combat";
import type { GateUpgradeRank } from "../progression/GateUpgrades";

export const bileCooldownMs = 18_000;
export const bileStrikeRange = 150;
export const bileMaxRadius = 190;
export interface BilePuddle extends WorldPoint {
    readonly radius: number;
    readonly durationMs: number;
    readonly remainingMs: number;
}
export interface BileTarget extends WorldPoint { readonly id: number; readonly hp: number }
export interface BileSnapshot {
    readonly cooldownMs: number;
    readonly activation: number;
    readonly puddle?: BilePuddle;
}

export function getBileProfile(rank: GateUpgradeRank): { radius: number; durationMs: number } {
    return { radius: 140 + (rank - 1) * 25, durationMs: 5000 + (rank - 1) * 1500 };
}

export class BileBladder {
    private cooldownMs = bileCooldownMs;
    private activation = 0;
    private puddle?: BilePuddle;
    private readonly coated = new Map<number, number>();

    public get snapshot(): BileSnapshot {
        return { cooldownMs: this.cooldownMs, activation: this.activation, ...(this.puddle ? { puddle: this.puddle } : {}) };
    }

    public advance(deltaMs: number, active: boolean, rank: GateUpgradeRank | 0, targets: readonly BileTarget[]): void {
        if (rank === 0) { this.reset(); return; }
        if (!active || !Number.isFinite(deltaMs) || deltaMs < 0) return;
        this.cooldownMs = Math.max(0, this.cooldownMs - deltaMs);
        const puddle = this.puddle;
        const wetMs = Math.min(deltaMs, puddle?.remainingMs ?? 0);
        const alive = new Set<number>();
        for (const target of targets) {
            if (target.hp <= 0) continue;
            alive.add(target.id);
            const remaining = puddle && this.contains(target)
                ? Math.max(0, 3000 - (deltaMs - wetMs)) : Math.max(0, (this.coated.get(target.id) ?? 0) - deltaMs);
            if (remaining > 0) this.coated.set(target.id, remaining);
            else this.coated.delete(target.id);
        }
        for (const id of this.coated.keys()) if (!alive.has(id)) this.coated.delete(id);
        if (puddle) {
            const remainingMs = Math.max(0, puddle.remainingMs - deltaMs);
            this.puddle = remainingMs > 0 ? Object.freeze({ ...puddle, remainingMs }) : undefined;
        }
    }

    public strike(rank: GateUpgradeRank | 0, player: WorldPoint, organ: WorldPoint | undefined, available: boolean): boolean {
        if (!rank || !available || !organ || this.cooldownMs > 0
            || ![player.x, player.y, organ.x, organ.y].every(Number.isFinite)
            || Math.hypot(player.x - organ.x, player.y - organ.y) > bileStrikeRange) return false;
        const profile = getBileProfile(rank);
        this.puddle = Object.freeze({ ...organ, ...profile, remainingMs: profile.durationMs });
        this.cooldownMs = bileCooldownMs;
        this.activation++;
        return true;
    }

    public speedMultiplier(target: WorldPoint, boss = false): number {
        return !boss && this.contains(target) ? 0.65 : 1;
    }

    public amplifyFire(target: BileTarget, damage: number, source: string): number {
        const fire = ["gate_moat", "gate_artillery", "gate_retaliation", "infernal-fire"].includes(source);
        return fire && target.hp > 0 && (this.contains(target) || this.coated.has(target.id)) ? damage * 1.25 : damage;
    }

    private contains(target: WorldPoint): boolean {
        return !!this.puddle && Math.hypot(target.x - this.puddle.x, target.y - this.puddle.y) <= this.puddle.radius;
    }

    public reset(): void {
        this.cooldownMs = bileCooldownMs; this.activation = 0; this.puddle = undefined; this.coated.clear();
    }
}
