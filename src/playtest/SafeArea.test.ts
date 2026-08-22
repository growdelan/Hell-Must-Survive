import { describe, expect, it, vi } from "vitest";

import { applySafeAreaVariables, resolveDevelopmentSafeArea } from "./SafeArea";

describe("deweloperska emulacja safe areas", () => {
    it("akceptuje cztery asymetryczne insety wyłącznie w DEV", () => {
        expect(resolveDevelopmentSafeArea(true, "?fakeSafeInsets=17,41,23,29")).toEqual({
            top: 17, right: 41, bottom: 23, left: 29,
        });
        expect(resolveDevelopmentSafeArea(false, "?fakeSafeInsets=17,41,23,29")).toBeUndefined();
        expect(resolveDevelopmentSafeArea(true, "?fakeSafeInsets=17,-1,23,29")).toBeUndefined();
    });

    it("ustawia zmienne przed pomiarem rodzica Phaser", () => {
        const setProperty = vi.fn();
        applySafeAreaVariables({ setProperty } as unknown as CSSStyleDeclaration, { top: 1, right: 2, bottom: 3, left: 4 });

        expect(setProperty.mock.calls).toEqual([
            ["--safe-area-top", "1px"],
            ["--safe-area-right", "2px"],
            ["--safe-area-bottom", "3px"],
            ["--safe-area-left", "4px"],
        ]);
    });
});
