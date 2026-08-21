import { describe, expect, it } from "vitest";

import { isTouchJoystickEnabled, shouldResetTouchJoystick } from "./TouchJoystick";

describe("joystick dotykowy podczas level-upu", () => {
    it("jest aktywny w grze i wyłączony, gdy widoczna jest oferta", () => {
        expect(isTouchJoystickEnabled(0)).toBe(true);
        expect(isTouchJoystickEnabled(1)).toBe(false);
        expect(isTouchJoystickEnabled(3)).toBe(false);
        expect(shouldResetTouchJoystick(3)).toBe(true);
        expect(shouldResetTouchJoystick(0)).toBe(false);
    });
});
