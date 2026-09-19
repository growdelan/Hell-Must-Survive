import type { WorldPoint } from "../combat/Combat";
import type { GateUpgradeRank } from "../progression/GateUpgrades";
import type { OrganVisualState } from "./OrganEffects";

export class SoulVessel {
    private charges = 0;
    private cooldownMs = 0;
    private flashMs = 0;
    private activation = 0;
    private capacity = 3;
    private readonly deaths = new Set<number>();

    public advance(delta: number, active: boolean, rank: GateUpgradeRank | 0): void {
        if (!active || !Number.isFinite(delta) || delta < 0) return;
        if (rank === 0) { this.reset(); return; }
        this.capacity = rank + 2;
        this.cooldownMs = Math.max(0, this.cooldownMs - delta);
        this.flashMs = Math.max(0, this.flashMs - delta);
    }

    public recordDeath(id: number, point: WorldPoint, rank: GateUpgradeRank | 0, organ: WorldPoint | undefined, available: boolean): void {
        if (!Number.isFinite(id) || this.deaths.has(id)) return;
        this.deaths.add(id);
        if (!rank || !available || !organ || Math.hypot(point.x - organ.x, point.y - organ.y) > 145 + rank * 25) return;
        this.capacity = rank + 2;
        this.charges = Math.min(this.capacity, this.charges + 1);
    }

    public collect(rank: GateUpgradeRank | 0, player: WorldPoint, organ: WorldPoint | undefined,
        available: boolean, missingHp: number): number {
        if (!rank || !available || !organ || !Number.isFinite(missingHp) || missingHp <= 0 || this.cooldownMs > 0
            || this.charges === 0 || !(Math.hypot(player.x - organ.x, player.y - organ.y) <= 75)) return 0;
        const ratio = this.charges * (0.0015 + rank * 0.0005);
        this.charges = 0; this.cooldownMs = 10000; this.flashMs = 700; this.activation++;
        return ratio;
    }

    public get snapshot(): OrganVisualState {
        return { cooldownMs: this.cooldownMs, activation: this.activation, preparing: false,
            flashMs: this.flashMs, radius: 75, targets: [], fullness: this.charges / this.capacity };
    }
    public reset(): void {
        this.charges = 0; this.cooldownMs = 0; this.flashMs = 0; this.activation = 0; this.capacity = 3; this.deaths.clear();
    }
}
