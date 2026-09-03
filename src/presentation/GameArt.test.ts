import { describe, expect, it } from "vitest";

import {
    corruptionChoiceTextureKeys,
    corruptionActionAssets,
    corruptionActionTextureKeys,
    broodActionAssets,
    broodActionTextureKey,
    infernalSpinesTextureKey,
    broodAnimationAssets,
    broodAnimationTextureKeys,
    corruptionTerrainTextureKeys,
    enemyActionAssets,
    enemyActionTextureKey,
    enemyAnimationAssets,
    enemyAnimationTextureKeys,
    enemyTextureKeys,
    gateAscensionTextureKeys,
    gateDraftArtPaths,
    gateDraftTextureKeys,
    gateRuntimeTextureKeys,
    gateUpgradeTextureKeys,
    gateFortificationArtAssets,
    gateDamageTextureKeys,
    gabrielAttackAnimationTextureKey,
    gabrielActionTextureKey,
    gabrielAnimationTextureKey,
    gabrielPresentationAssets,
    gameArtAssets,
    isSpriteSheetAsset,
    leviathanAnimationAssets,
    leviathanAnimationTextureKey,
    leviathanVfxTextureKeys,
    getScaledCircleBody,
    getCorruptionChoiceTextureKey,
    getUpgradeCardTextureKey,
    getUpgradeVisualStates,
    shouldUseRasterCardIcons,
    shouldUseProceduralArt,
    startScreenArtPaths,
    upgradeArt,
} from "./GameArt";
import { availableUpgrades } from "../progression/Upgrades";
import { gateUpgradeIds } from "../progression/GateUpgrades";

