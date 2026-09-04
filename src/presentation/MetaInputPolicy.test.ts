import { describe, expect, it } from "vitest";

import { resolveMetaGamepadAction, type MetaGamepadState } from "./MetaInputPolicy";

const released: MetaGamepadState = { up: false, down: false, confirm: false, back: false };

describe("wejście gamepada Kuźni", () => {
    it("traktuje stan wejściowy jako bazowy i reaguje wyłącznie na nowe krawędzie", () => {
        const held = { ...released, confirm: true };
        expect(resolveMetaGamepadAction(undefined, held)).toBeUndefined();
        expect(resolveMetaGamepadAction(held, held)).toBeUndefined();
        expect(resolveMetaGamepadAction(released, held)).toBe("confirm");
    });

    it("nadaje powrotowi priorytet nad potwierdzeniem w tej samej klatce", () => {
        expect(resolveMetaGamepadAction(released, { ...released, confirm: true, back: true })).toBe("back");
    });
});
