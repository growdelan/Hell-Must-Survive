import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
    gateFortificationArtAssets,
    gateRuntimeTextureKeys,
    gateUpgradeTextureKeys,
} from "../presentation/GameArt";
import {
    gateUpgradeIds,
    getGateUpgradeDefinition,
} from "../progression/GateUpgrades";
import { performanceMeasurementContracts, performanceProfiles } from "./PerformanceProfile";

describe("lekka bramka techniczna Milestone 59", () => {
    it("kataloguje i fizycznie dostarcza 27 używanych assetów PRD 004 po M116", () => {
        expect(gateFortificationArtAssets).toHaveLength(27);
        expect(new Set(gateFortificationArtAssets.map(({ key }) => key)).size).toBe(27);
        expect(new Set(gateFortificationArtAssets.map(({ path }) => path)).size).toBe(27);

        for (const asset of gateFortificationArtAssets) {
            expect(readFileSync(new URL(`../../public/${asset.path}`, import.meta.url), "utf8").length, asset.path)
                .toBeGreaterThan(0);
        }
    });

    it("każdej karcie i każdemu Rank I przypisuje widoczną prezentację rasterową", () => {
        const catalogKeys = new Set(gateFortificationArtAssets.map(({ key }) => key));
        const runSceneSource = readFileSync(new URL("../scenes/RunScene.ts", import.meta.url), "utf8")
            + readFileSync(new URL("../presentation/HellfireMoatPresentation.ts", import.meta.url), "utf8");

        for (const upgradeId of gateUpgradeIds) {
            const definition = getGateUpgradeDefinition(upgradeId);
            expect(definition.ranks[0]?.rank, upgradeId).toBe(1);
            expect(Object.keys(definition.ranks[0]?.parameters ?? {}), upgradeId).not.toHaveLength(0);
            expect(catalogKeys.has(gateUpgradeTextureKeys[upgradeId]), `${upgradeId}: ikona`).toBe(true);
        }
        for (const [name, key] of Object.entries(gateRuntimeTextureKeys)) {
            expect(catalogKeys.has(key), `${name}: preload VFX`).toBe(true);
            expect(runSceneSource, `${name}: użycie VFX w RunScene`).toContain(`gateRuntimeTextureKeys.${name}`);
        }
    });

    it("utrzymuje osobny pomiar końcówki Gate dla profili 60 i 30 FPS", () => {
        expect(performanceProfiles.desktop.targetFps).toBe(60);
        expect(performanceProfiles.mobile.targetFps).toBe(30);
        expect(performanceMeasurementContracts.gate).toMatchObject({
            mode: "gate",
            reportTag: "M59_PERF",
            startAtMs: 830_000,
            completion: 30_000,
            requiresRepresentativeCorruption: true,
            requiresRepresentativeGate: true,
        });
    });
});
