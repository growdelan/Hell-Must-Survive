import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import { getEnemyImpactFrame, getEnemyImpactScalePlan } from "./EnemyActionVfx";

describe("skalowanie VFX przeciwników", () => {
    it("zachowuje docelową skalę wynikającą z display size zamiast wracać do skali tekstury", () => {
        expect(getEnemyImpactScalePlan(0.25, 0.5)).toEqual({
            startX: 0.175,
            startY: 0.35,
            endX: 0.3375,
            endY: 0.675,
        });
    });

    it("używa grafiki trafienia zamiast smugi lub pocisku dla fizycznych impaktów", () => {
        expect(getEnemyImpactFrame("arrow")).toBe(1);
        expect(getEnemyImpactFrame("charge")).toBe(1);
        expect(getEnemyImpactFrame("siege")).toBe(7);
    });
});
