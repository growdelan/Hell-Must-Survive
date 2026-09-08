import { describe, expect, it } from "vitest";
import { separateTerrainObstacle } from "./TerrainCollision";

describe("separacja obiektów wydarzeń", () => {
    const obstacle = { x: 100, y: 100, width: 150, height: 76 };
    it("wypycha nieruchomego gracza po nasunięciu transportu", () => {
        const player = { x: 140, y: 170, width: 40, height: 40 };
        const shift = separateTerrainObstacle(player, obstacle);
        expect(shift).toEqual({ x: 0, y: 6 });
        expect(separateTerrainObstacle({ ...player, y: player.y + shift.y }, obstacle)).toEqual({ x: 0, y: 0 });
    });
    it("usuwa głębokie nakładanie po spawnie oraz pozwala ominąć podstawę", () => {
        const player = { x: 150, y: 120, width: 40, height: 40 };
        const shift = separateTerrainObstacle(player, obstacle);
        expect(shift).toEqual({ x: 0, y: 56 });
        expect(separateTerrainObstacle({ ...player, y: player.y + shift.y }, obstacle)).toEqual({ x: 0, y: 0 });
        expect(separateTerrainObstacle({ ...player, x: 260 }, obstacle)).toEqual({ x: 0, y: 0 });
    });
});
