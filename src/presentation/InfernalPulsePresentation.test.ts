import { describe, expect, it } from "vitest";

import { getInfernalPulseVisualGeometry } from "./InfernalPulsePresentation";

describe("Infernal Pulse presentation", () => {
    it("rozszerza obrys Wrót o pełny zasięg i zaokrągla narożniki tym samym dystansem", () => {
        const gate = { x: 500, y: 400, width: 300, height: 200 };

        expect(getInfernalPulseVisualGeometry(gate, 70, 0)).toEqual({
            x: 350,
            y: 300,
            width: 300,
            height: 200,
            cornerRadius: 0,
        });
        expect(getInfernalPulseVisualGeometry(gate, 70, 1)).toEqual({
            x: 280,
            y: 230,
            width: 440,
            height: 340,
            cornerRadius: 70,
        });
    });
});
