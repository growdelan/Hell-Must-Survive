import { describe, expect, it } from "vitest";

import { InputVectorMixer, normalizeInputVector } from "./InputVector";

describe("normalizeInputVector", () => {
    it("ogranicza długość ruchu po przekątnej do jedności", () => {
        const vector = normalizeInputVector(1, 1);

        expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(1);
        expect(vector.x).toBeCloseTo(Math.SQRT1_2);
        expect(vector.y).toBeCloseTo(Math.SQRT1_2);
    });

    it("nie wzmacnia krótkiego wychylenia analoga", () => {
        expect(normalizeInputVector(0.2, -0.3)).toEqual({ x: 0.2, y: -0.3 });
    });
});

describe("InputVectorMixer", () => {
    it("przełącza się na ostatnio zmienione aktywne urządzenie", () => {
        const mixer = new InputVectorMixer();

        mixer.updateSource("keyboard", 1, 0);
        expect(mixer.getVector()).toMatchObject({ source: "keyboard", x: 1 });

        mixer.updateSource("gamepad", 0, -1);
        expect(mixer.getVector()).toMatchObject({ source: "gamepad", y: -1 });

        mixer.updateSource("touch", -0.5, 0.25);
        expect(mixer.getVector()).toMatchObject({ source: "touch", x: -0.5, y: 0.25 });
    });

    it("wraca do nadal trzymanego źródła po zwolnieniu bieżącego", () => {
        const mixer = new InputVectorMixer();

        mixer.updateSource("keyboard", 1, 0);
        mixer.updateSource("gamepad", 0, 1);
        mixer.updateSource("gamepad", 0, 0);

        expect(mixer.getVector()).toMatchObject({ source: "keyboard", x: 1, y: 0 });
    });
});
