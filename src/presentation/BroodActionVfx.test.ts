import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import { getBroodVfxFrame, resolveBroodVfxTargetPoints, type BroodVfxVariant } from "./BroodActionVfx";

describe("rasterowe VFX Hellspawn", () => {
    it("przypisuje osobną ramkę każdej akcji M94-M95", () => {
        const variants: readonly BroodVfxVariant[] = [
            "spike", "spike-impact", "infection", "birth", "attack", "explosion", "brood-feast", "tentacled-brood",
        ];

        expect(variants.map(getBroodVfxFrame)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
        expect(new Set(variants.map(getBroodVfxFrame)).size).toBe(variants.length);
    });

    it("zachowuje cel o identyfikatorze zero używany przez Gabriela", () => {
        expect(resolveBroodVfxTargetPoints([2, 0], [
            { id: 0, x: 400, y: 500 },
            { id: 2, x: 100, y: 200 },
        ])).toEqual([
            { x: 100, y: 200 },
            { x: 400, y: 500 },
        ]);
    });
});
