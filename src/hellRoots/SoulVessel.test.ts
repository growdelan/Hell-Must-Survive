import { describe, expect, it } from "vitest";
import { SoulVessel } from "./SoulVessel";
const p = { x: 500, y: 500 };
describe("Komora Dusz", () => {
    it.each([1, 2, 3] as const)("ogranicza magazyn i leczenie rangi %s, nie powiela śmierci", rank => {
        const vessel = new SoulVessel();
        vessel.advance(0, true, rank);
        for (let id = 0; id < 10; id++) { vessel.recordDeath(id, p, rank, p, true); vessel.recordDeath(id, p, rank, p, true); }
        expect(vessel.snapshot.fullness).toBe(1);
        expect(vessel.collect(rank, p, p, true, 100)).toBeCloseTo((rank + 2) * (0.0015 + rank * 0.0005));
        expect(vessel.collect(rank, p, p, true, 100)).toBe(0);
        for (let id = 0; id < 10; id++) vessel.recordDeath(id, p, rank, p, true);
        expect(vessel.snapshot.fullness).toBe(0);
    });
    it("zachowuje ładunek przy pełnym HP/odłączeniu, nie zbiera z daleka, zamraża cykl i resetuje", () => {
        const v = new SoulVessel();
        v.recordDeath(1, p, 1, p, false); v.recordDeath(2, { x: 999, y: 999 }, 1, p, true);
        expect(v.snapshot.fullness).toBe(0);
        v.recordDeath(3, p, 1, p, true);
        expect(v.collect(1, p, p, true, 0)).toBe(0);
        expect(v.collect(1, p, p, false, 10)).toBe(0);
        expect(v.snapshot.fullness).toBeCloseTo(1 / 3);
        expect(v.collect(1, { x: 576, y: 500 }, p, true, 10)).toBe(0);
        expect(v.collect(1, p, p, true, 10)).toBe(0.002);
        v.advance(10000, false, 1); expect(v.snapshot.cooldownMs).toBe(10000);
        v.advance(10000, true, 1); expect(v.snapshot.cooldownMs).toBe(0);
        v.reset(); expect(v.snapshot.activation).toBe(0);
    });
});
