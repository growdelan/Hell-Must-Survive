import type { WorldPoint } from "./Combat";
import { getNearestPointOnGateOutline, type GateBounds } from "./LateEnemyBehaviors";

export interface GateMovementResult {
    readonly velocity: WorldPoint;
    readonly side?: 1 | -1;
}

export function resolvePlayerGateMovement(
    position: WorldPoint,
    velocity: WorldPoint,
    radius: number,
    gate: GateBounds,
    deltaMs: number,
    side?: 1 | -1,
): GateMovementResult {
    const speed = Math.hypot(velocity.x, velocity.y);
    const point = getNearestPointOnGateOutline(position, gate);
    const dx = position.x - point.x;
    const dy = position.y - point.y;
    const distance = Math.hypot(dx, dy);
    if (speed === 0 || distance === 0) return { velocity };

    const tangent = { x: -dy / distance, y: dx / distance };
    const requestedTangent = velocity.x * tangent.x + velocity.y * tangent.y;
    let inputSide: 1 | -1;
    if (Math.abs(requestedTangent) > speed * 0.0001) {
        inputSide = requestedTangent < 0 ? -1 : 1;
    } else {
        const nearerSide = Math.abs(dx) > Math.abs(dy)
            ? (position.y - gate.y) * tangent.y
            : (position.x - gate.x) * tangent.x;
        // Pamięć rozstrzyga tylko niemal równą odległość; nie wymusza dalszego narożnika.
        inputSide = Math.abs(nearerSide) <= 2 ? side ?? 1 : nearerSide < 0 ? -1 : 1;
    }
    return resolveGateMovement(position, velocity, radius, gate, deltaMs, side, inputSide);
}

export function resolveGateMovement(
    position: WorldPoint,
    velocity: WorldPoint,
    radius: number,
    gate: GateBounds,
    deltaMs: number,
    side?: 1 | -1,
    preferredSide?: 1 | -1,
): GateMovementResult {
    const speed = Math.hypot(velocity.x, velocity.y);
    if (speed === 0) return { velocity };

    const point = getNearestPointOnGateOutline(position, gate);
    const dx = position.x - point.x;
    const dy = position.y - point.y;
    const distance = Math.hypot(dx, dy);
    const lookAhead = speed * Math.min(50, Math.max(1000 / 60, deltaMs)) / 1000;
    if (distance === 0) return { velocity };
    if (distance > radius + lookAhead + 2) {
        // Ruch styczny wokół narożnika lekko oddala korpus; nie wybieramy wtedy strony od nowa.
        return { velocity, side: distance <= radius + lookAhead + 10 ? side : undefined };
    }

    side = preferredSide ?? side;

    const normal = { x: dx / distance, y: dy / distance };
    const inwardSpeed = -(velocity.x * normal.x + velocity.y * normal.y);
    if (inwardSpeed <= 0.0001) {
        return { velocity, side };
    }

    const tangent = { x: -normal.y, y: normal.x };
    if (side === undefined) {
        const requestedTangent = velocity.x * tangent.x + velocity.y * tangent.y;
        // Na płaskiej ścianie wybieramy bliższy narożnik; remis ma zawsze ten sam zwrot.
        const nearerSide = Math.abs(normal.x) > Math.abs(normal.y)
            ? (position.y - gate.y) * tangent.y
            : (position.x - gate.x) * tangent.x;
        side = nearerSide === 0
            ? (requestedTangent < 0 ? -1 : 1)
            : (nearerSide < 0 ? -1 : 1);
    }
    return {
        velocity: { x: tangent.x * side * speed, y: tangent.y * side * speed },
        side,
    };
}
