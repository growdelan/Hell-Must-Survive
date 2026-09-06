import type { BroodEndEvent } from "./Hellspawn";
import { resolveGateMovement } from "../combat/GateMovement";
import type { WorldPoint } from "../combat/Combat";
import { distanceToGateOutline, getNearestPointOnGateOutline, type GateBounds } from "../combat/LateEnemyBehaviors";

export const synergyNames = {
    "scorched-chains": "Rozżarzone Łańcuchy",
    "bastion-feast": "Uczta Bastionu",
    "doom-spores": "Zarodniki Zagłady",
} as const;
export type SynergyId = keyof typeof synergyNames;
export interface SynergyIngredients {
    readonly upgradeRanks: Readonly<Record<string, number>>;
    readonly gateRanks: Readonly<Record<string, number>>;
    readonly specialization?: string;
}
export function evaluateSynergies(build: SynergyIngredients): SynergyId[] {
    const ids: SynergyId[] = [];
    if ((build.gateRanks.chains_of_damnation ?? 0) >= 1 && (build.gateRanks.hellfire_moat ?? 0) >= 1) ids.push("scorched-chains");
    if ((build.upgradeRanks["devouring-maw"] ?? 0) >= 1 && (build.gateRanks.soul_furnace ?? 0) >= 1) ids.push("bastion-feast");
    if ((build.upgradeRanks["brood-within"] ?? 0) >= 1 && build.specialization === "infernal-brood") ids.push("doom-spores");
    return ids;
}
export interface SynergyCounter {
    triggers: number;
    rejected: number;
    damage: number;
    wardAdded: number;
    hatched: number;
}
export class SynergyState {
    public readonly counters = new Map<SynergyId, SynergyCounter>();
    public readonly notifications: SynergyId[] = [];
    public synchronize(build: SynergyIngredients): void {
        for (const id of evaluateSynergies(build)) {
            if (this.counters.has(id)) continue;
            this.counters.set(id, { triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 });
            this.notifications.push(id);
        }
    }
    public has(id: SynergyId): boolean { return this.counters.has(id); }
}
export interface SynergyTarget extends WorldPoint { readonly id: number; readonly hp: number }
export interface SynergyHit { readonly targetId: number; readonly damage: number; readonly source: SynergyId }
export interface ScorchedBurn extends WorldPoint {
    readonly targetId: number;
    expiresAt: number;
    nextTickAt: number;
    lastTrailAt: number;
    trailCount: number;
    x: number;
    y: number;
}
export interface ScorchedTrail extends WorldPoint { readonly bornAt: number; nextTickAt: number }

export function pullCrossesMoat(from: WorldPoint, to: WorldPoint, gate: GateBounds, radius: number): boolean {
    if (Math.hypot(to.x - from.x, to.y - from.y) <= 1) return false;
    // Odległość od wypukłego obszaru Wrót jest wypukła wzdłuż odcinka.
    let left = 0;
    let right = 1;
    const distance = (t: number): number => distanceToGateOutline({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }, gate);
    for (let i = 0; i < 48; i += 1) {
        const a = left + (right - left) / 3;
        const b = right - (right - left) / 3;
        if (distance(a) < distance(b)) right = b;
        else left = a;
    }
    return Math.min(distance(0), distance(1), distance((left + right) / 2)) <= radius;
}

