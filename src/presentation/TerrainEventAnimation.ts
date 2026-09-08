import type { TerrainEventKind } from "../events/TerrainEvents";

export const terrainAnimationFrames = 4;
export const terrainAnimationTextures: Readonly<Record<TerrainEventKind, string>> = {
    sinner: "terrain-prisoner-animation-v3",
    reliquary: "terrain-reliquary-animation-v3",
    altar: "terrain-altar-animation-v3",
};

/** The run clock freezes on every pause reason; render frequency never advances the clip. */
export function getTerrainAnimationFrame(kind: TerrainEventKind, activeTimeMs: number, startedAtMs: number,
    playing: boolean, reducedMotion: boolean): number {
    if (!playing || !Number.isFinite(activeTimeMs) || !Number.isFinite(startedAtMs)) return 0;
    const fps = reducedMotion ? 2 : kind === "reliquary" ? 6 : 4;
    return Math.floor(Math.max(0, activeTimeMs - startedAtMs) * fps / 1000) % terrainAnimationFrames;
}
