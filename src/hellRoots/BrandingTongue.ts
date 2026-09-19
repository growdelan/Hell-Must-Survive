import type { WorldPoint } from "../combat/Combat";
import type { GateUpgradeRank } from "../progression/GateUpgrades";
import { nearbyOrganTargets, type OrganTarget, type OrganVisualState } from "./OrganEffects";
import type { HellOrganSnapshot } from "./HellOrgans";

export function selectManualOrgan(player: WorldPoint, organs: readonly HellOrganSnapshot[]): "bile" | "tongue" | undefined {
    return organs.filter(organ => (organ.type === "bile" || organ.type === "tongue") && organ.available && organ.position
        && Math.hypot(organ.position.x - player.x, organ.position.y - player.y) <= 150)
        .sort((a, b) => Math.hypot(a.position!.x - player.x, a.position!.y - player.y)
            - Math.hypot(b.position!.x - player.x, b.position!.y - player.y) || a.type.localeCompare(b.type))[0]?.type as "bile" | "tongue" | undefined;
}

export class BrandingTongue {
    private cooldownMs = 0;
    private flashMs = 0;
    private activation = 0;
    private radius = 230;
    private readonly marks = new Map<number, { remainingMs: number; position: WorldPoint }>();

    public advance(delta: number, active: boolean, rank: GateUpgradeRank | 0, targets: readonly OrganTarget[]): void {
        if (!active || !Number.isFinite(delta) || delta < 0) return;
        if (!rank) { this.reset(); return; }
        this.cooldownMs = Math.max(0, this.cooldownMs - delta); this.flashMs = Math.max(0, this.flashMs - delta);
        for (const [id, mark] of this.marks) {
            const target = targets.find(t => t.id === id && t.hp > 0);
            mark.remainingMs -= delta;
            if (!target || mark.remainingMs <= 0) this.marks.delete(id);
            else mark.position = { x: target.x, y: target.y };
        }
    }

    public strike(rank: GateUpgradeRank | 0, player: WorldPoint, origin: WorldPoint | undefined,
        available: boolean, targets: readonly OrganTarget[]): boolean {
        if (!rank || !available || !origin || this.cooldownMs > 0 || !(Math.hypot(player.x - origin.x, player.y - origin.y) <= 150)) return false;
        const radius = 200 + rank * 30;
        const victims = nearbyOrganTargets(origin, radius, targets).slice(0, rank + 1);
        if (!victims.length) return false;
        this.radius = radius; this.marks.clear();
        for (const target of victims) this.marks.set(target.id, { remainingMs: 4000 + rank * 2000,
            position: { x: target.x, y: target.y } });
        this.cooldownMs = 16000 - rank * 2000; this.flashMs = 600; this.activation++;
        return true;
    }

    public has(id: number): boolean { return this.marks.has(id); }
    public get snapshot(): OrganVisualState {
        return { cooldownMs: this.cooldownMs, activation: this.activation, preparing: false,
            flashMs: this.flashMs, radius: this.radius, targets: [...this.marks.values()].map(mark => mark.position) };
    }
    public reset(): void { this.cooldownMs = 0; this.flashMs = 0; this.activation = 0; this.marks.clear(); this.radius = 230; }
}
