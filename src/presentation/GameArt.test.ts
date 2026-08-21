import { describe, expect, it } from "vitest";

import {
    enemyTextureKeys,
    gateBodyContract,
    gameArtAssets,
    getScaledCircleBody,
    getUpgradeCardTextureKey,
    getUpgradeVisualStates,
    shouldUseRasterCardIcons,
    shouldUseProceduralArt,
    upgradeArt,
} from "./GameArt";
import { availableUpgrades } from "../progression/Upgrades";

describe("katalog rasterowej oprawy", () => {
    it("zachowuje bazowe prostokątne body Wrót", () => {
        expect(gateBodyContract).toEqual({ width: 150, height: 150, isCircle: false });
    });

    it("mapuje komplet ośmiu ról, Lewiatana i Gabriela", () => {
        expect(Object.keys(enemyTextureKeys)).toHaveLength(8);
        expect(gameArtAssets.filter((asset) => asset.path.startsWith("assets/characters/"))).toHaveLength(10);
    });

    it("zapewnia osobny moduł i ikonę dla wszystkich 18 upgrade'ów", () => {
        expect(availableUpgrades).toHaveLength(18);
        expect(Object.keys(upgradeArt)).toEqual(availableUpgrades.map((upgrade) => upgrade.id));
        expect(new Set(Object.values(upgradeArt).flatMap((entry) => [entry.mutationKey, entry.cardKey])).size).toBe(36);
    });

    it("nadaje widoczny stan prezentacji każdemu aktywnemu upgrade'owi", () => {
        const ranks = Object.fromEntries(availableUpgrades.map((upgrade) => [upgrade.id, upgrade.maxRank]));
        const states = getUpgradeVisualStates(ranks);
        expect(states.map((state) => state.id)).toEqual(availableUpgrades.map((upgrade) => upgrade.id));
        expect(states.every((state) => state.size > 0 && state.distance > 0)).toBe(true);
        expect(getUpgradeVisualStates({ "infernal-spines": 3 })).toEqual([
            expect.objectContaining({ id: "infernal-spines", rank: 3, distance: 43, size: 53 }),
        ]);
    });

    it.each([
        ["Lewiatan", 192, 256, 112, 42],
        ["Gabriel", 192, 256, 118, 46],
        ["Penitent", 192, 256, 44.1, 18],
        ["Soul", 128, 128, 30, 10],
    ])("utrzymuje logiczny promień %s niezależnie od rozmiaru bitmapy", (_name, width, height, displayWidth, radius) => {
        const body = getScaledCircleBody(width, height, displayWidth, radius);
        expect(body.radius * (displayWidth / width)).toBeCloseTo(radius);
        expect((body.offsetX + body.radius) * (displayWidth / width)).toBeCloseTo(displayWidth / 2);
    });

    it("wskazuje public/assets bez duplikatów kluczy ani ścieżek", () => {
        expect(gameArtAssets).toHaveLength(55);
        expect(new Set(gameArtAssets.map((asset) => asset.key)).size).toBe(gameArtAssets.length);
        expect(new Set(gameArtAssets.map((asset) => asset.path)).size).toBe(gameArtAssets.length);
        expect(gameArtAssets.every((asset) => asset.path.startsWith("assets/") && asset.path.endsWith(".png"))).toBe(true);
    });

    it("dopuszcza proceduralny fallback wyłącznie jawnie w debug", () => {
        expect(shouldUseProceduralArt(true, "?proceduralArt=1")).toBe(true);
        expect(shouldUseProceduralArt(true, "")).toBe(false);
        expect(shouldUseProceduralArt(false, "?proceduralArt=1")).toBe(false);
        expect(shouldUseRasterCardIcons(true, "?proceduralArt=1")).toBe(false);
        expect(shouldUseRasterCardIcons(false, "?proceduralArt=1")).toBe(true);
        expect(getUpgradeCardTextureKey("devouring-maw", true, "?proceduralArt=1")).toBeUndefined();
        expect(getUpgradeCardTextureKey("devouring-maw", false, "?proceduralArt=1"))
            .toBe("art-card-devouring-maw");
    });
});
