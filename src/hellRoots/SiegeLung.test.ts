import { describe, expect, it } from "vitest";
import { SiegeLung } from "./SiegeLung";
import { InfernalArtilleryRuntime } from "../combat/InfernalArtillery";
import { LivingArtilleryRuntime } from "../progression/LivingArtillery";
const organ = { x: 500, y: 0 };
const target = (id: number, x: number, y = 0) => ({ id, x, y, hp: 100, isElite: false, isGateAttacker: false });
describe("Płuco", () => {
    it("jajo synergii powstaje raz w rzeczywistym impact po odłączeniu Płuca", () => {
        const runtime = new InfernalArtilleryRuntime(); const synergy = new LivingArtilleryRuntime();
        const targets = [target(1, 550)];
        runtime.advance(0, true, 1, false, { x: 0, y: 0 }, targets, { origin: organ, direction: { x: 1, y: 0 } });
        const impact = runtime.advance(100, true, 1, false, { x: 0, y: 0 }, targets).impacts[0]!;
        const counter = { triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 };
        const fertile = (p: { x: number }) => p.x === 550;
        expect(synergy.accept(impact, 100, fertile, counter)).toBe(true);
        expect(synergy.accept(impact, 100, fertile, counter)).toBe(false);
        expect(synergy.units.map(unit => unit.x)).toEqual([550]);
        expect(counter.triggers).toBe(1);
        expect(impact.hits[0]?.sourceId).toBe("gate_artillery");
    });
    it("uzbraja pełne szybkie przejście, nie postój, wejście od modala ani odwrót", () => {
        const lung = new SiegeLung();
        lung.advance(0, organ, organ); lung.advance(1000, organ, organ);
        lung.advance(0, { x: 590, y: 0 }, organ);
        expect(lung.snapshot).toBeUndefined();
        lung.advance(0, { x: 410, y: 0 }, organ);
        expect(lung.snapshot?.direction.x).toBe(-1);
        lung.consume(); lung.interrupt();
        lung.advance(0, { x: 410, y: 0 }, organ);
        lung.advance(0, { x: 450, y: 0 }, organ);
        lung.advance(0, { x: 410, y: 0 }, organ);
        expect(lung.snapshot).toBeUndefined();
    });
    it("zastępuje kierunek i TTL, odłączenie usuwa przygotowanie, przerwa tylko częściowy ruch", () => {
        const lung = new SiegeLung();
        lung.advance(0, { x: 400, y: 0 }, organ); lung.advance(0, { x: 600, y: 0 }, organ);
        lung.advance(1000, { x: 600, y: 0 }, organ); expect(lung.snapshot?.remainingMs).toBe(5000);
        lung.interrupt(); expect(lung.snapshot?.remainingMs).toBe(5000);
        lung.advance(0, { x: 600, y: 0 }, organ); lung.advance(0, { x: 400, y: 0 }, organ);
        expect(lung.snapshot).toMatchObject({ remainingMs: 6000, direction: { x: -1 } });
        lung.advance(6000, { x: 400, y: 0 }, organ); expect(lung.snapshot).toBeUndefined();
        lung.advance(0, { x: 600, y: 0 }, organ); lung.advance(0, organ);
        expect(lung.snapshot).toBeUndefined();
    });
    it("przekierowuje tylko nową salwę, zachowuje tracking i splash poza sektorem", () => {
        const runtime = new InfernalArtilleryRuntime();
        const projection = { origin: organ, direction: { x: 1, y: 0 } };
        const fired = runtime.advance(0, true, 1, false, { x: 0, y: 0 }, [target(1, 550)], projection);
        expect(fired.projectiles[0]?.x).toBe(500);
        const impact = runtime.advance(100, true, 1, false, { x: 0, y: 0 }, [target(1, 490), target(2, 491)], projection);
        expect(impact.impacts[0]?.hits.map(hit => hit.targetId)).toEqual([1, 2]);
        expect(runtime.getCooldownSnapshot().activation).toBe(1);
    });
    it("pusty sektor wraca do Wrót, Ascended nie dodaje salwy, pełna pula nie daje aktywacji", () => {
        const projection = { origin: organ, direction: { x: 1, y: 0 } };
        const runtime = new InfernalArtilleryRuntime();
        const result = runtime.advance(0, true, 1, true, { x: 0, y: 0 }, [target(1, 20)], projection);
        expect(result.fired).toBe(2); expect(result.projectiles[0]?.x).toBe(0);
        expect(runtime.getCooldownSnapshot().activation).toBe(1);
        const full = new InfernalArtilleryRuntime(0);
        expect(full.advance(0, true, 1, true, organ, [target(1, 550)], projection).fired).toBe(0);
        expect(full.getCooldownSnapshot().activation).toBe(0);
    });
});
