import { describe, expect, it } from "vitest";

import { getGateBounds } from "../combat/GateGeometry";
import { getHellfireMoatProfile } from "../combat/HellfireMoat";
import { getMoatContour } from "./HellfireMoatGeometry";

describe("obrys prezentacji fosy", () => {
    it("prowadzi ogień w stałej odległości od przesuniętego korpusu, także na narożnikach Ascended", () => {
        const bounds = getGateBounds({ x: 800, y: 600 });
        for (const ascended of [false, true]) {
            const radius = getHellfireMoatProfile(3, ascended).radius;
            const points = getMoatContour(bounds, radius, 64);
            for (let index = 0; index < points.length; index += 1) {
                const point = points[index]!;
                const dx = Math.max(0, Math.abs(point.x - bounds.x) - bounds.width / 2);
                const dy = Math.max(0, Math.abs(point.y - bounds.y) - bounds.height / 2);
                expect(Math.hypot(dx, dy)).toBeCloseTo(radius, 6);
                const next = points[(index + 1) % points.length]!;
                expect(Math.hypot(next.x - point.x, next.y - point.y)).toBeLessThan(31);
            }
            expect(points.some((point) => point.x < bounds.x - bounds.width / 2)).toBe(true);
            expect(points.some((point) => point.x > bounds.x + bounds.width / 2)).toBe(true);
            expect(points.some((point) => point.y < bounds.y - bounds.height / 2)).toBe(true);
            expect(points.some((point) => point.y > bounds.y + bounds.height / 2)).toBe(true);
        }
    });
});
