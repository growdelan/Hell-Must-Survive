import type { WorldPoint } from "../combat/Combat";
import type { GateDamageHit } from "../combat/GateDamage";
import type { GateUpgradeRank } from "../progression/GateUpgrades";
import { nearbyOrganTargets, organHit, type OrganTarget, type OrganVisualState } from "./OrganEffects";

export class ShacklingSinew {
    private cooldownMs = 0;
    private activation = 0;
    private flashMs = 0;
    private pending?: { origin: WorldPoint; rank: GateUpgradeRank; remainingMs: number };
    private readonly bonds = new Map<number, { remainingMs: number; multiplier: number }>();
    private targets: WorldPoint[] = [];
    private radius = 145;

    public advance(delta: number, active: boolean, rank: GateUpgradeRank | 0, origin: WorldPoint | undefined,
        available: boolean, targets: readonly OrganTarget[]): readonly GateDamageHit[] {
        if (!active || !Number.isFinite(delta) || delta < 0) return [];
        if (rank === 0) { this.reset(); return []; }
        this.cooldownMs = Math.max(0, this.cooldownMs - delta);
        this.flashMs = Math.max(0, this.flashMs - delta);
        const alive = new Set(targets.filter(t => t.hp > 0).map(t => t.id));
        for (const [id, bond] of this.bonds) {
            bond.remainingMs -= delta;
            if (bond.remainingMs <= 0 || !alive.has(id)) this.bonds.delete(id);
        }
        if (this.pending) {
            this.pending.remainingMs -= delta;
            if (this.pending.remainingMs > 0) return [];
            const pending = this.pending; this.pending = undefined;
            const victims = nearbyOrganTargets(pending.origin, this.radius, targets).slice(0, pending.rank + 1);
            this.targets = victims.map(t => ({ x: t.x, y: t.y })); this.flashMs = 500;
            for (const target of victims) if (!target.isBoss)
                this.bonds.set(target.id, { remainingMs: 2000, multiplier: target.isElite ? 0.65 : 0.3 });
            return victims.map(t => organHit(t.id, [16, 22, 30][pending.rank - 1]!, "gate_chains"));
        }
        if (!available || !origin || this.cooldownMs > 0) return [];
        this.radius = 125 + rank * 20;
        const nearby = nearbyOrganTargets(origin, this.radius, targets);
        if (nearby.length < 2 && !nearby.some(t => t.isElite || t.isBoss)) return [];
        this.pending = { origin: { ...origin }, rank, remainingMs: 450 };
        this.targets = []; this.activation++;
        this.cooldownMs = 14000 - rank * 2000;
        return [];
    }

    public speedMultiplier(id: number): number { return this.bonds.get(id)?.multiplier ?? 1; }
    public get snapshot(): OrganVisualState {
        return { cooldownMs: this.cooldownMs, activation: this.activation, preparing: !!this.pending,
            flashMs: this.flashMs, radius: this.radius, targets: this.targets };
    }
    public reset(): void {
        this.cooldownMs = 0; this.activation = 0; this.flashMs = 0; this.pending = undefined;
        this.bonds.clear(); this.targets = []; this.radius = 145;
    }
}
