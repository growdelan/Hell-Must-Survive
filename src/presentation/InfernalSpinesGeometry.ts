interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

export function getInfernalSpineGeometry(source: WorldPoint, target: WorldPoint, rank: number): {
    readonly width: number;
    readonly height: number;
    readonly rotation: number;
} {
    const distance = Math.hypot(target.x - source.x, target.y - source.y);
    return {
        // W arkuszu korzeń leży w X=40, a czubek pełnego wysunięcia w X=472.
        width: distance * 512 / (472 - 40),
        height: Math.min(88 + rank * 8, Math.max(24, distance * 0.8)),
        rotation: Math.atan2(target.y - source.y, target.x - source.x),
    };
}