describe("katalog rasterowej oprawy", () => {
    it("kataloguje pięć bazowych stanów Wrót bez mnożenia wariantów fortyfikacji", () => {
        expect(gateDamageTextureKeys).toEqual({
            intact: "art-world-gate",
            damaged: "art-world-gate-damaged",
            heavy: "art-world-gate-heavy",
            critical: "art-world-gate-critical",
            destroyed: "art-world-gate-destroyed",
        });
        expect(gameArtAssets.filter((asset) => asset.path.startsWith("assets/world/gate"))).toEqual([
            { key: gateDamageTextureKeys.intact, path: "assets/world/gate.png" },
            { key: gateDamageTextureKeys.damaged, path: "assets/world/gate-damaged.png" },
            { key: gateDamageTextureKeys.heavy, path: "assets/world/gate-heavy.png" },
            { key: gateDamageTextureKeys.critical, path: "assets/world/gate-critical.png" },
            { key: gateDamageTextureKeys.destroyed, path: "assets/world/gate-destroyed.png" },
        ]);
    });

    it("mapuje komplet animowanych ról i pozostawia statycznego Lewiatana dla HUD", () => {
        expect(Object.keys(enemyTextureKeys)).toHaveLength(8);
        expect(enemyTextureKeys).toEqual(enemyAnimationTextureKeys);
        expect(gameArtAssets.filter((asset) => asset.path.startsWith("assets/characters/")
            && !asset.path.includes("/animated/"))).toHaveLength(9);
        expect(gameArtAssets.some((asset) => asset.path === "assets/characters/gabriel.png")).toBe(false);
    });

    it("kataloguje osiem arkuszy animacji standardowych przeciwników", () => {
        expect(enemyAnimationAssets).toHaveLength(8);
        expect(enemyAnimationAssets.every((asset) => isSpriteSheetAsset(asset)
            && asset.frameConfig.frameWidth === 256 && asset.frameConfig.frameHeight === 320)).toBe(true);
        expect(enemyAnimationAssets.map((asset) => asset.path)).toEqual([
            "assets/characters/animated/penitent-sheet-v1.png",
            "assets/characters/animated/crusader-sheet-v1.png",
            "assets/characters/animated/longbowman-sheet-v1.png",
            "assets/characters/animated/templar-sheet-v1.png",
            "assets/characters/animated/priest-sheet-v1.png",
            "assets/characters/animated/exorcist-sheet-v1.png",
            "assets/characters/animated/paladin-sheet-v1.png",
            "assets/characters/animated/siege-engine-sheet-v1.png",
        ]);
    });

    it("kataloguje dedykowany arkusz pocisków, stref i impaktów krucjaty", () => {
        expect(enemyActionAssets).toEqual([{
            key: enemyActionTextureKey,
            path: "assets/fx/enemies/crusade-actions-sheet-v1.png",
            frameConfig: { frameWidth: 256, frameHeight: 256 },
        }]);
    });

    it("kataloguje osobne arkusze animacji i akcji Gabriela", () => {
        expect(gabrielPresentationAssets).toEqual([
            {
                key: gabrielAttackAnimationTextureKey,
                path: "assets/fx/enemies/gabriel-attacks-sheet-v2.png",
                frameConfig: { frameWidth: 313, frameHeight: 313 },
            },
            {
                key: gabrielAnimationTextureKey,
                path: "assets/characters/animated/gabriel-sheet-v1.png",
                frameConfig: { frameWidth: 256, frameHeight: 320 },
            },
            {
                key: gabrielActionTextureKey,
                path: "assets/fx/enemies/gabriel-actions-sheet-v1.png",
                frameConfig: { frameWidth: 256, frameHeight: 256 },
            },
        ]);
    });

    it("kataloguje arkusze pomiotu, jego wspólne akcje i osobne klatki kolców", () => {
        expect(Object.keys(broodAnimationTextureKeys)).toEqual(["larva", "parasite", "hellspawn", "imp"]);
        expect(broodAnimationAssets).toHaveLength(4);
        expect(broodAnimationAssets.every((asset) => asset.frameConfig.frameWidth === 256
            && asset.frameConfig.frameHeight === 320)).toBe(true);
        expect(broodActionAssets).toEqual([{
            key: broodActionTextureKey,
            path: "assets/fx/leviathan/hellspawn-sheet-v1.png",
            frameConfig: { frameWidth: 256, frameHeight: 256 },
        }, {
            key: infernalSpinesTextureKey,
            path: "assets/fx/leviathan/infernal-spines-sheet-v1.png",
            frameConfig: { frameWidth: 512, frameHeight: 256 },
        }]);
    });

    it("kataloguje poprawną geometrię arkusza Lewiatana i dwóch paczek VFX", () => {
        expect(leviathanAnimationAssets).toHaveLength(3);
        expect(leviathanAnimationAssets.map((asset) => asset.key)).toEqual([
            leviathanAnimationTextureKey,
            leviathanVfxTextureKeys.gluttony,
            leviathanVfxTextureKeys.abyss,
        ]);
        expect(leviathanAnimationAssets[0]).toMatchObject({
            frameConfig: { frameWidth: 256, frameHeight: 320 },
        });
        expect(leviathanAnimationAssets.slice(1).every((asset) => isSpriteSheetAsset(asset)
            && asset.frameConfig.frameWidth === 256 && asset.frameConfig.frameHeight === 256)).toBe(true);
    });

    it("zapewnia osobny moduł i ikonę dla wszystkich 18 upgrade'ów", () => {
        expect(availableUpgrades).toHaveLength(18);
        expect(Object.keys(upgradeArt)).toEqual(availableUpgrades.map((upgrade) => upgrade.id));
        expect(new Set(Object.values(upgradeArt).flatMap((entry) => [entry.mutationKey, entry.cardKey])).size).toBe(36);
    });

    it("kataloguje trzy warstwy etapów i trzy ilustracje specjalizacji", () => {
        expect(Object.keys(corruptionTerrainTextureKeys)).toEqual([
            "base", "living-hell", "infernal-growth", "hell-claims-all",
        ]);
        expect(Object.keys(corruptionChoiceTextureKeys)).toEqual([
            "crimson-dominion", "abyssal-dominion", "infernal-brood",
        ]);
        expect(gameArtAssets.filter((asset) => asset.path.startsWith("assets/corruption/"))).toHaveLength(6);
        expect(getCorruptionChoiceTextureKey("crimson-dominion", false, ""))
            .toBe("art-corruption-choice-crimson-dominion");
        expect(getCorruptionChoiceTextureKey("crimson-dominion", true, "?proceduralArt=1")).toBeUndefined();
    });

    it("kataloguje trzy ośmioklatkowe arkusze akcji specjalizacji Corruption", () => {
        expect(Object.keys(corruptionActionTextureKeys)).toEqual([
            "crimson-dominion", "abyssal-dominion", "infernal-brood",
        ]);
        expect(corruptionActionAssets).toEqual(Object.entries(corruptionActionTextureKeys).map(([specialization, key]) => ({
            key,
            path: `assets/fx/corruption/${specialization}-sheet-v1.png`,
            frameConfig: { frameWidth: 256, frameHeight: 256 },
        })));
    });

    it("kataloguje oprawę Gate Draft i zachowuje preload wspólnego tła menu", () => {
        expect(Object.keys(gateDraftTextureKeys)).toEqual([
            "background", "ascendedOverlay", "runeFlash",
        ]);
        expect(Object.keys(gateUpgradeTextureKeys)).toEqual(gateUpgradeIds);
        expect(Object.keys(gateDraftArtPaths.upgradeIcons)).toEqual(gateUpgradeIds);
        expect(gameArtAssets.filter((asset) => asset.path.startsWith("assets/ui/gate-draft/"))).toHaveLength(2);
        expect(gameArtAssets.filter((asset) => asset.path.startsWith("assets/ui/gate-upgrades/"))).toHaveLength(9);
        expect(gameArtAssets).toContainEqual({
            key: gateDraftTextureKeys.runeFlash,
            path: "assets/fx/ui/gate_rune_flash.png",
        });
        expect(gateFortificationArtAssets).toHaveLength(29);
        expect(gameArtAssets).toContainEqual(expect.objectContaining({ path: startScreenArtPaths.background }));
        expect(gameArtAssets.some((asset) => asset.path.endsWith("/gate_upgrade_card_frame.png"))).toBe(false);
        expect(gameArtAssets).toContainEqual({
            key: gateAscensionTextureKeys.overlay,
            path: "assets/fx/ui/hell_reigns_supreme_overlay.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateDraftTextureKeys.background,
            path: gateDraftArtPaths.background,
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.hellfireMoat,
            path: "assets/fx/gate/hellfire_moat_flames_v1.png",
            frameConfig: { frameWidth: 64, frameHeight: 64 },
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.infernalFireball,
            path: "assets/fx/gate/infernal_fireball.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.infernalFireballImpact,
            path: "assets/fx/gate/infernal_fireball_impact.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.chainSegment,
            path: "assets/fx/gate/chain_segment.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.chainHook,
            path: "assets/fx/gate/chain_hook.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.soulWisp,
            path: "assets/fx/gate/soul_wisp.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.soulWardArc,
            path: "assets/fx/gate/soul_ward_arc.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.retaliationBurst,
            path: "assets/fx/gate/retaliation_burst.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.infernalPulseRing,
            path: "assets/fx/gate/infernal_pulse_ring.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.hellwatcher,
            path: "assets/gate/hellwatcher_topdown.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.hellwatcherBolt,
            path: "assets/fx/gate/hellwatcher_bolt.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.mawTelegraph,
            path: "assets/fx/gate/maw_telegraph.png",
        });
        expect(gameArtAssets).toContainEqual({
            key: gateRuntimeTextureKeys.mawOpen,
            path: "assets/fx/gate/maw_open.png",
        });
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
        ["Penitent", 192, 256, 56, 12],
        ["Soul", 128, 128, 30, 10],
    ])("utrzymuje logiczny promień %s niezależnie od rozmiaru bitmapy", (_name, width, height, displayWidth, radius) => {
        const body = getScaledCircleBody(width, height, displayWidth, radius);
        expect(body.radius * (displayWidth / width)).toBeCloseTo(radius);
        expect((body.offsetX + body.radius) * (displayWidth / width)).toBeCloseTo(displayWidth / 2);
    });

    it.each([
        ["zwykły atak", 56, 1.14, 12],
        ["szarża Paladyna", 56, 1.18, 19],
    ])("utrzymuje stały hitbox podczas animacji: %s", (_name, baseDisplayWidth, multiplier, collisionRadius) => {
        const sourceWidth = 192;
        const displayWidth = baseDisplayWidth * multiplier;
        const body = getScaledCircleBody(sourceWidth, 256, displayWidth, collisionRadius);

        expect(body.radius * (displayWidth / sourceWidth)).toBeCloseTo(collisionRadius);
    });

    it("wskazuje public/assets bez duplikatów kluczy ani ścieżek", () => {
        expect(gameArtAssets).toHaveLength(119);
        expect(new Set(gameArtAssets.map((asset) => asset.key)).size).toBe(gameArtAssets.length);
        expect(new Set(gameArtAssets.map((asset) => asset.path)).size).toBe(gameArtAssets.length);
        expect(gameArtAssets.every((asset) => asset.path.startsWith("assets/")
            && (asset.path.endsWith(".png") || asset.path.endsWith(".webp")))).toBe(true);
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
