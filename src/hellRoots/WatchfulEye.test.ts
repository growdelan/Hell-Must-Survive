import { describe, expect, it } from "vitest";
import { WatchfulEye } from "./WatchfulEye";
const p = { x: 500, y: 500 };
const targets = [100, 200, 300].map((x, id) => ({ x: p.x + x, y: p.y, id, hp: 100, isElite: false, isBoss: false }));
describe("Oko Czatujące", () => {
    it.each([1, 2, 3] as const)("ranga %s namierza dalszy cel, zamraża damage i czeka 800 ms", rank => {
        const eye = new WatchfulEye();
        eye.advance(0, true, rank, p, true, targets);
        expect(eye.advance(9999, false, 3, p, true, targets)).toEqual([]);
        expect(eye.advance(799, true, 3, p, true, targets)).toEqual([]);
        expect(eye.advance(1, true, 3, p, true, targets)).toMatchObject([{ targetId: 2, damage: 20 + rank * 8 }]);
        expect(eye.advance(0, true, 3, p, true, targets)).toEqual([]);
    });
    it("preferuje elitę; przerwane namierzenie nie przenosi strzału ani nie resetuje cooldownu", () => {
        const eye = new WatchfulEye(); const elite = [{ ...targets[0]!, isElite: true }, ...targets.slice(1)];
        eye.advance(0, true, 1, p, true, elite);
        expect(eye.snapshot.targets).toEqual([{ x: 600, y: 500 }]);
        expect(eye.advance(800, true, 1, p, false, elite)).toEqual([]);
        expect(eye.snapshot.cooldownMs).toBe(2700);
        expect(eye.advance(0, true, 1, p, true, elite)).toEqual([]);
        eye.reset(); eye.advance(0, true, 1, p, true, targets);
        expect(eye.advance(800, true, 1, p, true, targets.slice(0, 2))).toEqual([]);
        eye.reset(); eye.advance(0, true, 1, p, true, targets);
        expect(eye.advance(800, true, 1, p, true, [{ ...targets[2]!, x: 861 }])).toEqual([]);
    });
});
