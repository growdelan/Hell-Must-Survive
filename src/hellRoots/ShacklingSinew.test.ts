import { describe, expect, it } from "vitest";
import { ShacklingSinew } from "./ShacklingSinew";
const origin = { x: 400, y: 400 };
const targets = Array.from({ length: 6 }, (_, id) => ({ id, x: 420 + id, y: 400, hp: 100, isElite: false, isBoss: false }));
describe("Ścięgno Kajdan", () => {
    it.each([1, 2, 3] as const)("wiąże ograniczoną grupę rangi %s; profil zamrożony i bez drugiego ataku", rank => {
        const organ = new ShacklingSinew();
        expect(organ.advance(0, true, rank, origin, true, targets)).toEqual([]);
        const hits = organ.advance(450, true, 3, origin, false, targets);
        expect(hits).toHaveLength(rank + 1); expect(hits[0]!.damage).toBe([16, 22, 30][rank - 1]);
        expect(organ.speedMultiplier(0)).toBe(0.3);
        expect(organ.advance(0, true, 3, origin, true, targets)).toEqual([]);
        organ.advance(2000, true, rank, origin, false, targets);
        expect(organ.speedMultiplier(0)).toBe(1);
    });
    it("wymaga grupy albo elity; boss bez więzów, pauza i reset nie zostawiają stanów", () => {
        const organ = new ShacklingSinew();
        organ.advance(0, true, 1, origin, true, targets.slice(0, 1));
        expect(organ.snapshot.preparing).toBe(false);
        const boss = [{ ...targets[0]!, isBoss: true }];
        organ.advance(0, true, 1, origin, true, boss);
        organ.advance(9999, false, 1, origin, true, boss);
        expect(organ.snapshot.preparing).toBe(true);
        expect(organ.advance(450, true, 1, origin, true, boss)).toHaveLength(1);
        expect(organ.speedMultiplier(0)).toBe(1);
        organ.reset(); expect(organ.snapshot.activation).toBe(0);
        organ.advance(0, true, 1, origin, false, targets); expect(organ.snapshot.preparing).toBe(false);
    });
});
