import { describe, expect, it } from "vitest";
import { RevengeNerve } from "./RevengeNerve";
const p = { x: 400, y: 400 };
const targets = Array.from({ length: 10 }, (_, id) => ({ ...p, id, hp: 100, isElite: false, isBoss: id === 0 }));
describe("Nerw Odwetu", () => {
    it.each([1, 2, 3] as const)("ranga %s domyka jedno ograniczone uderzenie, profil zamrożony", rank => {
        const nerve = new RevengeNerve();
        expect(nerve.onDamage(1, rank, p, p, true)).toBe(true);
        expect(nerve.onDamage(100, rank, p, p, true)).toBe(false);
        expect(nerve.advance(900, false, 3, targets)).toEqual([]);
        expect(nerve.advance(449, true, 3, targets)).toEqual([]);
        const hits = nerve.advance(1, true, 3, targets);
        expect(hits).toHaveLength(8); expect(hits[0]!.damage).toBe(14 + rank * 10);
        expect(nerve.advance(0, true, rank, targets)).toEqual([]);
        nerve.reset(); expect(nerve.snapshot.activation).toBe(0);
    });
    it("nie aktywuje się od braku obrażeń, bez sieci, z daleka ani bez rangi", () => {
        const nerve = new RevengeNerve();
        expect(nerve.onDamage(0, 1, p, p, true)).toBe(false);
        expect(nerve.onDamage(1, 1, p, p, false)).toBe(false);
        expect(nerve.onDamage(1, 1, { x: 641, y: 400 }, p, true)).toBe(false);
        expect(nerve.onDamage(1, 0, p, p, true)).toBe(false);
        expect(nerve.onDamage(Number.NaN, 1, p, p, true)).toBe(false);
    });
});
