import { describe, expect, it } from "vitest";

import {
    isTouchJoystickEnabled,
    shouldResetTouchJoystick,
    shouldSuppressJoystickAfterUpgradeChoice,
} from "./TouchJoystick";

describe("joystick dotykowy podczas level-upu", () => {
    it("jest dostępny wyłącznie na rozpoznanym urządzeniu mobilnym", () => {
        expect(isTouchJoystickEnabled(true, 0)).toBe(true);
        expect(isTouchJoystickEnabled(false, 0)).toBe(false);
        expect(shouldResetTouchJoystick(false, 3)).toBe(false);
    });

    it("jest aktywny w grze i wyłączony, gdy widoczny jest ekran wyboru", () => {
        expect(isTouchJoystickEnabled(true, 1)).toBe(false);
        expect(isTouchJoystickEnabled(true, 3)).toBe(false);
        expect(shouldResetTouchJoystick(true, 3)).toBe(true);
        expect(shouldResetTouchJoystick(true, 0)).toBe(false);
    });

    it("po wyborze klawiaturą lub gamepadem od razu przyjmuje pierwszy gest dotykowy", () => {
        expect(isTouchJoystickEnabled(true, 0, shouldSuppressJoystickAfterUpgradeChoice("keyboard"))).toBe(true);
        expect(isTouchJoystickEnabled(true, 0, shouldSuppressJoystickAfterUpgradeChoice("gamepad"))).toBe(true);
    });

    it("po wyborze wskaźnikiem czeka tylko do pointerup", () => {
        const suppressed = shouldSuppressJoystickAfterUpgradeChoice("pointer");
        expect(isTouchJoystickEnabled(true, 0, suppressed)).toBe(false);
        expect(isTouchJoystickEnabled(true, 0, false)).toBe(true);
    });
});
