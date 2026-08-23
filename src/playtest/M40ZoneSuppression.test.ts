import { describe, expect, it } from "vitest";

import { CategorizedTimedEffectPool, isPointInAbilityRadius } from "../combat/EnemyAbilities";
import { CorruptionGrid } from "../corruption/CorruptionGrid";
import { CorruptionGrowth } from "../corruption/CorruptionGrowth";
import { BroodDefeatResolver, BroodSystem, exorcismBroodActivityMultiplier } from "../progression/Hellspawn";

describe("M40 — miękkie Exorcism", () => {
    it("wspólnie tłumi wzrost i narodziny, ale nie zatrzymuje istniejącego Hellspawna", () => {
        const zones = new CategorizedTimedEffectPool<{
            readonly kind: "exorcism";
            readonly startsAtMs: number;
            readonly endsAtMs: number;
            readonly x: number;
            readonly y: number;
            readonly radius: number;
        }>(2);
        zones.acquire({
            kind: "exorcism",
            startsAtMs: 0,
            endsAtMs: 3_200,
            x: 400,
            y: 400,
            radius: 190,
        }, 0, 2);
        const isSuppressed = (point: { readonly x: number; readonly y: number }) =>
            zones.active(1_000).some((zone) => isPointInAbilityRadius(zone, point, zone.radius));

        const grid = new CorruptionGrid({ worldWidth: 800, worldHeight: 800, cellSize: 40 });
        const initialCells = grid.addCircle({ x: 400, y: 400 }, 30);
        const growth = new CorruptionGrowth(grid, 91);
        growth.enqueue({
            origin: { x: 400, y: 400 },
            initialCells,
            stage: "living-hell",
            provenance: "standard",
        });
        const initialGridSize = grid.size;
        expect(growth.advance(1_600, isSuppressed)).toEqual([]);
        expect(grid.size).toBe(initialGridSize);

        const brood = new BroodSystem({ maxActive: 8 }, 13);
        const hellspawn = brood.spawn("hellspawn", { x: 400, y: 400 })!;
        brood.advance(
            1_000,
            { x: 400, y: 400 },
            [{ id: 1, x: 700, y: 400, hp: 100 }],
            () => false,
            isSuppressed,
        );
        const activeHellspawn = brood.getActive().find((entity) => entity.id === hellspawn.id)!;
        expect(activeHellspawn.x).toBeCloseTo(400 + 145 * exorcismBroodActivityMultiplier);
        expect(activeHellspawn.remainingMs).toBe(10_000);

        const resolution = new BroodDefeatResolver().resolve({
            enemyId: 7,
            x: 400,
            y: 400,
            soulsValue: 20,
            infected: true,
            provenance: "standard",
            distanceFromLeviathan: 0,
        }, brood, isSuppressed);
        expect(resolution).toEqual({ soulsValue: 20, spawned: [] });
    });
});
