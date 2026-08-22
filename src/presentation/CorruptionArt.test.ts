import { describe, expect, it } from "vitest";

import { corruptionChoiceLayout, corruptionTerrainLayerCount, getCorruptionTerrainPolicy } from "./CorruptionArt";

describe("rasterowe warstwy Corruption", () => {
    it("utrzymuje stałą liczbę warstw niezależnie od etapu", () => {
        for (const stage of ["stain", "living-hell", "infernal-growth", "hell-claims-all"] as const) {
            expect(getCorruptionTerrainPolicy(stage)).toHaveLength(corruptionTerrainLayerCount);
        }
        expect(corruptionTerrainLayerCount).toBe(4);
    });

    it("dokłada kolejne warstwy bez cofania wcześniejszych", () => {
        expect(getCorruptionTerrainPolicy("stain").map((layer) => layer.active))
            .toEqual([true, false, false, false]);
        expect(getCorruptionTerrainPolicy("living-hell").map((layer) => layer.active))
            .toEqual([true, true, false, false]);
        expect(getCorruptionTerrainPolicy("infernal-growth").map((layer) => layer.active))
            .toEqual([true, true, true, false]);
        expect(getCorruptionTerrainPolicy("hell-claims-all").map((layer) => layer.active))
            .toEqual([true, true, true, true]);
    });

    it("różnicuje paletę specjalizacji przy zachowaniu niskiego kontrastu", () => {
        const crimson = getCorruptionTerrainPolicy("hell-claims-all", "crimson-dominion");
        const abyssal = getCorruptionTerrainPolicy("hell-claims-all", "abyssal-dominion");
        const infernal = getCorruptionTerrainPolicy("hell-claims-all", "infernal-brood");

        expect(new Set([crimson[1]!.tint, abyssal[1]!.tint, infernal[1]!.tint]).size).toBe(3);
        expect([...crimson, ...abyssal, ...infernal].every((layer) => layer.alpha <= 0.58)).toBe(true);
    });

    it("mieści trzy wybory w wirtualnym viewportcie desktop i mobile landscape bez przewijania", () => {
        const halfWidth = corruptionChoiceLayout.cardWidth / 2;
        const halfHeight = corruptionChoiceLayout.cardHeight / 2;
        expect(corruptionChoiceLayout.cardCenters.every((x) => x - halfWidth >= 0
            && x + halfWidth <= corruptionChoiceLayout.viewportWidth)).toBe(true);
        expect(corruptionChoiceLayout.cardCenterY - halfHeight).toBeGreaterThan(corruptionChoiceLayout.headingY);
        expect(corruptionChoiceLayout.cardCenterY + halfHeight).toBeLessThan(corruptionChoiceLayout.viewportHeight);
        expect(corruptionChoiceLayout.textY).toBeLessThan(corruptionChoiceLayout.cardCenterY + halfHeight);
    });
});
