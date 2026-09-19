import { resolveGateMovement } from "../combat/GateMovement";
import { distanceToGateOutline, getNearestPointOnGateOutline, type GateBounds } from "../combat/LateEnemyBehaviors";
import type { WorldPoint } from "../combat/Combat";
import { recordSynergyCondition, type SynergyCounter, type SynergyHit, type SynergyTarget } from "./Synergies";

export interface ArtilleryDefender extends WorldPoint {
    readonly instanceId: number;
    state: "egg" | "defender";
    bornAt: number;
    nextAttackAt: number;
    lastAttackAt: number;
    x: number;
    y: number;
    angle: number;
    targetId?: number;
    side?: 1 | -1;
}
export class LivingArtilleryRuntime {
    public units: ArtilleryDefender[] = [];
    private lastAcceptedAt = -Infinity;
    private readonly resolvedImpacts = new Set<number>();

    public accept(impact: WorldPoint & { instanceId: number }, now: number, fertile: (point: WorldPoint) => boolean, counter: SynergyCounter): boolean {
        if (this.resolvedImpacts.has(impact.instanceId)) return false;
        this.resolvedImpacts.add(impact.instanceId);
        if (!fertile(impact)) return false;
        recordSynergyCondition(counter, now);
        if (now - this.lastAcceptedAt < 600 || this.units.length >= 6) { counter.rejected++; return false; }
        this.lastAcceptedAt = now;
        this.units.push({ ...impact, state: "egg", bornAt: now, nextAttackAt: now + 800, lastAttackAt: -Infinity, angle: 0 });
        counter.firstTriggerAtMs ??= now;
        counter.triggers++;
        return true;
    }

    public advance(now: number, deltaMs: number, targets: readonly SynergyTarget[], fertile: (point: WorldPoint) => boolean,
        suppressed: (point: WorldPoint) => boolean, gate: GateBounds,
        world: { left: number; right: number; top: number; bottom: number }, counter: SynergyCounter,
    ): { hits: SynergyHit[]; hatched: WorldPoint[]; dissolved: WorldPoint[] } {
        const hits: SynergyHit[] = [];
        const hatched: WorldPoint[] = [];
        const dissolved: WorldPoint[] = [];
        this.units = this.units.filter(unit => {
            const remove = (): false => { dissolved.push({ x: unit.x, y: unit.y }); return false; };
            if (suppressed(unit) || unit.state === "egg" && !fertile(unit)) return remove();
            if (unit.state === "egg") {
                if (now < unit.bornAt + 800) return true;
                const point = getNearestPointOnGateOutline(unit, gate);
                if (Math.abs(unit.x - gate.x) < gate.width / 2 && Math.abs(unit.y - gate.y) < gate.height / 2 || distanceToGateOutline(unit, gate) < 10) {
                    const dx = point.x - gate.x;
                    const dy = point.y - gate.y;
                    unit.x = point.x + (Math.abs(dx) >= gate.width / 2 ? Math.sign(dx) * 10 : 0);
                    unit.y = point.y + (Math.abs(dy) >= gate.height / 2 ? Math.sign(dy) * 10 : 0);
                }
                if (unit.x < world.left + 10 || unit.x > world.right - 10 || unit.y < world.top + 10 || unit.y > world.bottom - 10 || suppressed(unit)) {
                    counter.rejected++; return remove();
                }
                unit.state = "defender";
                unit.bornAt += 800;
                counter.hatched++;
                hatched.push({ x: unit.x, y: unit.y });
            }
            const expiresAt = unit.bornAt + 4000;
            const end = Math.min(now, expiresAt);
            for (let at = Math.max(unit.bornAt, now - Math.max(0, deltaMs)); at < end;) {
                const step = Math.min(16, end - at);
                at += step;
                const legal = targets.filter(t => t.hp > 0 && Math.hypot(t.x - unit.x, t.y - unit.y) <= 240);
                const target = legal.find(t => t.id === unit.targetId) ?? legal.sort((a,b) => Math.hypot(a.x-unit.x,a.y-unit.y)-Math.hypot(b.x-unit.x,b.y-unit.y)||a.id-b.id)[0];
                unit.targetId = target?.id;
                if (target === undefined) continue;
                const dx = target.x - unit.x;
                const dy = target.y - unit.y;
                const distance = Math.hypot(dx,dy);
                if (distance > 24) {
                    const speed = Math.min(150, (distance - 24) * 1000 / step);
                    const movement = resolveGateMovement(unit, { x: dx / distance * speed, y: dy / distance * speed }, 10, gate, step, unit.side);
                    unit.side = movement.side;
                    const next = { x: Math.max(world.left+10,Math.min(world.right-10,unit.x+movement.velocity.x*step/1000)),
                        y: Math.max(world.top+10,Math.min(world.bottom-10,unit.y+movement.velocity.y*step/1000)) };
                    if ((Math.abs(next.x-gate.x)>=gate.width/2 || Math.abs(next.y-gate.y)>=gate.height/2) && distanceToGateOutline(next,gate)>=10) { unit.x=next.x;unit.y=next.y; }
                    unit.angle=Math.atan2(dy,dx);
                }
                if (suppressed(unit)) return remove();
                if (at < expiresAt && Math.hypot(target.x-unit.x,target.y-unit.y)<=24.001 && at>=unit.nextAttackAt) {
                    hits.push({ targetId: target.id, damage: 8, source: "living-artillery" });
                    unit.lastAttackAt=at; unit.nextAttackAt=at+800;
                }
            }
            return now >= expiresAt ? remove() : true;
        });
        return { hits, hatched, dissolved };
    }
}
