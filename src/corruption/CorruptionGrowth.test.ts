import { describe, expect, it } from "vitest";

import { CorruptionGrid } from "./CorruptionGrid";
import { CorruptionGrowth } from "./CorruptionGrowth";
import { CorruptionProgression, corruptionSpecializations } from "./CorruptionProgression";
import { getCrimsonStainRadiusMultiplier } from "./CorruptionSpecializations";

function setup(seed = 17) {
    const grid = new CorruptionGrid({ worldWidth: 800, worldHeight: 800, cellSize: 40 });
    const initialCells = grid.addCircle({ x: 400, y: 400 }, 30);
    return { grid, initialCells, growth: new CorruptionGrowth(grid, seed) };
}

describe("skończony rozrost świeżych plam Corruption", () => {
    it("uruchamia źródło dopiero od Living Hell i wyczerpuje budżet", () => {
        const before = setup();
        expect(before.growth.enqueue({
            origin: { x: 400, y: 400 }, initialCells: before.initialCells, stage: "blood-soil", provenance: "standard",
        })).toBe(false);

        const { grid, initialCells, growth } = setup();
        const initialSize = grid.size;
        expect(growth.enqueue({
            origin: { x: 400, y: 400 }, initialCells, stage: "living-hell", provenance: "standard",
        })).toBe(true);
        growth.advance(10_000);
        expect(grid.size - initialSize).toBe(14);
        expect(grid.coverage).toBeLessThan(0.7);
        expect(growth.activeSourceCount).toBe(0);
        growth.advance(60_000);
        expect(grid.size - initialSize).toBe(14);
    });

    it("ten sam seed daje identyczny ślad, a Exorcism blokuje legalne komórki", () => {
        const first = setup(91);
        const second = setup(91);
        for (const state of [first, second]) {
            state.growth.enqueue({
                origin: { x: 400, y: 400 }, initialCells: state.initialCells,
                stage: "living-hell", provenance: "standard",
            });
            state.growth.advance(1_600, (point) => point.x > 420);
        }
        expect(first.grid.getCells()).toEqual(second.grid.getCells());
        expect(first.grid.getCells().every((cell) => cell.x + cell.width / 2 <= 420)).toBe(true);
    });

    it("nie skanuje siatki pomiędzy niskoczęstotliwościowymi krokami rozrostu", () => {
        const { initialCells, growth } = setup();
        growth.enqueue({
            origin: { x: 400, y: 400 }, initialCells, stage: "living-hell", provenance: "standard",
        });
        for (let frame = 0; frame < 19; frame += 1) {
            growth.advance(16);
        }

        expect(growth.getMetrics()).toEqual({
            advanceCalls: 19,
            intervalSteps: 0,
            frontierCandidatesInspected: 0,
            cellsAdded: 0,
        });
        growth.advance(16);
        expect(growth.getMetrics()).toMatchObject({ advanceCalls: 20, intervalSteps: 1, cellsAdded: 1 });
    });

    it.each(["corruption-fire", "corruption-rift", "corruption-spikes", "corruption-imp"] as const)(
        "pochodzenie %s pozostawia zwykłą plamę bez aktywnego źródła",
        (provenance) => {
            const { grid, initialCells, growth } = setup();
            const initialSize = grid.size;
            expect(growth.enqueue({
                origin: { x: 400, y: 400 }, initialCells, stage: "living-hell", provenance,
            })).toBe(false);
            growth.advance(20_000);
            expect(grid.size).toBe(initialSize);
        },
    );

    it("seedowany ślad rozproszonych śmierci osiąga Living Hell do 4:00 bez biernego wzrostu dalej", () => {
        const grid = new CorruptionGrid({ worldWidth: 2_400, worldHeight: 1_600, cellSize: 40 });
        const growth = new CorruptionGrowth(grid, 2_025);
        const progression = new CorruptionProgression();
        const points = Array.from({ length: 48 }, (_, index) => ({
            x: 100 + index % 8 * 310,
            y: 100 + Math.floor(index / 8) * 280,
        }));
        for (const point of points) {
            const initialCells = grid.addCircle(point, 58);
            progression.updateCoverage(grid.coverage);
            growth.enqueue({
                origin: point,
                initialCells,
                stage: progression.getSnapshot().stage,
                provenance: "standard",
            });
            growth.advance(4_000);
            progression.updateCoverage(grid.coverage);
        }
        growth.advance(48_000);
        progression.updateCoverage(grid.coverage);
        const coverageAtFourMinutes = grid.coverage;
        growth.advance(600_000);

        expect(coverageAtFourMinutes).toBeGreaterThanOrEqual(0.2);
        expect(coverageAtFourMinutes).toBeLessThan(0.3);
        expect(progression.getSnapshot().stage).toBe("living-hell");
        expect(grid.coverage).toBe(coverageAtFourMinutes);
        expect(growth.activeSourceCount).toBe(0);
    });

    it.each(corruptionSpecializations)(
        "legalny profil końcowy dla %s prowadzi aktywny ślad do co najmniej 90% około 15:00",
        (specialization) => {
            const grid = new CorruptionGrid({ worldWidth: 2_400, worldHeight: 1_600, cellSize: 40 });
            const growth = new CorruptionGrowth(grid, 27_027);
            const progression = new CorruptionProgression();
            const checkpoints = new Map<number, number>();

            for (let death = 1; death <= 180; death += 1) {
                const column = death * 17 % 58 + 1;
                const row = death * 13 % 38 + 1;
                const point = { x: column * 40 + 20, y: row * 40 + 20 };
                const before = progression.getSnapshot();
                const radiusMultiplier = getCrimsonStainRadiusMultiplier(
                    before.specialization,
                    before.stage,
                    true,
                );
                const initialCells = grid.addCircle(point, 58 * radiusMultiplier);
                progression.updateCoverage(grid.coverage);
                if (progression.getSnapshot().pendingChoice) {
                    progression.chooseSpecialization(specialization);
                }
                growth.enqueue({
                    origin: point,
                    initialCells,
                    stage: progression.getSnapshot().stage,
                    provenance: "standard",
                });
                growth.advance(5_000);
                progression.updateCoverage(grid.coverage);
                if ([12, 48, 96, 150, 180].includes(death)) {
                    checkpoints.set(death, grid.coverage);
                }
            }

            expect(checkpoints.get(96)).toBeGreaterThanOrEqual(0.4);
            expect(checkpoints.get(150)).toBeGreaterThanOrEqual(0.7);
            expect(checkpoints.get(180)).toBeGreaterThanOrEqual(0.9);
            expect(checkpoints.get(180)).toBeLessThan(1);
            expect(progression.getSnapshot()).toMatchObject({ stage: "hell-claims-all" });
        },
    );
});