export class ScorchedChainsRuntime {
    public readonly burns = new Map<number, ScorchedBurn>();
    public trails: ScorchedTrail[] = [];
    private readonly lastTrailWindow = new Map<number, number>();
    public ignite(target: SynergyTarget, from: WorldPoint, now: number, gate: GateBounds, radius: number, counter: SynergyCounter): boolean {
        if (target.hp <= 0 || !pullCrossesMoat(from, target, gate, radius)) return false;
        const previous = this.burns.get(target.id);
        if (previous !== undefined && previous.expiresAt > now) {
            previous.expiresAt = now + 2400;
            counter.triggers += 1;
            return true;
        }
        this.burns.delete(target.id);
        if (this.burns.size >= 16) { counter.rejected += 1; return false; }
        const burn: ScorchedBurn = { targetId: target.id, x: target.x, y: target.y, expiresAt: now + 2400, nextTickAt: now + 400, lastTrailAt: now, trailCount: 1 };
        this.burns.set(target.id, burn);
        this.addTrail(target, now, counter);
        counter.triggers += 1;
        return true;
    }
    public advance(now: number, targets: readonly SynergyTarget[], counter: SynergyCounter): SynergyHit[] {
        const hits: SynergyHit[] = [];
        const ticks: { trail: ScorchedTrail; at: number }[] = [];
        for (const trail of this.trails) while (trail.nextTickAt <= now && trail.nextTickAt <= trail.bornAt + 1600) {
            ticks.push({ trail, at: trail.nextTickAt });
            trail.nextTickAt += 400;
        }
        ticks.sort((a, b) => a.at - b.at);
        for (const { trail, at } of ticks) for (const target of targets) {
            const window = Math.floor(at / 400);
            if (target.hp > 0 && this.lastTrailWindow.get(target.id) !== window && Math.hypot(target.x - trail.x, target.y - trail.y) <= 24) {
                hits.push({ targetId: target.id, damage: 2.4, source: "scorched-chains" });
                this.lastTrailWindow.set(target.id, window);
            }
        }
        for (const id of this.lastTrailWindow.keys()) if (!targets.some((target) => target.id === id && target.hp > 0)) this.lastTrailWindow.delete(id);
        this.trails = this.trails.filter((trail) => now < trail.bornAt + 1600);
        for (const [id, burn] of this.burns) {
            const target = targets.find((candidate) => candidate.id === id && candidate.hp > 0);
            if (target === undefined) { this.burns.delete(id); continue; }
            while (burn.nextTickAt <= now && burn.nextTickAt <= burn.expiresAt) {
                hits.push({ targetId: id, damage: 3.2, source: "scorched-chains" });
                burn.nextTickAt += 400;
            }
            if (now >= burn.expiresAt) { this.burns.delete(id); continue; }
            if (burn.trailCount < 4 && now - burn.lastTrailAt >= 400 && Math.hypot(target.x - burn.x, target.y - burn.y) >= 24) {
                this.addTrail(target, now, counter);
                burn.x = target.x;
                burn.y = target.y;
                burn.lastTrailAt = now;
                burn.trailCount += 1;
            }
        }
        return hits;
    }
    private addTrail(point: WorldPoint, now: number, counter: SynergyCounter): void {
        this.trails = this.trails.filter((trail) => now < trail.bornAt + 1600);
        if (this.trails.length >= 12) { counter.rejected += 1; return; }
        this.trails.push({ x: point.x, y: point.y, bornAt: now, nextTickAt: now + 400 });
    }
}

export class BastionFeastRuntime {
    public charges = 0;
    public preparingAt: number | undefined;
    public cooldownUntil = 0;
    private lastBatchId = -1;
    public charge(batchId: number, victims: readonly WorldPoint[], now: number, gate: GateBounds, radius: number): WorldPoint | undefined {
        if (batchId <= this.lastBatchId) return undefined;
        this.lastBatchId = batchId;
        if (this.preparingAt !== undefined || now < this.cooldownUntil) return undefined;
        const victim = victims.find((point) => distanceToGateOutline(point, gate) <= radius);
        if (victim === undefined) return undefined;
        this.charges += 1;
        if (this.charges === 4) { this.charges = 0; this.preparingAt = now; }
        return { x: victim.x, y: victim.y };
    }
    public advance(now: number, gate: WorldPoint, targets: readonly SynergyTarget[]): SynergyHit[] | undefined {
        if (this.preparingAt === undefined || now < this.preparingAt + 450) return undefined;
        this.cooldownUntil = this.preparingAt + 450 + 8000;
        this.preparingAt = undefined;
        return targets.filter((target) => target.hp > 0 && Math.hypot(target.x - gate.x, target.y - gate.y) <= 180)
            .map((target) => ({ targetId: target.id, damage: 40, source: "bastion-feast" }));
    }
}

