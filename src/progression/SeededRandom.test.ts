import { describe, expect, it } from "vitest";

import { createRunSeed, deriveSeed, resolveRunSeed, runSeedDomains, SeededRandom } from "./SeededRandom";

describe("SeededRandom", () => {
    it("odtwarza tę samą sekwencję i tasowanie dla tego samego seeda", () => {
        const first = new SeededRandom(8675309);
        const second = new SeededRandom(8675309);

        expect([first.next(), first.next(), first.next()]).toEqual([second.next(), second.next(), second.next()]);
        expect(first.shuffle([1, 2, 3, 4, 5])).toEqual(second.shuffle([1, 2, 3, 4, 5]));
    });

    it("honoruje seed z URL wyłącznie w trybie deweloperskim, a replay ma pierwszeństwo", () => {
        const entropy = { crypto: { getRandomValues: (values: Uint32Array) => (values[0] = 91, values) } };

        expect(resolveRunSeed(true, "?seed=77", undefined, entropy)).toMatchObject({ root: 77, source: "development" });
        expect(resolveRunSeed(false, "?seed=77", undefined, entropy)).toMatchObject({ root: 91, source: "crypto" });
        expect(resolveRunSeed(true, "?seed=77", 9, entropy)).toMatchObject({ root: 9, source: "replay" });
        expect(resolveRunSeed(true, "?seed=0", undefined, entropy)).toMatchObject({ root: 91, source: "crypto" });
    });

    it("losuje co najmniej 18 różnych niezerowych seedów dla 20 nowych runów", () => {
        let nextSeed = 1;
        const entropy = {
            crypto: { getRandomValues: (values: Uint32Array) => (values[0] = nextSeed++, values) },
        };
        const seeds = Array.from({ length: 20 }, () => resolveRunSeed(false, "", undefined, entropy).root);

        expect(new Set(seeds).size).toBeGreaterThanOrEqual(18);
        expect(seeds).not.toContain(0);
    });

    it("fallback pozostaje niezerowy i zmienia seed między uruchomieniami", () => {
        const entropy = { crypto: null, now: () => 1_000, highResolutionNow: () => 2 };
        const first = resolveRunSeed(false, "", undefined, entropy);
        const second = resolveRunSeed(false, "", undefined, entropy);

        expect(first.source).toBe("fallback");
        expect(first.root).not.toBe(0);
        expect(second.root).not.toBe(first.root);
    });

    it("odtwarza wszystkie nazwane strumienie i izoluje ich zużycie", () => {
        const first = createRunSeed(0x12345678, "replay");
        const second = createRunSeed(0x12345678, "replay");
        expect(first.streams).toEqual(second.streams);
        expect(new Set(Object.values(first.streams)).size).toBe(runSeedDomains.length);

        const traces = Object.fromEntries(runSeedDomains.map((domain) => {
            const random = new SeededRandom(first.streams[domain]);
            return [domain, [random.next(), random.next(), random.next()]];
        }));
        const offerRandom = new SeededRandom(first.streams.offers);
        offerRandom.next();
        offerRandom.next();
        const gateRandom = new SeededRandom(first.streams.gate);
        gateRandom.next();
        gateRandom.next();
        gateRandom.next();
        const replayTraces = Object.fromEntries(runSeedDomains.map((domain) => {
            const random = new SeededRandom(second.streams[domain]);
            return [domain, [random.next(), random.next(), random.next()]];
        }));

        expect(replayTraces).toEqual(traces);
        expect(deriveSeed(first.streams.corruption, "growth")).toBe(deriveSeed(second.streams.corruption, "growth"));
    });
});
