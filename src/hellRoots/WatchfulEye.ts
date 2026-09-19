import type { WorldPoint } from "../combat/Combat";
import type { GateDamageHit } from "../combat/GateDamage";
import type { GateUpgradeRank } from "../progression/GateUpgrades";
import { nearbyOrganTargets, organHit, type OrganTarget, type OrganVisualState } from "./OrganEffects";

export class WatchfulEye {
    private cooldownMs = 0;
    private flashMs = 0;
    private activation = 0;
    private radius = 360;
    private targets: WorldPoint[] = [];
    private pending?: { origin: WorldPoint; rank: GateUpgradeRank; targetId: number; remainingMs: number };

    public advance(delta: number, active: boolean, rank: GateUpgradeRank | 0, origin: WorldPoint | undefined,
        available: boolean, targets: readonly OrganTarget[]): readonly GateDamageHit[] {
        if (!active || !Number.isFinite(delta) || delta < 0) return [];
        if (!rank) { this.reset(); return []; }
        this.cooldownMs = Math.max(0, this.cooldownMs - delta);
        this.flashMs = Math.max(0, this.flashMs - delta);
        if (this.pending) {
            const pending = this.pending;
            const target = nearbyOrganTargets(pending.origin, this.radius, targets).find(t => t.id === pending.targetId);
            if (!available || !target) { this.pending = undefined; this.targets = []; return []; }
            this.targets = [{ x: target.x, y: target.y }];
            pending.remainingMs -= delta;
            if (pending.remainingMs > 0) return [];
            this.pending = undefined; this.flashMs = 350;
            return [organHit(target.id, 20 + pending.rank * 8, "gate_battlements")];
        }
        if (!available || !origin || this.cooldownMs > 0) return [];
        this.radius = 330 + rank * 30;
        const target = nearbyOrganTargets(origin, this.radius, targets).sort((a, b) =>
            Number(b.isElite || b.isBoss) - Number(a.isElite || a.isBoss)
            || Math.hypot(b.x - origin.x, b.y - origin.y) - Math.hypot(a.x - origin.x, a.y - origin.y) || a.id - b.id)[0];
        if (!target) return [];
        this.pending = { origin: { ...origin }, rank, targetId: target.id, remainingMs: 800 };
        this.targets = [{ x: target.x, y: target.y }];
        this.cooldownMs = 4000 - rank * 500; this.activation++;
        return [];
    }

    public get snapshot(): OrganVisualState {
        return { cooldownMs: this.cooldownMs, activation: this.activation, preparing: !!this.pending,
            flashMs: this.flashMs, radius: this.radius, targets: this.targets };
    }
    public reset(): void {
        this.cooldownMs = 0; this.flashMs = 0; this.activation = 0; this.pending = undefined; this.targets = []; this.radius = 360;
    }
}
