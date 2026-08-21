import { describe, expect, it } from "vitest";

import {
    CorruptionGrid,
    corruptionAttackSpeedMultiplier,
    getEnemyCorruptionRadius,
    getLeviathanAttackCooldownMs,
} from "./CorruptionGrid";

function createGrid(): CorruptionGrid {
    return new CorruptionGrid({ worldWidth: 240, worldHeight: 160, cellSize: 40 });
}

describe("CorruptionGrid", () => {
    it("usuwa logiczne komórki w promieniu i zachowuje pozostałe do ponownego renderu", () => {
        const grid = new CorruptionGrid({ worldWidth: 400, worldHeight: 400, cellSize: 40 });
        grid.addCircle({ x: 100, y: 100 }, 90);
        grid.addCircle({ x: 340, y: 340 }, 45);
        const before = grid.size;

        const removed = grid.removeCircle({ x: 100, y: 100 }, 100);

        expect(removed.length).toBeGreaterThan(0);
        expect(grid.size).toBeLessThan(before);
        expect(grid.isCorrupted({ x: 100, y: 100 })).toBe(false);
        expect(grid.isCorrupted({ x: 340, y: 340 })).toBe(true);
        expect(grid.getCells()).toHaveLength(grid.size);
    });
    it("zapisuje rzadkie komórki, zachowuje je i odpowiada na zapytanie pozycji", () => {
        const grid = createGrid();
        const firstCells = grid.addCircle({ x: 100, y: 80 }, 25);

        expect(firstCells.length).toBeGreaterThan(0);
        expect(grid.isCorrupted({ x: 100, y: 80 })).toBe(true);
        expect(grid.isCorrupted({ x: 220, y: 140 })).toBe(false);

        grid.addCircle({ x: 220, y: 140 }, 12);

        expect(grid.isCorrupted({ x: 100, y: 80 })).toBe(true);
        expect(grid.isCorrupted({ x: 220, y: 140 })).toBe(true);
    });

    it("nakładanie nie duplikuje komórek ani pracy renderera", () => {
        const grid = createGrid();
        const first = grid.addCircle({ x: 100, y: 80 }, 50);
        const countAfterFirst = grid.size;
        const repeated = grid.addCircle({ x: 100, y: 80 }, 50);

        expect(first).toHaveLength(countAfterFirst);
        expect(repeated).toEqual([]);
        expect(grid.size).toBe(countAfterFirst);
    });

    it("przycina obszar do granic świata", () => {
        const grid = createGrid();
        const edgeCells = grid.addCircle({ x: -10, y: -10 }, 70);

        expect(edgeCells.length).toBeGreaterThan(0);
        expect(edgeCells.every((cell) => cell.x >= 0 && cell.y >= 0)).toBe(true);
        expect(grid.isCorrupted({ x: -1, y: 0 })).toBe(false);
        expect(grid.isCorrupted({ x: 240, y: 80 })).toBe(false);
    });

    it("większy cel tworzy większy trwały obszar", () => {
        const small = createGrid();
        const large = createGrid();

        small.addCircle({ x: 120, y: 80 }, getEnemyCorruptionRadius("penitent"));
        large.addCircle({ x: 120, y: 80 }, getEnemyCorruptionRadius("crusader"));

        expect(large.size).toBeGreaterThan(small.size);
    });

    it("narastające, częściowo nakładające się plamy zwiększają pokrycie bez utraty starych komórek", () => {
        const grid = createGrid();
        const coverage: number[] = [];

        for (const x of [40, 80, 120, 160, 200]) {
            grid.addCircle({ x, y: 80 }, 35);
            coverage.push(grid.size);
        }

        expect(coverage.every((count, index) => index === 0 || count > coverage[index - 1]!)).toBe(true);
        expect(grid.isCorrupted({ x: 40, y: 80 })).toBe(true);
        expect(grid.isCorrupted({ x: 200, y: 80 })).toBe(true);
    });

    it("wskazuje najbliższe źródło wizualne Abyss tylko w zadanym sąsiedztwie", () => {
        const grid = createGrid();
        grid.addCircle({ x: 60, y: 60 }, 15);

        expect(grid.findNearestCorruptedPoint({ x: 80, y: 60 }, 50)).toEqual({ x: 60, y: 60 });
        expect(grid.findNearestCorruptedPoint({ x: 220, y: 140 }, 40)).toBeUndefined();
    });
});

describe("bazowy bonus Corruption", () => {
    it("daje dokładnie jeden mnożnik +20% niezależnie od liczby nakładających się plam", () => {
        const grid = createGrid();
        grid.addCircle({ x: 100, y: 80 }, 50);
        grid.addCircle({ x: 110, y: 80 }, 50);

        const overlapState = grid.isCorrupted({ x: 100, y: 80 });
        const cooldown = getLeviathanAttackCooldownMs(600, overlapState);

        expect(corruptionAttackSpeedMultiplier).toBe(1.2);
        expect(cooldown).toBe(500);
        expect(getLeviathanAttackCooldownMs(600, overlapState)).toBe(500);
    });
});
