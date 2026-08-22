import type { WorldPoint } from "../combat/Combat";

export type CanonicalBuildId =
    | "pure-gluttony"
    | "pure-abyss"
    | "pure-hellspawn"
    | "hybrid-feeding-tentacles"
    | "hybrid-brood-feast"
    | "hybrid-tentacled-brood";

export interface GateGeometry extends WorldPoint {
    readonly width: number;
    readonly height: number;
}

export const canonicalBuildCoverageRanges: Readonly<Record<CanonicalBuildId, number>> = Object.freeze({
    "pure-gluttony": 260,
    "pure-abyss": 420,
    "pure-hellspawn": 210,
    "hybrid-feeding-tentacles": 210,
    "hybrid-brood-feast": 210,
    "hybrid-tentacled-brood": 210,
});

export function getMainGateApproaches(gate: GateGeometry, approachDepth = 300): readonly WorldPoint[] {
    const depth = Math.max(0, approachDepth);
    return [
        { x: gate.x, y: gate.y - gate.height / 2 - depth },
        { x: gate.x + gate.width / 2 + depth, y: gate.y },
        { x: gate.x, y: gate.y + gate.height / 2 + depth },
        { x: gate.x - gate.width / 2 - depth, y: gate.y },
    ];
}

export function getCoveredApproachCount(
    leviathan: WorldPoint,
    range: number,
    approaches: readonly WorldPoint[],
): number {
    const safeRange = Math.max(0, Number.isFinite(range) ? range : 0);
    return approaches.filter((approach) => Math.hypot(
        approach.x - leviathan.x,
        approach.y - leviathan.y,
    ) <= safeRange).length;
}
