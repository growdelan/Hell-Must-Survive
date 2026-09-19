import { describe, expect, it } from "vitest";
import { BastionFeastRuntime, DoomSporesRuntime, ScorchedChainsRuntime, SynergyState, previewSynergies, pullCrossesMoat, type SynergyCounter } from "./Synergies";
import { SoulFurnaceRuntime } from "../combat/SoulFurnace";
import { BroodDefeatResolver, BroodSystem } from "./Hellspawn";

const gate = { x: 0, y: 0, width: 100, height: 100 };
const world = { left: -500, right: 500, top: -500, bottom: 500 };
const counter = (): SynergyCounter => ({ triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 });
const target = (id = 1, x = 90) => ({ id, x, y: 0, hp: 100 });

describe("synergie", () => {
    it("odblokowuje raz po obu kolejnościach składników i nie cofa aktywacji", () => {
        for (const first of ["hellfire_moat", "chains_of_damnation"]) {
            const state = new SynergyState();
            state.synchronize({ upgradeRanks: {}, gateRanks: { [first]: 1 } });
            expect(state.notifications).toEqual([]);
            const build = { upgradeRanks: {}, gateRanks: { chains_of_damnation: 1, hellfire_moat: 1 } };
            state.synchronize(build);
            state.synchronize(build);
            state.synchronize({ upgradeRanks: {}, gateRanks: {} });
            expect(state.notifications).toEqual(["scorched-chains"]);
            expect(state.counters.get("scorched-chains")).toMatchObject({ activatedAtMs: 0, conditionsMet: 0, triggers: 0 });
        }
    });
    it("podgląd obu kolejności nie obiecuje aktywnej synergii ani nie zmienia buildu", () => {
        const gateBuild = { upgradeRanks: {}, gateRanks: { soul_furnace: 1 } };
        expect(previewSynergies(gateBuild, { kind: "upgrade", id: "devouring-maw", rank: 1 })).toEqual(["bastion-feast"]);
        const mawBuild = { upgradeRanks: { "devouring-maw": 1 }, gateRanks: {} };
        expect(previewSynergies(mawBuild, { kind: "gate", id: "soul_furnace", rank: 1 })).toEqual(["bastion-feast"]);
        expect(previewSynergies({ ...mawBuild, gateRanks: { soul_furnace: 1 } }, { kind: "gate", id: "soul_furnace", rank: 2 })).toEqual([]);
        expect(gateBuild.upgradeRanks).toEqual({});
        expect(previewSynergies({ upgradeRanks: { "brood-within": 1 }, gateRanks: {} }, { kind: "specialization", id: "infernal-brood" })).toEqual(["doom-spores"]);
        expect(previewSynergies({ upgradeRanks: {}, gateRanks: {}, specialization: "infernal-brood" }, { kind: "upgrade", id: "brood-within", rank: 1 })).toEqual(["doom-spores"]);
    });
    it("sprawdza przebytą trasę, nie wizualny łańcuch ani nieruchomego bossa", () => {
        expect(pullCrossesMoat({ x: 150, y: 0 }, { x: 90, y: 0 }, gate, 45)).toBe(true);
        expect(pullCrossesMoat({ x: 150, y: 0 }, { x: 149.5, y: 0 }, gate, 100)).toBe(false);
        expect(pullCrossesMoat({ x: 150, y: 0 }, { x: 130, y: 0 }, gate, 45)).toBe(false);
    });
    it("odświeża DOT bez resetu ticka i nie sumuje nakładających się plam", () => {
        const runtime = new ScorchedChainsRuntime();
        const stats = counter();
        runtime.ignite(target(), { x: 130, y: 0 }, 0, gate, 45, stats);
        runtime.ignite(target(), { x: 130, y: 0 }, 200, gate, 45, stats);
        runtime.ignite(target(2), { x: 130, y: 0 }, 0, gate, 45, stats);
        expect(runtime.advance(399, [target(), target(2)], stats)).toEqual([]);
        const hits = runtime.advance(400, [target(), target(2)], stats).filter((hit) => hit.targetId === 1);
        expect(hits.map((hit) => hit.damage).sort()).toEqual([2.4, 3.2]);
        expect(runtime.burns.get(1)?.trailCount).toBe(1);
        expect(runtime.advance(2800, [target(), target(2)], stats).filter((hit) => hit.targetId === 1 && hit.damage === 3.2)).toHaveLength(5);
        expect(runtime.burns.size).toBe(0);
    });
    it("plama utworzona poza granicą okna ma cztery ticki, a przesunięte plamy nie dublują okna", () => {
        const runtime = new ScorchedChainsRuntime();
        const stats = counter();
        runtime.ignite(target(), { x: 130, y: 0 }, 1, gate, 45, stats);
        runtime.ignite(target(2), { x: 130, y: 0 }, 101, gate, 45, stats);
        expect(runtime.advance(400, [target()], stats)).toEqual([]);
        const hits = runtime.advance(1701, [target()], stats).filter((hit) => hit.damage === 2.4);
        expect(hits).toHaveLength(4);
        const moving = new ScorchedChainsRuntime();
        moving.ignite(target(), { x: 130, y: 0 }, 1, gate, 45, counter());
        const bystander = target(9);
        expect(moving.advance(1700, [target(1, 120), bystander], counter()).filter((hit) => hit.targetId === 9)).toHaveLength(4);
    });
    it("pomija nowe podpalenia i plamy przy limicie zamiast usuwać stare", () => {
        const runtime = new ScorchedChainsRuntime();
        const stats = counter();
        for (let id = 1; id <= 17; id += 1) runtime.ignite(target(id), { x: 130, y: 0 }, 0, gate, 45, stats);
        expect(runtime.burns.size).toBe(16);
        expect(runtime.trails).toHaveLength(12);
        expect(runtime.burns.has(1)).toBe(true);
        expect(stats.rejected).toBe(5);
        expect(stats.conditionsMet).toBe(17);
        expect(stats.triggers).toBe(16);
    });
    it("jeden batch w rzeczywistym zasięgu Pieca daje jeden ładunek, bez bufora cooldownu", () => {
        const runtime = new BastionFeastRuntime();
        const stats = counter();
        const victims = [target(1, 140), target(2, 140)];
        for (let id = 1; id <= 4; id += 1) {
            expect(runtime.charge(id, victims, 0, gate, 100, stats)).toBeDefined();
            expect(runtime.charge(id, victims, 0, gate, 100, stats)).toBeUndefined();
        }
        expect(stats).toMatchObject({ conditionsMet: 4, firstConditionAtMs: 0, triggers: 0 });
        expect(runtime.advance(449, gate, [target()])).toBeUndefined();
        expect(runtime.advance(450, gate, [target()])).toHaveLength(1);
        expect(runtime.charge(5, victims, 500, gate, 100)).toBeUndefined();
        expect(runtime.advance(9000, gate, [target()])).toBeUndefined();
        expect(runtime.charges).toBe(0);
    });
    it("doładowuje wspólną tarczę 2/6/10%, bez HP i wskrzeszenia", () => {
        for (const [rank, ascended, cap] of [[1, false, 20], [3, false, 60], [3, true, 100]] as const) {
            const runtime = new SoulFurnaceRuntime();
            for (let i = 0; i < 8; i += 1) runtime.addBastionWard(500, 1000, rank, ascended);
            expect(runtime.getSnapshot(1000, rank, ascended, true).soulWardHp).toBe(cap);
            expect(runtime.addBastionWard(0, 1000, rank, ascended)).toBe(0);
            expect(runtime.absorbDamage(10).absorbed).toBe(10);
            expect(runtime.addBastionWard(500, 1000, rank, ascended)).toBe(10);
        }
    });
    it("emituje timeout dorosłego z nową generacją po ponownym użyciu slotu", () => {
        const brood = new BroodSystem({ maxActive: 1 });
        const first = brood.spawn("hellspawn", { x: 100, y: 0 })!;
        const ended = brood.advance(11000, { x: 0, y: 0 }, []).ended;
        expect(ended[0]).toMatchObject({ kind: "hellspawn", cause: "timeout", x: 100, y: 0 });
        const second = brood.spawn("larva", { x: 100, y: 0 })!;
        expect(second.id).toBe(first.id);
        expect(brood.advance(1100, { x: 0, y: 0 }, []).ended).toEqual([]);
        expect(brood.advance(11000, { x: 0, y: 0 }, []).ended[0]?.instanceId).not.toBe(ended[0]?.instanceId);
    });
    it("odrzuca niewłaściwe źródło i niszczy oczyszczony kokon przed wykluciem", () => {
        const runtime = new DoomSporesRuntime();
        const stats = counter();
        const event = { instanceId: 1, kind: "hellspawn", spawnSource: "standard", cause: "timeout", x: 100, y: 0 } as const;
        expect(runtime.accept({ ...event, spawnSource: "eternal-swarm" }, 0, () => true, stats)).toBe(false);
        expect(runtime.accept({ ...event, instanceId: 2 }, 0, () => true, stats)).toBe(true);
        const result = runtime.advance(900, 900, [target()], () => false, () => false, gate, world, stats);
        expect(result.hatched).toEqual([]);
        expect(result.hits).toEqual([]);
        expect(runtime.spores).toEqual([]);
    });
    it("utrzymuje cel larwy, nie przekracza Wrót i wybucha tylko raz", () => {
        const runtime = new DoomSporesRuntime();
        const stats = counter();
        runtime.accept({ instanceId: 1, kind: "hellspawn", spawnSource: "devour", cause: "timeout", x: 100, y: 0 }, 0, () => true, stats);
        runtime.advance(900, 900, [target(1, 220)], () => true, () => false, gate, world, stats);
        runtime.advance(916, 16, [target(1, 220), target(2, 150)], () => true, () => false, gate, world, stats);
        expect(runtime.spores[0]?.targetId).toBe(1);
        const burst = runtime.advance(1500, 584, [target(1, 220)], () => true, () => false, gate, world, stats);
        expect(burst.hits).toHaveLength(1);
        expect(runtime.advance(1516, 16, [target(1, 220)], () => true, () => false, gate, world, stats).hits).toEqual([]);
    });
    it("twardo ogranicza wspólną pulę, a larwa omija wnętrze Wrót", () => {
        const runtime = new DoomSporesRuntime();
        const stats = counter();
        for (let id = 0; id < 9; id += 1) runtime.accept({ instanceId: id, kind: "hellspawn", spawnSource: "standard", cause: "timeout", x: 100, y: 0 }, id * 600, () => true, stats);
        expect(runtime.spores).toHaveLength(8);
        expect(stats.rejected).toBe(1);
        expect(stats.conditionsMet).toBe(9);
        expect(stats.triggers).toBe(8);
        for (let now = 4800; now < 7000; now += 16) {
            runtime.advance(now, 16, [target(1, -100)], () => true, () => false, gate, world, stats);
            for (const spore of runtime.spores) expect(Math.abs(spore.x) >= 50 || Math.abs(spore.y) >= 50).toBe(true);
        }
    });
    it("długi krok rozlicza kontakt przed timeoutem larwy", () => {
        const runtime = new DoomSporesRuntime();
        const stats = counter();
        runtime.accept({ instanceId: 1, kind: "hellspawn", spawnSource: "standard", cause: "timeout", x: 100, y: 0 }, 0, () => true, stats);
        const result = runtime.advance(4000, 4000, [target(1, 200)], () => true, () => false, gate, world, stats);
        expect(result.hits).toHaveLength(1);
        expect(runtime.spores).toEqual([]);
    });
    it("zabójstwo synergii daje Souls bez narodzin z infekcji", () => {
        const brood = new BroodSystem({ maxActive: 10 });
        const resolver = new BroodDefeatResolver();
        for (const [enemyId, provenance] of (["doom-spores", "living-artillery"] as const).entries()) {
            const result = resolver.resolve({ enemyId, x: 0, y: 0, soulsValue: 5, infected: true, provenance, distanceFromLeviathan: 0 }, brood);
            expect(result).toEqual({ soulsValue: 5, spawned: [] });
        }
    });
});
