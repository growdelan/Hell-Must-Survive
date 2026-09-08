export interface TerrainBounds { x: number; y: number; width: number; height: number }

/** Minimum translation for an embedded player, including a prop spawning under them. */
export function separateTerrainObstacle(player: TerrainBounds, obstacle: TerrainBounds): { x: number; y: number } {
    const left = obstacle.x - player.x - player.width;
    const right = obstacle.x + obstacle.width - player.x;
    const up = obstacle.y - player.y - player.height;
    const down = obstacle.y + obstacle.height - player.y;
    if (left >= 0 || right <= 0 || up >= 0 || down <= 0) return { x: 0, y: 0 };
    const x = Math.abs(left) < right ? left : right;
    const y = Math.abs(up) < down ? up : down;
    return Math.abs(x) < Math.abs(y) ? { x, y: 0 } : { x: 0, y };
}
