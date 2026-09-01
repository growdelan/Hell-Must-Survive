import { describe, expect, it } from "vitest";

import {
    advanceLayerReveal,
    getArenaMotePosition,
    getCorruptionLayerMotion,
    getSoulAnimatedScale,
} from "./WorldPresentation";

describe("animowana prezentacja świata", () => {
    it("zatrzymuje Souls i atmosferę, gdy aktywny czas nie rośnie", () => {
        const soul = getSoulAnimatedScale(1, { scale: 1.35, pulseStrength: 0.06 }, 1_200, 4);
        const mote = getArenaMotePosition(3, 1_200, 2_400, 1_600);

        expect(getSoulAnimatedScale(1, { scale: 1.35, pulseStrength: 0.06 }, 1_200, 4)).toBe(soul);
        expect(getArenaMotePosition(3, 1_200, 2_400, 1_600)).toEqual(mote);
    });

    it("odsłania warstwę Corruption wyłącznie przez aktywny delta", () => {
        expect(advanceLayerReveal(0.25, true, 0)).toBe(0.25);
        expect(advanceLayerReveal(0.25, true, 350)).toBe(0.75);
        expect(advanceLayerReveal(0.75, false, 350)).toBe(0.25);
    });

    it("utrzymuje atmosferę i warstwy w niskiej intensywności", () => {
        const layer = getCorruptionLayerMotion(3, 0.2, 1, 8_000);
        const mote = getArenaMotePosition(5, 8_000, 2_400, 1_600);

        expect(layer.alpha).toBeLessThanOrEqual(0.2);
        expect(mote.alpha).toBeLessThan(0.09);
        expect(mote.x).toBeGreaterThanOrEqual(0);
        expect(mote.y).toBeGreaterThanOrEqual(0);
    });
});
