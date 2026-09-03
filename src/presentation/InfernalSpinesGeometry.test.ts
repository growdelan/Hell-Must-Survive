import { describe, expect, it } from "vitest";

import { getInfernalSpineGeometry } from "./InfernalSpinesGeometry";

describe("geometria animowanego kolca", () => {
    it("utrzymuje czubek na celu po obrocie i przy zwiększonym zasięgu", () => {
        const source = { x: 850, y: 440 };
        for (const target of [{ x: 790, y: 390 }, { x: 1060, y: 650 }]) {
            const geometry = getInfernalSpineGeometry(source, target, 3);
            const renderedLength = geometry.width * (472 - 40) / 512;
            expect(source.x + Math.cos(geometry.rotation) * renderedLength).toBeCloseTo(target.x);
            expect(source.y + Math.sin(geometry.rotation) * renderedLength).toBeCloseTo(target.y);
        }
    });

    it("zwęża kolec przy bliskim celu bez zmiany długości trafienia między rangami", () => {
        const source = { x: 400, y: 400 };
        const target = { x: 435, y: 400 };
        const close = getInfernalSpineGeometry(source, target, 3);
        const distant = getInfernalSpineGeometry(source, { x: 610, y: 400 }, 3);
        expect(close.height).toBeLessThanOrEqual(35);
        expect(close.height).toBeLessThan(distant.height);
        expect(close.width).toBe(getInfernalSpineGeometry(source, target, 1).width);
    });
});
