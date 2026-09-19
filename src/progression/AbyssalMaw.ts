import type { WorldPoint } from "../combat/Combat";
import { resolveGateMovement } from "../combat/GateMovement";
import { distanceToGateOutline, type GateBounds } from "../combat/LateEnemyBehaviors";
import type { MawBeneathGateTelegraph } from "../combat/MawBeneathGate";
import type { TentacleHit } from "./Abyss";
import { recordSynergyCondition, type SynergyCounter } from "./Synergies";

export function redirectAbyssalPull(hit: TentacleHit, target: WorldPoint,
    telegraphs: MawBeneathGateTelegraph | readonly MawBeneathGateTelegraph[] | undefined, gate: GateBounds,
    world: { left: number; right: number; top: number; bottom: number }, radius: number,
    counter?: SynergyCounter, now = 0,
): WorldPoint | undefined {
    const candidates: readonly MawBeneathGateTelegraph[] = telegraphs === undefined ? []
        : "remainingMs" in telegraphs ? [telegraphs] : telegraphs;
    const telegraph = candidates.filter(candidate => {
        const distance = Math.hypot(target.x - candidate.x, target.y - candidate.y);
        return candidate.remainingMs > 0 && distance > 1 && distance <= candidate.radius + 100;
    }).sort((a, b) => Math.hypot(target.x - a.x, target.y - a.y) - Math.hypot(target.x - b.x, target.y - b.y)
        || Number(a.emitterId === "organ") - Number(b.emitterId === "organ"))[0];
    if (telegraph === undefined || telegraph.remainingMs <= 0 || hit.targetClass === "boss") return undefined;
    const distance = Math.hypot(target.x - telegraph.x, target.y - telegraph.y);
    const budget = Math.hypot(hit.pull.x, hit.pull.y);
    if (budget === 0 || distance > telegraph.radius + 100 || distance <= 1) return undefined;
    const point = { ...target };
    let side: 1 | -1 | undefined;
    // Małe odcinki zapobiegają przejściu przez Wrota przy natychmiastowym pull.
    for (let remaining = Math.min(budget, distance); remaining > 0;) {
        const step = Math.min(4, remaining);
        remaining -= step;
        const dx = telegraph.x - point.x;
        const dy = telegraph.y - point.y;
        const length = Math.hypot(dx, dy);
        if (length <= 1) break;
        const movement = resolveGateMovement(point, { x: dx / length * step * 60, y: dy / length * step * 60 }, radius, gate, 1000 / 60, side);
        side = movement.side;
        const next = { x: Math.max(world.left + radius, Math.min(world.right - radius, point.x + movement.velocity.x / 60)),
            y: Math.max(world.top + radius, Math.min(world.bottom - radius, point.y + movement.velocity.y / 60)) };
        if (Math.abs(next.x - gate.x) < gate.width / 2 && Math.abs(next.y - gate.y) < gate.height / 2
            || distanceToGateOutline(next, gate) < radius - 0.01) break;
        Object.assign(point, next);
    }
    const redirected = { x: point.x - target.x, y: point.y - target.y };
    if (counter !== undefined && Math.hypot(redirected.x, redirected.y) > 1) recordSynergyCondition(counter, now);
    return redirected;
}
