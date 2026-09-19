import type { WorldPoint } from "../combat/Combat";
import type { GateDamageHit } from "../combat/GateDamage";
import type { GateUpgradeRank } from "../progression/GateUpgrades";
import { nearbyOrganTargets, organHit, type OrganTarget, type OrganVisualState } from "./OrganEffects";

export class RevengeNerve {
    private cooldownMs = 0;
    private flashMs = 0;
    private activation = 0;
    private radius = 170;
    private targets: WorldPoint[] = [];
    private pending?: { origin: WorldPoint; rank: GateUpgradeRank; remainingMs: number };

    public onDamage(actualHpLost: number, rank: GateUpgradeRank | 0, player: WorldPoint,
        origin: WorldPoint | undefined, available: boolean): boolean {
        if (!rank || !available || !origin || this.pending || this.cooldownMs > 0
            || !Number.isFinite(actualHpLost) || actualHpLost <= 0 || !(Math.hypot(player.x - origin.x, player.y - origin.y) <= 240)) return false;
        this.pending = { origin: { ...origin }, rank, remainingMs: 450 };
        this.radius = 150 + rank * 20; this.cooldownMs = 11000 - rank * 1000;
        this.activation++; this.targets = []; return true;
    }

    public advance(delta: number, active: boolean, rank: GateUpgradeRank | 0, targets: readonly OrganTarget[]): readonly GateDamageHit[] {
        if (!active || !Number.isFinite(delta) || delta < 0) return [];
        if (!rank) { this.reset(); return []; }
        this.cooldownMs = Math.max(0, this.cooldownMs - delta);
        this.flashMs = Math.max(0, this.flashMs - delta);
        if (!this.pending) return [];
        this.pending.remainingMs -= delta;
        if (this.pending.remainingMs > 0) return [];
        const pending = this.pending; this.pending = undefined; this.flashMs = 550;
        const victims = nearbyOrganTargets(pending.origin, this.radius, targets).slice(0, 8);
        this.targets = victims.map(t => ({ x: t.x, y: t.y }));
        return victims.map(t => organHit(t.id, 14 + pending.rank * 10, "gate_retaliation"));
    }

    public get snapshot(): OrganVisualState {
        return { cooldownMs: this.cooldownMs, activation: this.activation, preparing: !!this.pending,
            flashMs: this.flashMs, radius: this.radius, targets: this.targets };
    }
    public reset(): void {
        this.cooldownMs = 0; this.flashMs = 0; this.activation = 0; this.pending = undefined; this.targets = []; this.radius = 170;
    }
}
