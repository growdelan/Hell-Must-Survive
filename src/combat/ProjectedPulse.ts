import type { WorldPoint } from "./Combat";
import type { GateBounds } from "./LateEnemyBehaviors";
import type { InfernalPulseWorldBounds } from "./InfernalPulse";

export function getProjectedPulseRadius(gate: GateBounds, radius: number): number {
    if (![gate.width, gate.height, radius].every(Number.isFinite) || gate.width <= 0 || gate.height <= 0 || radius < 0)
        throw new Error("Niepoprawny promień projekcji.");
    return Math.round(Math.sqrt((2 * radius * (gate.width + gate.height) + Math.PI * radius ** 2) / Math.PI) / 5) * 5;
}

export function sweepProjectedPulse(origin: WorldPoint, target: WorldPoint, targetId: number, distance: number,
    collisionRadius: number, gate: GateBounds, world: InfernalPulseWorldBounds, obstacles: readonly GateBounds[] = []): WorldPoint {
    if (![origin.x, origin.y, target.x, target.y, distance, collisionRadius].every(Number.isFinite)) return { ...target };
    const length = Math.hypot(target.x - origin.x, target.y - origin.y);
    const angle = Math.abs(Math.floor(targetId)) % 4 * Math.PI / 2;
    const direction = length === 0 ? { x: Math.cos(angle), y: Math.sin(angle) }
        : { x: (target.x - origin.x) / length, y: (target.y - origin.y) / length };
    const radius = Math.max(0, collisionRadius);
    const dx = direction.x * Math.max(0, distance);
    const dy = direction.y * Math.max(0, distance);
    let fraction = 1;
    for (const [position, movement, minimum, maximum] of [
        [target.x, dx, world.left + radius, world.right - radius],
        [target.y, dy, world.top + radius, world.bottom - radius],
    ]) {
        if (position < minimum || position > maximum) return { ...target };
        if (movement > 0) fraction = Math.min(fraction, (maximum - position) / movement);
        if (movement < 0) fraction = Math.min(fraction, (minimum - position) / movement);
    }
    for (const obstacle of [gate, ...obstacles]) {
        let enter = 0;
        let exit = 1;
        for (const [position, movement, minimum, maximum] of [
            [target.x, dx, obstacle.x - obstacle.width / 2 - radius, obstacle.x + obstacle.width / 2 + radius],
            [target.y, dy, obstacle.y - obstacle.height / 2 - radius, obstacle.y + obstacle.height / 2 + radius],
        ]) {
            if (movement === 0) {
                if (position < minimum || position > maximum) { enter = Infinity; break; }
            } else {
                const a = (minimum - position) / movement;
                const b = (maximum - position) / movement;
                enter = Math.max(enter, Math.min(a, b));
                exit = Math.min(exit, Math.max(a, b));
            }
        }
        if (enter <= exit && exit > 0 && enter <= 1) fraction = Math.min(fraction, Math.max(0, enter - 0.000001));
    }
    return { x: target.x + dx * fraction, y: target.y + dy * fraction };
}
