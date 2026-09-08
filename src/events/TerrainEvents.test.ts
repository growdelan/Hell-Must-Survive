import { describe, expect, it } from "vitest";
import { TerrainEventRuntime, type TerrainEventKind } from "./TerrainEvents";
import { OutgoingDamageLedger, analyzeSynergyDiagnostics } from "../telemetry/SynergyDiagnostics";
import { RunSession } from "../run/RunSession";
const point = { x: 1700, y: 800 };
function start(kind: TerrainEventKind) {
    const runtime = new TerrainEventRuntime(162, kind);
    const tick = (now: number, playing = true, ended = false) => runtime.advance({ now, playing, ended, player: point, candidates: [point] });
    tick(1000); tick(6000);
    return { runtime, tick };
}
describe("wydarzenia terenowe", () => {
    it("rozlicza wszystkie pieczęcie, dostarcza nagrodę raz i nie przesuwa stanu podczas pauzy", () => {
        const { runtime, tick } = start("sinner");
        runtime.state!.objects.forEach(object => runtime.hit(object.id, 60, 6001));
        tick(6010); expect(runtime.state!.stage).toBe("delivery");
        expect(tick(8010, false)).toEqual([]);
        expect(runtime.state!.stage).toBe("delivery");
        expect(tick(8010).map(command => command.type)).toEqual(["reward", "cleanup"]);
        expect(tick(8020)).toEqual([]);
        expect(runtime.summary()!.outcome).toBe("success");
    });
    it("timeout wygrywa z trafieniem na granicy, usuwa tłumienie i nie daje nagrody", () => {
        const { runtime, tick } = start("reliquary");
        expect(runtime.suppresses(point)).toBe(true);
        expect(runtime.hit(runtime.state!.objects[0]!.id, 1000, 51000)).toBe(0);
        expect(tick(51000).map(command => command.type)).toEqual(["cleanup"]);
        expect(runtime.suppresses(point)).toBe(false);
        expect(runtime.summary()!.outcome).toBe("expired");
    });
    it("ołtarz wymaga obecności obu stron, deduplikuje śmierć i wyzwala tylko jedną falę", () => {
        const { runtime, tick } = start("altar");
        runtime.recordDeath(1, point, { x: 0, y: 0 }, 6010);
        expect(runtime.state!.progress).toBe(0);
        runtime.recordDeath(1, point, point, 6010);
        runtime.recordDeath(1, point, point, 6010);
        expect(runtime.state!.progress).toBe(1);
        for (let id = 2; id <= 15; id++) runtime.recordDeath(id, point, point, 6010);
        expect(tick(6020).map(command => command.type)).toEqual(["reward", "cleanup"]);
        runtime.recordDeath(9, point, point, 6030);
        expect(tick(6040)).toEqual([]);
    });
    it("koniec runu anuluje leczenie w locie, a nowy runtime jest pusty", () => {
        const { runtime, tick } = start("sinner");
        runtime.state!.objects.forEach(object => runtime.hit(object.id, 100, 6001));
        tick(6010); expect(tick(8010, true, true)).toEqual([]);
        expect(runtime.summary()!.outcome).toBe("cancelled");
        expect(new TerrainEventRuntime(162).summaries).toEqual([]);
    });
    it("harmonogram jest deterministyczny, zawiera trzy różne typy i nie nadrabia pominiętych okien", () => {
        const run = () => {
            const runtime = new TerrainEventRuntime(12);
            for (let now = 0; now < 540000; now += 1000) runtime.advance({ now, playing: true, ended: false, player: point, candidates: [point] });
            return runtime.summaries;
        };
        expect(run()).toEqual(run());
        expect(new Set(run().map(event => event.kind)).size).toBe(3);
        const runtime = new TerrainEventRuntime(12);
        runtime.advance({ now: 120000, playing: true, ended: false, player: point, candidates: [] });
        expect(runtime.summary()!.outcome).toBe("skipped");
    });
    it("po pierwszym progu można wyjść na 2 s; powrót przerywa odbiór", () => {
        const { runtime, tick } = start("altar");
        for (let id = 1; id <= 4; id++) runtime.recordDeath(id, point, point, 6010);
        expect(tick(6020).map(command => command.type)).toEqual(["reinforce"]);
        const outside = (now: number) => runtime.advance({ now, playing: true, ended: false, player: { x: 2200, y: 800 }, candidates: [point] });
        expect(outside(6100)).toEqual([]);
        tick(7000);
        expect(outside(8000)).toEqual([]);
        expect(outside(9999)).toEqual([]);
        expect(outside(10000).map(command => [command.type, command.tier])).toEqual([["reward", 1], ["cleanup", 1]]);
        expect(outside(11000)).toEqual([]);
    });
    it("nadmiar naprawy staje się osłoną, pauza nie skraca jej czasu", () => {
        const session = new RunSession();
        expect(session.healGateFromTerrainEvent()).toBe(0);
        const shield = session.terrainShield;
        expect(shield).toBeGreaterThan(0);
        const hp = session.getSnapshot().gateHp;
        session.resolveCombatOutcome({ gate: 20 }, false);
        expect(session.getSnapshot().gateHp).toBe(hp);
        expect(session.terrainShield).toBe(shield - 20);
        session.setPaused(true); session.advance(45000);
        expect(session.terrainShield).toBe(shield - 20);
        session.setPaused(false); session.advance(45000);
        expect(session.terrainShield).toBe(0);
    });
    it("analyzer rozpoznaje źródło fali i uzgadnia rzeczywiście odjęte HP", () => {
        const payload = new OutgoingDamageLedger().record(1, "terrain-altar", 30, 0)!;
        const result = analyzeSynergyDiagnostics([{ schemaVersion: 1, type: "enemy-damage", sequence: 1, activeTimeMs: 6000, payload },
            { schemaVersion: 1, type: "snapshot", sequence: 2, activeTimeMs: 6000, payload: { synergies: { enabled: true, counters: {}, peaks: { burns: 0, trails: 0, spores: 0 }, damageBySource: { "terrain-altar": 30 } } } }], "terrain-events-v1");
        expect(result.unknownSources).toBe(0);
        expect(result.totalDamage).toBe(30);
        expect(result.errors).toEqual([]);
    });
    it("leczenie nie przekracza max HP ani nie wskrzesza Wrót", () => {
        const session = new RunSession();
        session.resolveCombatOutcome({ gate: 20 }, false);
        expect(session.healGateFromTerrainEvent()).toBe(20);
        session.resolveCombatOutcome({ gate: 100000 }, false);
        expect(session.healGateFromTerrainEvent()).toBe(0);
    });
});
