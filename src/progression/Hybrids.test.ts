import { describe, expect, it } from "vitest";

import { BroodDefeatResolver, BroodSystem } from "./Hellspawn";
import { FeedingTentaclesRuntime, resolveHybridTentacleHit } from "./Hybrids";

describe("efekty hybryd", () => {
    it("Feeding Tentacles przekazuje regular do Devour, lecz elicie zostawia tylko obrażenia i osłabiony pull", () => {
        const regular = resolveHybridTentacleHit({
            targetId: 1,
            targetClass: "regular",
            damage: 40,
            strikeCount: 1,
            pull: { x: -34, y: 0 },
        }, 120, true, false);
        const elite = resolveHybridTentacleHit({
            targetId: 2,
            targetClass: "elite",
            damage: 40,
            strikeCount: 1,
            pull: { x: -10.2, y: 0 },
        }, 300, true, false);

        expect(regular).toMatchObject({ damage: 120, devoured: true, pull: { x: 0, y: 0 } });
        expect(elite).toMatchObject({ damage: 40, devoured: false, pull: { x: -10.2, y: 0 } });
    });

    it("Feeding Tentacles egzekwuje najwyżej jeden regularny cel na volley i respektuje wspólny cooldown", () => {
        const runtime = new FeedingTentaclesRuntime();
        const hit = (targetId: number) => ({
            targetId,
            targetClass: "regular" as const,
            damage: 40,
            strikeCount: 1,
            pull: { x: -34, y: 0 },
        });

        expect(runtime.resolveHit(hit(1), 120, true, true)).toMatchObject({ devoured: true, infected: true });
        expect(runtime.resolveHit(hit(2), 120, true, true)).toMatchObject({
            damage: 40,
            devoured: false,
            infected: true,
            pull: { x: -34, y: 0 },
        });
        runtime.advance(1249);
        expect(runtime.resolveHit(hit(3), 120, true, false).devoured).toBe(false);
        runtime.advance(1);
        expect(runtime.resolveHit(hit(4), 120, true, false).devoured).toBe(true);
    });

    it("Brood Feast może przetrawić pożarty cel w Hellspawna i respektuje wspólny limit", () => {
        const system = new BroodSystem({ maxActive: 4 }, 1);
        const larva = system.spawnFromDevour({ x: 10, y: 20 });

        expect(larva).toMatchObject({ kind: "larva", lifecycle: "maturing" });
        system.advance(1100, { x: 0, y: 0 }, []);
        expect(system.getActive()).toEqual([expect.objectContaining({ kind: "hellspawn" })]);

        system.spawn("hellspawn", { x: 0, y: 0 });
        system.spawn("hellspawn", { x: 0, y: 0 });
        system.spawn("hellspawn", { x: 0, y: 0 });
        expect(system.spawnFromDevour({ x: 0, y: 0 })).toBeUndefined();
        expect(system.getActive()).toHaveLength(4);

        const aboveTargetChance = new BroodSystem({ maxActive: 4 }, 7168);
        expect(aboveTargetChance.spawnFromDevour({ x: 0, y: 0 })).toBeUndefined();
    });

    it("Tentacled Brood zakaża trafienie, a idempotentna śmierć rodzi najwyżej jednego Hellspawna i jedne Souls", () => {
        const hit = resolveHybridTentacleHit({
            targetId: 9,
            targetClass: "elite",
            damage: 40,
            strikeCount: 1,
            pull: { x: -10, y: 0 },
        }, 40, false, true);
        const system = new BroodSystem({ maxActive: 1 }, 7);
        const resolver = new BroodDefeatResolver();
        const defeat = {
            enemyId: 9,
            x: 50,
            y: 20,
            soulsValue: 30,
            infected: hit.infected,
            provenance: "broodExplosion" as const,
            distanceFromLeviathan: 100,
        };

        expect(hit.infected).toBe(true);
        expect(resolver.resolve(defeat, system)).toMatchObject({ soulsValue: 30, spawned: [{ kind: "hellspawn" }] });
        expect(resolver.resolve(defeat, system)).toBeUndefined();
        expect(system.getActive()).toHaveLength(1);
    });
});
