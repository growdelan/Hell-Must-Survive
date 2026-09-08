import { describe, expect, it } from "vitest";
import { getTerrainAnimationFrame } from "./TerrainEventAnimation";

describe("klatki wydarzeń terenowych", () => {
    it("odtwarza wszystkie klatki i zapętla marsz na aktywnym zegarze", () => {
        expect([0, 170, 340, 510, 680].map(time => getTerrainAnimationFrame("reliquary", 6000 + time, 6000, true, false)))
            .toEqual([0, 1, 2, 3, 0]);
        expect(getTerrainAnimationFrame("reliquary", 6340, 6000, true, false)).toBe(2);
    });
    it("zapowiedź zostaje w pozycji spoczynkowej, reduced motion zwalnia realne klatki", () => {
        expect(getTerrainAnimationFrame("altar", 6800, 6000, false, false)).toBe(0);
        expect(getTerrainAnimationFrame("altar", 6500, 6000, true, true)).toBe(1);
        expect(getTerrainAnimationFrame("altar", 6500, 6000, true, false)).toBe(2);
    });
});
