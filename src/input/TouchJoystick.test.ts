import { describe, expect, it } from "vitest";

import {
    isTouchJoystickEnabled,
    shouldResetTouchJoystick,
    shouldSuppressJoystickAfterUpgradeChoice,
} from "./TouchJoystick";

describe("joystick dotykowy podczas level-upu", () => {
    it("jest aktywny w grze i wyłączony, gdy widoczna jest oferta", () => {
        expect(isTouchJoystickEnabled(0)).toBe(true);
        expect(isTouchJoystickEnabled(1)).toBe(false);
        expect(isTouchJoystickEnabled(3)).toBe(false);
        expect(shouldResetTouchJoystick(3)).toBe(true);
        expect(shouldResetTouchJoystick(0)).toBe(false);
    });

    it("po wyborze klawiaturą lub gamepadem od razu przyjmuje pierwszy gest dotykowy", () => {
        expect(isTouchJoystickEnabled(0, shouldSuppressJoystickAfterUpgradeChoice("keyboard"))).toBe(true);
        expect(isTouchJoystickEnabled(0, shouldSuppressJoystickAfterUpgradeChoice("gamepad"))).toBe(true);
    });

    it("po wyborze wskaźnikiem czeka tylko do pointerup", () => {
        const suppressed = shouldSuppressJoystickAfterUpgradeChoice("pointer");
        expect(isTouchJoystickEnabled(0, suppressed)).toBe(false);
        expect(isTouchJoystickEnabled(0, false)).toBe(true);
    });
});
