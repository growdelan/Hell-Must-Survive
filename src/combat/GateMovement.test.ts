import { describe, expect, it } from "vitest";
import { getGateBounds, getPlayerGateBounds } from "./GateGeometry";
import { resolveGateMovement, resolvePlayerGateMovement } from "./GateMovement";
import { distanceToGateOutline } from "./LateEnemyBehaviors";

const gate = getPlayerGateBounds({ x: 0, y: 0 });

describe("omijanie Wrót", () => {
    it("przepuszcza Lewiatana za Wrotami w obie strony, ale mobek nadal obchodzi pełną bryłę", () => {
        const enemyGate = getGateBounds({ x: 0, y: 0 });
        for (const direction of [-1, 1]) {
            const velocity = { x: direction * 260, y: 0 };
            let position = { x: -direction * 200, y: gate.y - gate.height / 2 - 50 };
            for (let frame = 0; frame < 100; frame += 1) {
                const movement = resolvePlayerGateMovement(position, velocity, 42, gate, 1000 / 60);
                expect(movement.velocity).toEqual(velocity);
                position = { x: position.x + movement.velocity.x / 60, y: position.y };
                expect(distanceToGateOutline(position, gate)).toBeGreaterThanOrEqual(42);
            }
            expect(position.x * direction).toBeGreaterThan(200);
            const enemy = { x: -direction * (enemyGate.width / 2 + 13), y: position.y };
            const blocked = resolveGateMovement(enemy, velocity, 12, enemyGate, 1000 / 60);
            expect(blocked.velocity.x).toBeCloseTo(0);
            expect(Math.abs(blocked.velocity.y)).toBe(260);
        }
    });

    it("ślizga się zgodnie z wejściem na obu ścianach, także po zmianie kierunku", () => {
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
            const position = { x: -x * (gate.width / 2 + 43), y: gate.y - y * 20 };
            const velocity = { x: x * 130, y: y * 130 };
            const movement = resolvePlayerGateMovement(position, velocity, 42, gate, 16);
            expect(Math.sign(movement.velocity.y)).toBe(y);
            const nextWall = { x: -x * 20, y: gate.y - y * (gate.height / 2 + 43) };
            const continued = resolvePlayerGateMovement(nextWall, velocity, 42, gate, 16, movement.side);
            expect(Math.sign(continued.velocity.x)).toBe(x);
            const reversed = resolvePlayerGateMovement(nextWall, { x: -velocity.x, y: velocity.y },
                42, gate, 16, continued.side);
            expect(Math.sign(reversed.velocity.x)).toBe(-x);
        }
    });

    it("z dołu po prawej omija prawy narożnik przy samej górze mimo poprzedniej strony kontaktu", () => {
        for (const x of [-1, 1]) {
            const velocity = { x: 0, y: -260 };
            let position = { x: x * (gate.width / 2 - 2), y: gate.y + gate.height / 2 + 43 };
            let side: 1 | -1 | undefined = x === 1 ? 1 : -1;
            for (let frame = 0; frame < 150; frame += 1) {
                const movement = resolvePlayerGateMovement(position, velocity, 42, gate, 1000 / 60, side);
                side = movement.side;
                expect(movement.velocity.x * x).toBeGreaterThanOrEqual(-0.0001);
                expect(movement.velocity.y).toBeLessThanOrEqual(0.0001);
                position = {
                    x: position.x + movement.velocity.x / 60,
                    y: position.y + movement.velocity.y / 60,
                };
                expect(distanceToGateOutline(position, gate)).toBeGreaterThanOrEqual(42 - 0.001);
            }
            expect(position.y).toBeLessThan(gate.y - gate.height / 2 - 42);
        }
    });

    it("pozwala minąć cztery ściany i narożniki jednym kierunkiem bez penetracji ani przyspieszenia", () => {
        for (const delta of [1000 / 60, 1000 / 30]) {
            for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
                const length = Math.hypot(x!, y!);
                const velocity = { x: x! / length * 260, y: y! / length * 260 };
                let position = { x: -velocity.x, y: gate.y - velocity.y };
                let side: 1 | -1 | undefined;
                let contactSide: 1 | -1 | undefined;
                for (let elapsed = 0; elapsed < 3500; elapsed += delta) {
                    const movement = resolvePlayerGateMovement(position, velocity, 42, gate, delta, side);
                    side = movement.side;
                    if (side !== undefined) {
                        contactSide ??= side;
                        expect(side).toBe(contactSide);
                    }
                    expect(Math.hypot(movement.velocity.x, movement.velocity.y)).toBeCloseTo(260);
                    position = {
                        x: position.x + movement.velocity.x * delta / 1000,
                        y: position.y + movement.velocity.y * delta / 1000,
                    };
                    expect(distanceToGateOutline(position, gate)).toBeGreaterThanOrEqual(42 - 0.001);
                }
                expect(position.x * velocity.x + (position.y - gate.y) * velocity.y).toBeGreaterThan(260 * 200);
                expect(side).toBeUndefined();
            }
        }
    });

    it("wybiera bliższy narożnik, zachowuje stronę kontaktu i respektuje puszczenie wejścia", () => {
        const position = { x: -gate.width / 2 - 43, y: gate.y - 20 };
        const velocity = { x: 130, y: 0 };
        const first = resolvePlayerGateMovement(position, velocity, 42, gate, 1000 / 60);
        expect(first.velocity.y).toBe(-130);
        const continued = resolvePlayerGateMovement({ ...position, y: gate.y + 1 }, velocity, 42, gate, 1000 / 60, first.side);
        expect(continued.velocity.y).toBe(-130);
        expect(resolvePlayerGateMovement(position, { x: 0, y: 0 }, 42, gate, 16, first.side))
            .toEqual({ velocity: { x: 0, y: 0 } });
        const away = { x: -130, y: 0 };
        expect(resolvePlayerGateMovement(position, away, 42, gate, 16, first.side).velocity).toEqual(away);
        expect(resolvePlayerGateMovement({ x: -500, y: 0 }, velocity, 42, gate, 16, first.side).side).toBeUndefined();
        const center = { ...position, y: gate.y };
        expect(resolvePlayerGateMovement(center, velocity, 42, gate, 16).velocity.y).toBe(-130);
    });

    it("przepuszcza ruch w pustym górnym marginesie ilustracji i kieruje wzdłuż materialnej bryły", () => {
        const gate = getGateBounds({ x: 0, y: 0 });
        const velocity = { x: 50, y: 0 };
        const margin = { x: -60, y: -140 };
        expect(resolveGateMovement(margin, velocity, 12, gate, 16).velocity).toEqual(velocity);
        const side = { x: -gate.width / 2 - 13, y: gate.y };
        const movement = resolveGateMovement(side, velocity, 12, gate, 16);
        expect(movement.velocity.x).toBeCloseTo(0);
        expect(Math.abs(movement.velocity.y)).toBe(50);
    });
});
