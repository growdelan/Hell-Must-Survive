import { describe, expect, it } from "vitest";
import { BileBladder, bileCooldownMs } from "./BileBladder";
import { HellfireMoatRuntime } from "../combat/HellfireMoat";

const origin = { x: 300, y: 0 };
const target = { id: 1, ...origin, hp: 100 };
function ready(): BileBladder {
    const bile = new BileBladder();
    bile.advance(bileCooldownMs, true, 1, []);
    return bile;
}

describe("Żółciowy Pęcherz", () => {
    it.each([1, 2, 3] as const)("zamraża profil rangi %s i nie resetuje cyklu przy awansie", rank => {
        const bile = ready();
        expect(bile.strike(rank, origin, origin, true)).toBe(true);
        expect(bile.snapshot.puddle).toMatchObject({ radius: 140 + (rank - 1) * 25, durationMs: 5000 + (rank - 1) * 1500 });
        bile.advance(1000, true, 3, [target]);
        expect(bile.snapshot.cooldownMs).toBe(17000);
        expect(bile.snapshot.puddle?.radius).toBe(140 + (rank - 1) * 25);
        expect(bile.strike(3, origin, origin, true)).toBe(false);
        expect(bile.snapshot.activation).toBe(1);
    });

    it("wymaga naładowania, rangi, sieci i celowego uderzenia z bliska", () => {
        const bile = new BileBladder();
        expect(bile.strike(1, origin, origin, true)).toBe(false);
        bile.advance(18000, true, 1, [target]);
        expect(bile.snapshot.puddle).toBeUndefined();
        expect(bile.strike(0, origin, origin, true)).toBe(false);
        expect(bile.strike(1, origin, undefined, true)).toBe(false);
        expect(bile.strike(1, origin, origin, false)).toBe(false);
        expect(bile.strike(1, { x: 149, y: 0 }, origin, true)).toBe(false);
        expect(bile.strike(1, { x: NaN, y: 0 }, origin, true)).toBe(false);
        expect(bile.snapshot.cooldownMs).toBe(0);
        expect(bile.strike(1, { x: 150, y: 0 }, origin, true)).toBe(true);
    });

    it("pauzuje kałużę, cooldown i podatność; odłączenie nie usuwa istniejącej kałuży", () => {
        const bile = ready();
        bile.strike(1, origin, origin, true);
        bile.advance(100, true, 1, [target]);
        const before = bile.snapshot;
        bile.advance(99999, false, 1, []);
        expect(bile.snapshot).toEqual(before);
        expect(bile.strike(1, origin, origin, false)).toBe(false);
        expect(bile.speedMultiplier(target)).toBe(0.65);
        bile.advance(17900, true, 1, [target]);
        expect(bile.snapshot).toEqual({ cooldownMs: 0, activation: 1 });
        expect(bile.amplifyFire(target, 100, "gate_moat")).toBe(100);
        expect(bile.strike(1, origin, origin, true)).toBe(true);
        bile.reset();
        expect(bile.snapshot).toEqual({ cooldownMs: 18000, activation: 0 });
    });

    it("spowalnia tylko w obszarze, chroni bossa i utrzymuje podatność przez 3 s po wyjściu", () => {
        const bile = ready(); bile.strike(1, origin, origin, true);
        bile.advance(100, true, 1, [target]);
        const outside = { ...target, x: 441 };
        expect(bile.speedMultiplier({ x: 440, y: 0 })).toBe(0.65);
        expect(bile.speedMultiplier(outside)).toBe(1);
        expect(bile.speedMultiplier(target, true)).toBe(1);
        bile.advance(2999, true, 1, [outside]);
        expect(bile.amplifyFire(outside, 100, "gate_moat")).toBe(125);
        bile.advance(1, true, 1, [outside]);
        expect(bile.amplifyFire(outside, 100, "gate_moat")).toBe(100);
    });

    it("wzmacnia wyłącznie ogień i usuwa pamięć martwych/znikniętych celów", () => {
        const bile = ready(); bile.strike(1, origin, origin, true);
        for (const source of ["gate_moat", "gate_artillery", "gate_retaliation", "infernal-fire"])
            expect(bile.amplifyFire(target, 100, source)).toBe(125);
        for (const source of ["gate_maw", "gate_pulse", "gate_chains", "tentacles"])
            expect(bile.amplifyFire(target, 100, source)).toBe(100);
        bile.advance(100, true, 1, [target]);
        bile.advance(1, true, 1, [{ ...target, hp: 0 }]);
        expect(bile.amplifyFire({ ...target, x: 1000 }, 100, "gate_moat")).toBe(100);
        bile.advance(100, true, 1, [target]); bile.advance(1, true, 1, []);
        expect(bile.amplifyFire({ ...target, x: 1000 }, 100, "gate_moat")).toBe(100);
        bile.advance(1, true, 0, [target]);
        expect(bile.snapshot.puddle).toBeUndefined();
    });

    it("nie zatrzymuje fosy i wzmacnia jej trafienie po doprowadzeniu oblanego wroga do Wrót", () => {
        const bile = ready(); bile.strike(1, origin, origin, true);
        bile.advance(100, true, 1, [target]);
        const atGate = { ...target, x: 140 };
        bile.advance(1000, true, 1, [atGate]);
        const moat = new HellfireMoatRuntime();
        const hits = moat.advance(500, true, 1, false, { x: 0, y: 0, width: 100, height: 100 }, [atGate]);
        expect(hits).toHaveLength(1);
        expect(bile.amplifyFire(atGate, hits[0]!.damage, hits[0]!.sourceId)).toBe(hits[0]!.damage * 1.25);
        expect(moat.advance(500, true, 1, false, { x: 0, y: 0, width: 100, height: 100 }, [atGate])).toHaveLength(1);
    });
});
