import { describe, expect, it } from "vitest";

import {
    BroodSystem,
    BroodDefeatResolver,
    exorcismBroodActivityMultiplier,
    getBroodmotherIntervalMs,
    getBroodWithinChance,
    getInfernalSpinesProfile,
    getInfernalSpinesVfxExtension,
    resolveBroodExplosion,
    resolveInfernalSpines,
    type HellspawnRanks,
} from "./Hellspawn";

const fullRanks: HellspawnRanks = {
    broodWithin: 3,
    parasiticBirth: 3,
    infernalSpines: 3,
    livingCarcass: 3,
    broodmother: 3,
};

describe("ścieżka Hellspawn", () => {
    it("Brood Bloom tworzy do trzech larw z provenance wariantu i respektuje pełną pulę", () => {
        const system = new BroodSystem({ maxActive: 2, poolCapacity: 2 });
        const spawned = system.spawnFromAwakens({ x: 10, y: 20 });

        expect(spawned).toHaveLength(2);
        expect(spawned.every((entity) => entity.kind === "larva"
            && entity.spawnSource === "awakens-variant")).toBe(true);
        expect(system.spawnFromAwakens({ x: 10, y: 20 })).toEqual([]);
    });

    it("Brood Bloom respektuje suppressor i nie uruchamia rekurencyjnego spawnu", () => {
        const system = new BroodSystem({ maxActive: 8 });
        expect(system.spawnFromAwakens({ x: 0, y: 0 }, () => true)).toEqual([]);
        const spawned = system.spawnFromAwakens({ x: 0, y: 0 }, () => false);
        system.advance(1_100, { x: 0, y: 0 }, []);
        system.retire(spawned[0]!.id, "killed");

        expect(system.getActive()).toHaveLength(2);
        expect(system.getActive().every((entity) => entity.spawnSource === "awakens-variant")).toBe(true);
    });

    it("Molting Brood wybiera cztery najstarsze jednostki, pomija Impa i odświeża lifetime", () => {
        const system = new BroodSystem({ maxActive: 8, impLimit: 2 });
        system.setBuild({ ...fullRanks, broodmother: 0 }, false);
        const spawned = Array.from({ length: 6 }, (_, index) => system.spawn("hellspawn", { x: index, y: 0 })!);
        const imp = system.spawn("imp", { x: 10, y: 0 })!;
        system.advance(2_000, { x: 0, y: 0 }, []);

        const selected = system.applyMoltingBrood();

        expect(selected.map(({ id }) => id)).toEqual(spawned.slice(0, 4).map(({ id }) => id));
        expect(selected.every((entity) => entity.remainingMs === 11_000 && entity.activityMultiplier === 1.25)).toBe(true);
        expect(selected.map(({ id }) => id)).not.toContain(imp.id);
        expect(system.getActive().filter((entity) => entity.activityMultiplier === 1.25)).toHaveLength(4);
    });

    it("Molting Brood mnoży ruch i atak przez 1,25 bez kumulacji ani przedłużenia", () => {
        const normal = new BroodSystem({ maxActive: 4 });
        const boosted = new BroodSystem({ maxActive: 4 });
        normal.spawn("hellspawn", { x: 0, y: 0 });
        boosted.spawn("hellspawn", { x: 0, y: 0 });
        boosted.applyMoltingBrood();
        const farTarget = [{ id: 1, x: 1_000, y: 0, hp: 1_000 }];
        normal.advance(1_000, { x: 0, y: 0 }, farTarget);
        boosted.advance(1_000, { x: 0, y: 0 }, farTarget);
        expect(boosted.getActive()[0]!.x).toBeCloseTo(normal.getActive()[0]!.x * 1.25);

        boosted.applyMoltingBrood();
        boosted.advance(7_000, { x: 0, y: 0 }, []);
        expect(boosted.getActive()[0]!.activityMultiplier).toBe(1);
    });

    it("Molting Brood nie stosuje boosta do części dużej klatki po ósmej sekundzie", () => {
        const system = new BroodSystem({ maxActive: 4 });
        system.spawn("hellspawn", { x: 0, y: 0 });
        system.applyMoltingBrood();

        system.advance(9_000, { x: 0, y: 0 }, [{ id: 1, x: 10_000, y: 0, hp: 1_000 }]);

        expect(system.getActive()[0]!.x).toBeCloseTo(145 * (8 * 1.25 + 1));
        expect(system.getActive()[0]!.activityMultiplier).toBe(1);
    });

    it("Molting Brood przyspiesza cooldown ataku i czyści boost przy recyklingu", () => {
        const system = new BroodSystem({ maxActive: 4 });
        const entity = system.spawn("hellspawn", { x: 0, y: 0 })!;
        system.applyMoltingBrood();
        const target = [{ id: 1, x: 0, y: 0, hp: 1_000 }];
        expect(system.advance(1, { x: 0, y: 0 }, target).hits).toHaveLength(1);
        expect(system.advance(640, { x: 0, y: 0 }, target).hits).toHaveLength(1);
        system.retire(entity.id, "restart");
        const reused = system.spawn("hellspawn", { x: 0, y: 0 })!;
        expect(reused.id).toBe(entity.id);
        expect(reused.activityMultiplier).toBe(1);
    });

    it("Molting Brood jest bezpieczny bez aktywnego potomstwa", () => {
        expect(new BroodSystem({ maxActive: 4 }).applyMoltingBrood()).toEqual([]);
    });
    it("stosuje wartości P0 wyłącznie dla pierwszych rang źródeł i kolców", () => {
        expect([1, 2, 3].map(getBroodWithinChance)).toEqual([0.25, 0.38, 0.50]);
        expect(getBroodWithinChance(2)).toBe(0.38);
        expect(getBroodmotherIntervalMs(1)).toBe(6500);
        expect(getBroodmotherIntervalMs(2)).toBe(5000);
        expect(getInfernalSpinesProfile(1)).toMatchObject({ damage: 40, cooldownMs: 2200, range: 145, targetCount: 1 });
        expect(getInfernalSpinesProfile(2)).toMatchObject({ damage: 48, cooldownMs: 1650, range: 165, targetCount: 2 });
    });

    it("każda z pięciu kart ma trzy stopniowane rangi efektu", () => {
        const system = new BroodSystem({ maxActive: 30 }, 7);
        system.setBuild(fullRanks, false);

        expect(system.getActiveLimit()).toBe(16);
        expect(getInfernalSpinesProfile(3)).toMatchObject({ targetCount: 3, damage: 58, cooldownMs: 1350 });
        expect(getInfernalSpinesProfile(3)!.range).toBeGreaterThan(getInfernalSpinesProfile(1)!.range);
        const spawned = system.handleEnemyDeath({ x: 0, y: 0 }, 10, "standard");
        expect(spawned.filter((entity) => entity.kind === "parasite")).toHaveLength(3);
    });

    it("używa jawnego lifecycle i przekształca larwę w Hellspawna bez nowego slotu", () => {
        const system = new BroodSystem({ maxActive: 6 });
        const larva = system.spawn("larva", { x: 10, y: 20 })!;

        expect(larva).toMatchObject({ kind: "larva", lifecycle: "maturing" });
        const result = system.advance(1100, { x: 0, y: 0 }, []);

        expect(result.transformedIds).toEqual([larva.id]);
        expect(system.getActive()).toEqual([expect.objectContaining({ id: larva.id, kind: "hellspawn", lifecycle: "hunting" })]);
    });

    it("wspólny twardy limit pomija każdy nowy typ bez usuwania aktywnych jednostek", () => {
        const system = new BroodSystem({ maxActive: 3, poolCapacity: 8 });
        const first = system.spawn("larva", { x: 1, y: 1 })!;
        const second = system.spawn("parasite", { x: 2, y: 2 })!;
        const third = system.spawn("hellspawn", { x: 3, y: 3 })!;
        const before = system.getActive();

        expect(system.spawn("hellspawn", { x: 4, y: 4 })).toBeUndefined();
        expect(system.getActive()).toEqual(before);
        expect(system.getActive().map((entity) => entity.id)).toEqual([first.id, second.id, third.id]);
    });

    it("Imp żyje 8 sekund, używa parametrów M25 i respektuje podlimit oraz wspólny limit", () => {
        const system = new BroodSystem({ maxActive: 3, poolCapacity: 6, impLimit: 2 });
        const first = system.spawn("imp", { x: 0, y: 0 })!;
        const second = system.spawn("imp", { x: 0, y: 0 })!;
        expect(system.spawn("imp", { x: 0, y: 0 })).toBeUndefined();
        const hits = system.advance(1, { x: 0, y: 0 }, [{ id: 5, x: 0, y: 0, hp: 100 }]).hits;
        expect(hits).toContainEqual(expect.objectContaining({ sourceId: first.id, damage: 24, provenance: "corruptionImp" }));
        expect(hits).toContainEqual(expect.objectContaining({ sourceId: second.id, damage: 24, provenance: "corruptionImp" }));
        expect(system.spawn("hellspawn", { x: 100, y: 0 })).toBeDefined();
        expect(system.spawn("larva", { x: 100, y: 0 })).toBeUndefined();
        expect(system.advance(899, { x: 0, y: 0 }, [{ id: 5, x: 0, y: 0, hp: 100 }]).hits
            .filter((hit) => hit.provenance === "corruptionImp")).toEqual([]);
        expect(system.advance(1, { x: 0, y: 0 }, [{ id: 5, x: 0, y: 0, hp: 100 }]).hits
            .filter((hit) => hit.provenance === "corruptionImp")).toHaveLength(2);
        system.advance(7_099, { x: 0, y: 0 }, []);
        expect(system.getActive().filter((entity) => entity.kind === "imp")).toEqual([]);
    });

    it("Hell Claims All podwaja tylko obrażenia Impa bez zmiany cooldownu i limitu", () => {
        const system = new BroodSystem({ maxActive: 2, impLimit: 1 });
        system.spawn("imp", { x: 0, y: 0 });
        expect(system.spawn("imp", { x: 0, y: 0 })).toBeUndefined();
        const target = [{ id: 5, x: 0, y: 0, hp: 200 }];

        expect(system.advance(1, { x: 0, y: 0 }, target, () => false, () => false, 2).hits[0]?.damage).toBe(48);
        expect(system.advance(899, { x: 0, y: 0 }, target, () => false, () => false, 2).hits).toEqual([]);
        expect(system.advance(1, { x: 0, y: 0 }, target, () => false, () => false, 2).hits[0]?.damage).toBe(48);
    });

    it("Exorcism lokalnie tłumi podwojenie obrażeń Impa z Infernal Brood", () => {
        const system = new BroodSystem({ maxActive: 2, impLimit: 1 });
        system.spawn("imp", { x: 0, y: 0 });

        expect(system.advance(
            1,
            { x: 0, y: 0 },
            [{ id: 5, x: 0, y: 0, hp: 200 }],
            () => false,
            () => true,
            2,
        ).hits[0]?.damage).toBe(24);
    });

    it("recykling zwraca slot do puli, a nowy system po restarcie jest pusty", () => {
        const system = new BroodSystem({ maxActive: 4 });
        const parasite = system.spawn("parasite", { x: 0, y: 0 })!;
        system.advance(1, { x: 0, y: 0 }, [{ id: 1, x: 0, y: 0, hp: 30 }]);
        const reused = system.spawn("larva", { x: 10, y: 10 })!;

        expect(reused.id).toBe(parasite.id);
        expect(new BroodSystem({ maxActive: 4 }).getActive()).toEqual([]);
    });

    it("Broodmother rodzi cyklicznie, a Corruption przyspiesza aktywny pomiot", () => {
        const mother = new BroodSystem({ maxActive: 8 });
        mother.setBuild({ ...fullRanks, broodmother: 1 }, false);
        mother.advance(6499, { x: 0, y: 0 }, []);
        expect(mother.getActive()).toEqual([]);
        mother.advance(1, { x: 0, y: 0 }, []);
        expect(mother.getActive()).toEqual([expect.objectContaining({ kind: "hellspawn" })]);

        const normal = new BroodSystem({ maxActive: 8 });
        const corrupted = new BroodSystem({ maxActive: 8 });
        normal.spawn("hellspawn", { x: 0, y: 0 });
        corrupted.spawn("hellspawn", { x: 0, y: 0 });
        const target = [{ id: 1, x: 1000, y: 0, hp: 100 }];
        normal.advance(1000, { x: 0, y: 0 }, target);
        corrupted.advance(1000, { x: 0, y: 0 }, target, () => true);

        expect(corrupted.getActive()[0]!.x).toBeGreaterThan(normal.getActive()[0]!.x);
    });

    it("egzorcyzm zachowuje 70% ruchu i pełny upływ lifetime istniejącego pomiotu", () => {
        const system = new BroodSystem({ maxActive: 8 });
        system.spawn("hellspawn", { x: 0, y: 0 });
        system.spawn("hellspawn", { x: 500, y: 0 });
        const before = system.getActive();

        system.advance(1_000, { x: 0, y: 0 }, [{ id: 1, x: 1_000, y: 0, hp: 100 }], () => false, (point) => point.x < 100);
        const after = system.getActive();

        expect(after[0]!.x - before[0]!.x).toBeCloseTo(145 * exorcismBroodActivityMultiplier);
        expect(after[1]!.x - before[1]!.x).toBeCloseTo(145);
        expect(after[0]!.remainingMs).toBe(before[0]!.remainingMs - 1_000);
        expect(after[1]!.remainingMs).toBe(before[1]!.remainingMs - 1_000);
    });

    it("egzorcyzm zachowuje 70% szybkości ataku i nie przedłuża lifetime", () => {
        const system = new BroodSystem({ maxActive: 4 });
        system.spawn("hellspawn", { x: 0, y: 0 });
        const target = [{ id: 1, x: 0, y: 0, hp: 1_000 }];
        const suppressed = () => true;

        expect(system.advance(1, { x: 0, y: 0 }, target, () => false, suppressed).hits).toHaveLength(1);
        expect(system.advance(1142, { x: 0, y: 0 }, target, () => false, suppressed).hits).toEqual([]);
        expect(system.advance(1, { x: 0, y: 0 }, target, () => false, suppressed).hits).toHaveLength(1);
        system.advance(9_999, { x: 0, y: 0 }, [], () => false, suppressed);
        expect(system.getActive()).toEqual([]);
    });

    it("blokuje nowe narodziny w Exorcism bez pomijania rozliczenia pokonanego wroga", () => {
        const system = new BroodSystem({ maxActive: 12 }, 13);
        system.setBuild(fullRanks, true);
        const resolver = new BroodDefeatResolver();
        const resolution = resolver.resolve({
            enemyId: 77,
            x: 20,
            y: 30,
            soulsValue: 25,
            infected: true,
            provenance: "standard",
            distanceFromLeviathan: 10,
        }, system, () => true);

        expect(resolution).toEqual({ soulsValue: 25, spawned: [] });
        expect(system.getActive()).toEqual([]);
        expect(system.spawnFromDevour({ x: 0, y: 0 }, true)).toBeUndefined();
    });

    it("sprawdza blokadę narodzin w rzeczywistym punkcie każdego przesuniętego spawnu", () => {
        const system = new BroodSystem({ maxActive: 20 }, 13);
        system.setBuild(fullRanks, true);
        const isSuppressed = (point: { readonly x: number; readonly y: number }) => Math.hypot(point.x, point.y) <= 190;

        const fromOutside = system.handleEnemyDeath({ x: 195, y: 0 }, 10, "standard", isSuppressed);
        const fromInside = system.handleEnemyDeath({ x: 188, y: 0 }, 10, "standard", isSuppressed);

        expect(fromOutside.length).toBeGreaterThan(0);
        expect(fromInside.length).toBeGreaterThan(0);
        expect([...fromOutside, ...fromInside].every((entity) => !isSuppressed(entity))).toBe(true);
    });

    it("Living Carcass eksploduje raz, dodaje Corruption i blokuje rekurencyjny spawn", () => {
        const system = new BroodSystem({ maxActive: 12 }, 13);
        system.setBuild(fullRanks, false);
        const hellspawn = system.spawn("hellspawn", { x: 50, y: 50 })!;
        const explosion = system.retire(hellspawn.id, "killed")!;

        expect(explosion).toMatchObject({ provenance: "broodExplosion", damage: 68, corruptionRadius: 120 });
        expect(resolveBroodExplosion(explosion, [
            { id: 1, x: 60, y: 50, hp: 40 },
            { id: 2, x: 400, y: 400, hp: 40 },
        ])).toEqual([expect.objectContaining({ targetId: 1, damage: 40, provenance: "broodExplosion" })]);
        expect(system.handleEnemyDeath({ x: 60, y: 50 }, 20, "broodExplosion")).toEqual([]);
        expect(system.retire(hellspawn.id, "killed")).toBeUndefined();
    });

    it("Infernal Spines wybiera ograniczoną liczbę najbliższych celów", () => {
        const hits = resolveInfernalSpines({ x: 0, y: 0 }, Array.from({ length: 6 }, (_, index) => ({
            id: index + 1,
            x: 30 + index * 20,
            y: 0,
            hp: 100,
        })), 3);

        expect(hits.map((hit) => hit.targetId)).toEqual([1, 2, 3]);
    });

    it("Infernal Spines ma jawne wysunięcie i schowanie dłuższe niż pojedyncza klatka", () => {
        expect(getInfernalSpinesVfxExtension(160)).toBe(0);
        expect(getInfernalSpinesVfxExtension(120)).toBeCloseTo(Math.SQRT1_2);
        expect(getInfernalSpinesVfxExtension(80)).toBe(1);
        expect(getInfernalSpinesVfxExtension(40)).toBeCloseTo(Math.SQRT1_2);
        expect(getInfernalSpinesVfxExtension(0)).toBe(0);
    });

    it("pasożyt zakaża cel, którego śmierć tworzy jeden Hellspawn i rozlicza Souls tylko raz", () => {
        const system = new BroodSystem({ maxActive: 8 }, 1);
        system.setBuild({ ...fullRanks, broodWithin: 0, parasiticBirth: 3, broodmother: 0 }, false);
        system.spawn("parasite", { x: 0, y: 0 });
        system.spawn("parasite", { x: 0, y: 0 });
        const parasiteHits = system.advance(1, { x: 0, y: 0 }, [{ id: 77, x: 0, y: 0, hp: 20 }]).hits;
        expect(parasiteHits).toHaveLength(2);
        expect(parasiteHits.some((hit) => hit.infects)).toBe(true);

        const resolver = new BroodDefeatResolver();
        const defeat = {
            enemyId: 77,
            x: 0,
            y: 0,
            soulsValue: 20,
            infected: parasiteHits.some((hit) => hit.infects),
            provenance: "standard" as const,
            distanceFromLeviathan: 400,
        };
        const resolutions = parasiteHits.map(() => resolver.resolve(defeat, system)).filter((value) => value !== undefined);

        expect(resolutions).toHaveLength(1);
        expect(resolutions.reduce((total, resolution) => total + resolution.soulsValue, 0)).toBe(20);
        expect(system.getActive()).toEqual([expect.objectContaining({ kind: "hellspawn" })]);
    });

    it("Father of Vermin nadal respektuje wspólny limit podczas masowego spawnu", () => {
        const baseProcs = new BroodSystem({ maxActive: 10 }, 19);
        baseProcs.setBuild({ ...fullRanks, broodWithin: 0, parasiticBirth: 3 }, true);
        const firstDeath = baseProcs.handleEnemyDeath({ x: 0, y: 0 }, 10, "standard");

        expect(firstDeath.filter((entity) => entity.kind === "parasite")).toHaveLength(3);
        expect(firstDeath.filter((entity) => entity.kind === "hellspawn")).toHaveLength(1);

        const capped = new BroodSystem({ maxActive: 5 }, 19);
        capped.setBuild({ ...fullRanks, broodWithin: 0, parasiticBirth: 0 }, true);

        for (let death = 0; death < 8; death += 1) {
            capped.handleEnemyDeath({ x: death, y: 0 }, 400, "standard");
        }

        expect(capped.getActive()).toHaveLength(5);
    });
});
