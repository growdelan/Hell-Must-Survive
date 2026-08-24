import { describe, expect, it } from "vitest";

import { HellfireMoatRuntime } from "./HellfireMoat";

const gate = { x: 0, y: 0, width: 300, height: 300 };

describe("Hellfire Moat", () => {
    it.each([
        { rank: 1 as const, distance: 90, damage: 6 },
        { rank: 2 as const, distance: 105, damage: 10 },
        { rank: 3 as const, distance: 120, damage: 15 },
    ])("zadaje proporcjonalny tick rangi $rank od obrysu Wrót", ({ rank, distance, damage }) => {
        const runtime = new HellfireMoatRuntime();
        const target = { id: 1, x: 150 + distance, y: 0, hp: 100 };

        expect(runtime.advance(499, true, rank, false, gate, [target])).toEqual([]);
        expect(runtime.advance(1, true, rank, false, gate, [target])).toEqual([
            expect.objectContaining({ damage, kind: "moat", sourceId: "gate_moat" }),
        ]);
    });

    it("zatrzymuje tick i burn podczas pauzy", () => {
        const runtime = new HellfireMoatRuntime();
        const inside = { id: 1, x: 260, y: 0, hp: 100 };
        const outside = { ...inside, x: 400 };

        runtime.advance(500, true, 3, false, gate, [inside]);
        expect(runtime.advance(5_000, false, 3, false, gate, [outside])).toEqual([]);
        expect(runtime.advance(500, true, 3, false, gate, [outside])).toEqual([
            expect.objectContaining({ damage: 7.5, kind: "burn" }),
        ]);
    });

    it("odświeża burn bez stackowania i kończy go po pełnym czasie poza fosą", () => {
        const runtime = new HellfireMoatRuntime();
        const inside = { id: 1, x: 260, y: 0, hp: 100 };
        const outside = { ...inside, x: 400 };

        runtime.advance(1_500, true, 3, false, gate, [inside]);
        const burnHits = [
            ...runtime.advance(1_500, true, 3, false, gate, [outside]),
            ...runtime.advance(500, true, 3, false, gate, [inside]),
            ...runtime.advance(2_500, true, 3, false, gate, [outside]),
        ].filter((hit) => hit.kind === "burn");

        expect(burnHits).toHaveLength(7);
        expect(burnHits.every((hit) => hit.damage === 7.5)).toBe(true);
    });

    it("stosuje profil Ascended i usuwa burn nieobecnego celu", () => {
        const runtime = new HellfireMoatRuntime();
        const insideAscended = { id: 1, x: 295, y: 0, hp: 100 };

        expect(runtime.advance(500, true, 3, true, gate, [insideAscended])).toEqual([
            expect.objectContaining({ damage: 19, kind: "moat" }),
        ]);
        runtime.advance(500, true, 3, true, gate, []);
        expect(runtime.advance(500, true, 3, true, gate, [{ ...insideAscended, x: 500 }])).toEqual([]);
    });

    it("traktuje Gabriela jako legalny cel i nie wymaga celu sojuszniczego w wejściu runtime'u", () => {
        const runtime = new HellfireMoatRuntime();
        const gabriel = { id: 0, x: 240, y: 0, hp: 2_800 };

        expect(runtime.advance(500, true, 1, false, gate, [gabriel])).toEqual([
            expect.objectContaining({ targetId: 0, damage: 6, kind: "moat" }),
        ]);
    });
});