export interface DoomSpore extends WorldPoint {
    readonly instanceId: number;
    state: "cocoon" | "larva";
    bornAt: number;
    x: number;
    y: number;
    angle: number;
    side?: 1 | -1;
    targetId?: number;
}
export class DoomSporesRuntime {
    public spores: DoomSpore[] = [];
    private lastAcceptedAt = Number.NEGATIVE_INFINITY;
    private readonly resolved = new Set<number>();
    public accept(event: BroodEndEvent, now: number, fertile: (point: WorldPoint) => boolean, counter: SynergyCounter): boolean {
        if (this.resolved.has(event.instanceId)) return false;
        this.resolved.add(event.instanceId);
        if (event.cause !== "timeout" || event.kind !== "hellspawn"
            || !["standard", "devour", "awakens-variant"].includes(event.spawnSource) || !fertile(event)) return false;
        if (now - this.lastAcceptedAt < 600 || this.spores.length >= 8) { counter.rejected += 1; return false; }
        this.lastAcceptedAt = now;
        this.spores.push({ instanceId: event.instanceId, x: event.x, y: event.y, state: "cocoon", bornAt: now, angle: 0 });
        counter.triggers += 1;
        return true;
    }
    public advance(now: number, deltaMs: number, targets: readonly SynergyTarget[], fertile: (point: WorldPoint) => boolean,
        suppressed: (point: WorldPoint) => boolean, gate: GateBounds,
        world: { left: number; right: number; top: number; bottom: number }, counter: SynergyCounter,
    ): { hits: SynergyHit[]; hatched: WorldPoint[]; dissolved: WorldPoint[]; bursts: WorldPoint[] } {
        const hits: SynergyHit[] = [];
        const hatched: WorldPoint[] = [];
        const dissolved: WorldPoint[] = [];
        const bursts: WorldPoint[] = [];
        this.spores = this.spores.filter((spore) => {
            if (suppressed(spore) || (spore.state === "cocoon" && !fertile(spore))) { dissolved.push({ ...spore }); return false; }
            let movementMs = deltaMs;
            if (spore.state === "cocoon") {
                if (now < spore.bornAt + 900) return true;
                spore.bornAt += 900;
                spore.state = "larva";
                if (Math.abs(spore.x - gate.x) < gate.width / 2 + 8 && Math.abs(spore.y - gate.y) < gate.height / 2 + 8) {
                    const edge = getNearestPointOnGateOutline(spore, gate);
                    const dx = edge.x - gate.x;
                    const dy = edge.y - gate.y;
                    spore.x = edge.x + (Math.abs(dx) >= gate.width / 2 ? Math.sign(dx) * 8 : 0);
                    spore.y = edge.y + (Math.abs(dy) >= gate.height / 2 ? Math.sign(dy) * 8 : 0);
                }
                movementMs = Math.min(deltaMs, now - spore.bornAt);
                counter.hatched += 1;
                hatched.push({ ...spore });
            }
            const expires = now >= spore.bornAt + 2200;
            movementMs = Math.min(movementMs, Math.max(0, spore.bornAt + 2200 - Math.max(spore.bornAt, now - deltaMs)));
            const target = targets.find((candidate) => candidate.id === spore.targetId && candidate.hp > 0)
                ?? targets.filter((candidate) => candidate.hp > 0 && Math.hypot(candidate.x - spore.x, candidate.y - spore.y) <= 260)
                .sort((a, b) => Math.hypot(a.x - spore.x, a.y - spore.y) - Math.hypot(b.x - spore.x, b.y - spore.y) || a.id - b.id)[0];
            if (target === undefined) {
                spore.targetId = undefined;
                if (expires) dissolved.push({ ...spore });
                return !expires;
            }
            spore.targetId = target.id;
            // Małe odcinki zachowują kolizję i kontakt również przy długiej klatce.
            for (let remaining = movementMs; remaining > 0;) {
                const step = Math.min(16, remaining);
                remaining -= step;
                const distance = Math.hypot(target.x - spore.x, target.y - spore.y);
                if (distance > 18) {
                    const speed = Math.min(200, distance * 1000 / step);
                    const movement = resolveGateMovement(spore, { x: (target.x - spore.x) / distance * speed, y: (target.y - spore.y) / distance * speed }, 8, gate, step, spore.side);
                    spore.side = movement.side;
                    const next = { x: Math.max(world.left + 8, Math.min(world.right - 8, spore.x + movement.velocity.x * step / 1000)),
                        y: Math.max(world.top + 8, Math.min(world.bottom - 8, spore.y + movement.velocity.y * step / 1000)) };
                    if ((Math.abs(next.x - gate.x) >= gate.width / 2 || Math.abs(next.y - gate.y) >= gate.height / 2) && distanceToGateOutline(next, gate) >= 8) { spore.x = next.x; spore.y = next.y; }
                    spore.angle = Math.atan2(movement.velocity.y, movement.velocity.x);
                }
                if (suppressed(spore)) { dissolved.push({ ...spore }); return false; }
                if (Math.hypot(target.x - spore.x, target.y - spore.y) <= 18) {
                    bursts.push({ ...spore });
                    for (const victim of targets) if (victim.hp > 0 && Math.hypot(victim.x - spore.x, victim.y - spore.y) <= 45) {
                        hits.push({ targetId: victim.id, damage: 24, source: "doom-spores" });
                    }
                    return false;
                }
            }
            if (expires) dissolved.push({ ...spore });
            return !expires;
        });
        return { hits, hatched, dissolved, bursts };
    }
}
