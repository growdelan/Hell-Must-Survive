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

const m121SpriteSheetPaths = [
    "assets/fx/corruption/fire-sheet-v2.png",
    "assets/fx/corruption/rift-sheet-v2.png",
    "assets/fx/corruption/spikes-sheet-v2.png",
    "assets/fx/enemies/gabriel-attacks-sheet-v2.png",
    "assets/fx/gate/explosions-sheet-v2.png",
    "assets/fx/gate/maw-bite-sheet-v2.png",
] as const;

function paethPredictor(left: number, above: number, upperLeft: number): number {
    const estimate = left + above - upperLeft;
    const leftDistance = Math.abs(estimate - left);
    const aboveDistance = Math.abs(estimate - above);
    const upperLeftDistance = Math.abs(estimate - upperLeft);
    return leftDistance <= aboveDistance && leftDistance <= upperLeftDistance ? left
        : aboveDistance <= upperLeftDistance ? above : upperLeft;
}

async function readPngAlpha(
    path: string,
): Promise<Readonly<{ width: number; height: number; alpha: Uint8Array }>> {
    const encoded = readFileSync(new URL(`../../public/${path}`, import.meta.url), "base64");
    const png = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
    expect(Array.from(png.subarray(0, 8)), path).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    let width = 0;
    let height = 0;
    const compressed: Uint8Array[] = [];
    for (let offset = 8; offset < png.length;) {
        const view = new DataView(png.buffer, png.byteOffset + offset);
        const length = view.getUint32(0);
        const type = new TextDecoder().decode(png.subarray(offset + 4, offset + 8));
        const data = png.subarray(offset + 8, offset + 8 + length);
        if (type === "IHDR") {
            const header = new DataView(data.buffer, data.byteOffset, data.byteLength);
            width = header.getUint32(0);
            height = header.getUint32(4);
            expect([...data.subarray(8, 13)], `${path}: format PNG`).toEqual([8, 6, 0, 0, 0]);
        } else if (type === "IDAT") {
            compressed.push(data);
        }
        offset += length + 12;
    }
    const compressedLength = compressed.reduce((total, chunk) => total + chunk.length, 0);
    const compressedBytes = new Uint8Array(compressedLength);
    let compressedOffset = 0;
    for (const chunk of compressed) {
        compressedBytes.set(chunk, compressedOffset);
        compressedOffset += chunk.length;
    }
    const decompressed = new Blob([compressedBytes.buffer]).stream()
        .pipeThrough(new DecompressionStream("deflate"));
    const scanlines = new Uint8Array(await new Response(decompressed).arrayBuffer());
    const stride = width * 4;
    const rgba = new Uint8Array(stride * height);
    let sourceOffset = 0;
    for (let y = 0; y < height; y += 1) {
        const filter = scanlines[sourceOffset++]!;
        expect(filter, `${path}: filtr wiersza ${y}`).toBeLessThanOrEqual(4);
        for (let x = 0; x < stride; x += 1) {
            const raw = scanlines[sourceOffset++]!;
            const left = x >= 4 ? rgba[y * stride + x - 4]! : 0;
            const above = y > 0 ? rgba[(y - 1) * stride + x]! : 0;
            const upperLeft = y > 0 && x >= 4 ? rgba[(y - 1) * stride + x - 4]! : 0;
            // PNG zapisuje każdy wiersz przez jeden z pięciu filtrów różnicowych.
            const reconstructed = filter === 0 ? raw
                : filter === 1 ? raw + left
                    : filter === 2 ? raw + above
                        : filter === 3 ? raw + Math.floor((left + above) / 2)
                            : raw + paethPredictor(left, above, upperLeft);
            rgba[y * stride + x] = reconstructed & 0xff;
        }
    }
    const alpha = new Uint8Array(width * height);
    for (let pixel = 0; pixel < alpha.length; pixel += 1) alpha[pixel] = rgba[pixel * 4 + 3]!;
    return { width, height, alpha };
}

describe("lekka bramka techniczna Milestone 59", () => {
    it("kataloguje i fizycznie dostarcza używane assety Wrót wraz z M121", () => {
        expect(gateFortificationArtAssets).toHaveLength(29);
        expect(new Set(gateFortificationArtAssets.map(({ key }) => key)).size).toBe(gateFortificationArtAssets.length);
        expect(new Set(gateFortificationArtAssets.map(({ path }) => path)).size).toBe(gateFortificationArtAssets.length);

        for (const asset of gateFortificationArtAssets) {
            expect(readFileSync(new URL(`../../public/${asset.path}`, import.meta.url), "utf8").length, asset.path)
                .toBeGreaterThan(0);
        }
    });

    it("utrzymuje 16 niepustych klatek M121 bez pikseli przecinających granice atlasu", async () => {
        for (const path of m121SpriteSheetPaths) {
            const { width, height, alpha } = await readPngAlpha(path);
            expect([width, height], path).toEqual([1_254, 1_254]);
            for (const cut of [313, 626, 939]) {
                expect(Array.from({ length: height }, (_unused, y) => alpha[y * width + cut])
                    .some((value) => value! > 10), `${path}: pionowa granica ${cut}`).toBe(false);
                expect(Array.from({ length: width }, (_unused, x) => alpha[cut * width + x])
                    .some((value) => value! > 10), `${path}: pozioma granica ${cut}`).toBe(false);
            }
            for (let row = 0; row < 4; row += 1) {
                for (let column = 0; column < 4; column += 1) {
                    let nonEmpty = false;
                    for (let y = row * 313; y < (row + 1) * 313 && !nonEmpty; y += 1) {
                        for (let x = column * 313; x < (column + 1) * 313; x += 1) {
                            if (alpha[y * width + x]! > 10) {
                                nonEmpty = true;
                                break;
                            }
                        }
                    }
                    expect(nonEmpty, `${path}: pusta klatka ${row * 4 + column}`).toBe(true);
                }
            }
        }
    });

    it("każdej karcie i każdemu Rank I przypisuje widoczną prezentację rasterową", () => {
        const catalogKeys = new Set(gateFortificationArtAssets.map(({ key }) => key));
        const runSceneSource = readFileSync(new URL("../scenes/RunScene.ts", import.meta.url), "utf8")
            + readFileSync(new URL("../presentation/HellfireMoatPresentation.ts", import.meta.url), "utf8")
            + readFileSync(new URL("../presentation/ChainsPresentation.ts", import.meta.url), "utf8");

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
