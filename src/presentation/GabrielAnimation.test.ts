import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    GabrielAnimationStateMachine,
    gabrielAnimationFrames,
    gabrielDeathPresentationMs,
    getGabrielAnimationKey,
    shouldDelayGabrielDefeatPresentation,
} from "./GabrielAnimation";

describe("animacja Sir Gabriela", () => {
    it("utrzymuje fazę drugą ponad reakcją na trafienie i kończy śmiercią", () => {
        const machine = new GabrielAnimationStateMachine();

        expect(machine.trigger("phase-two", 1_000, 1_200)).toBe(true);
        expect(machine.trigger("hit", 1_100)).toBe(false);
        expect(machine.resolve(1_500, true)).toBe("phase-two");
        expect(machine.resolve(2_201, true)).toBe("move");
        expect(machine.trigger("death", 2_300)).toBe(true);
        expect(machine.resolve(9_000, true)).toBe("death");
    });

    it("rozróżnia klucze czterech ataków", () => {
        expect(["charge", "wide-strike", "aura", "beam"].map((state) => getGabrielAnimationKey(
            state as "charge" | "wide-strike" | "aura" | "beam",
        ))).toEqual([
            "gabriel-charge-v1", "gabriel-wide-strike-v1", "gabriel-aura-v1", "gabriel-beam-v1",
        ]);
        expect(new Set([
            gabrielAnimationFrames.charge,
            gabrielAnimationFrames["wide-strike"],
            gabrielAnimationFrames.aura,
            gabrielAnimationFrames.beam,
        ].map((frames) => frames.join(","))).size).toBe(4);
    });

    it("opóźnia wynik Gabriela tylko raz, a potem pozwala go sfinalizować", () => {
        expect(gabrielDeathPresentationMs).toBe(620);
        expect(shouldDelayGabrielDefeatPresentation("gabriel-defeated", false, false)).toBe(true);
        expect(shouldDelayGabrielDefeatPresentation("gabriel-defeated", true, false)).toBe(false);
        expect(shouldDelayGabrielDefeatPresentation("gabriel-defeated", false, true)).toBe(false);
        expect(shouldDelayGabrielDefeatPresentation("leviathan-destroyed", false, false)).toBe(false);
    });
});
