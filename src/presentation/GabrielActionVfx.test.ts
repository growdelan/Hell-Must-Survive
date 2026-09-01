import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    getGabrielEffectDepth,
    getGabrielTelegraphDepth,
    getGabrielTelegraphGeometry,
    getGabrielVfxFrame,
} from "./GabrielActionVfx";

describe("rasterowe VFX Sir Gabriela", () => {
    it("przypisuje odrębne klatki wszystkim atakom i zdarzeniom", () => {
        expect([
            "charge", "wide-strike", "aura", "beam", "escort", "entry", "purge", "death",
        ].map((variant) => getGabrielVfxFrame(variant as Parameters<typeof getGabrielVfxFrame>[0])))
            .toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    });

    it("zachowuje mechaniczną długość 1,25 i szerokości lane bez geometrycznego telegraphu", () => {
        const charge = getGabrielTelegraphGeometry("charge", { x: 0, y: 0 }, { x: 400, y: 0 }, 0);
        const beam = getGabrielTelegraphGeometry("beam", { x: 0, y: 0 }, { x: 400, y: 0 }, 0);

        expect(charge).toMatchObject({ x: 250, y: 0, width: 500, height: 116, rotation: 0 });
        expect(beam).toMatchObject({ x: 250, y: 0, width: 500, height: 84, rotation: 0 });
    });

    it("renderuje aurę i oczyszczenie pod jednostkami, ale ataki nad nimi", () => {
        expect(getGabrielTelegraphDepth("aura")).toBe(1.85);
        expect(getGabrielTelegraphDepth("purge")).toBe(1.85);
        expect(getGabrielEffectDepth("aura")).toBe(1.85);
        expect(getGabrielEffectDepth("wide-strike")).toBeGreaterThan(3);
    });
});
