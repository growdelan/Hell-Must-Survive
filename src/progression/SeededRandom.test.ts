import { describe, expect, it } from "vitest";

import { resolveRunSeed, SeededRandom } from "./SeededRandom";

describe("SeededRandom", () => {
    it("odtwarza tę samą sekwencję i tasowanie dla tego samego seeda", () => {
        const first = new SeededRandom(8675309);
        const second = new SeededRandom(8675309);

        expect([first.next(), first.next(), first.next()]).toEqual([second.next(), second.next(), second.next()]);
        expect(first.shuffle([1, 2, 3, 4, 5])).toEqual(second.shuffle([1, 2, 3, 4, 5]));
    });

    it("honoruje seed z URL wyłącznie w trybie deweloperskim", () => {
        expect(resolveRunSeed(true, "?seed=77")).toBe(77);
        expect(resolveRunSeed(false, "?seed=77")).toBe(1);
        expect(resolveRunSeed(true, "?seed=nie-liczba", 9)).toBe(9);
    });
});
