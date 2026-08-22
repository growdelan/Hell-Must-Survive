import { describe, expect, it } from "vitest";

import { isRecognizedMobileDevice, shouldPauseForPortrait, type MobileDeviceSignals } from "./MobileOrientation";

const desktop: MobileDeviceSignals = {
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
    platform: "MacIntel",
    maxTouchPoints: 0,
};

describe("polityka orientacji mobile", () => {
    it("nie blokuje pionowego ani wąskiego okna desktopowego", () => {
        expect(shouldPauseForPortrait(desktop, 600, 900)).toBe(false);
        expect(shouldPauseForPortrait(desktop, 320, 700)).toBe(false);
    });

    it("nie uznaje samego ekranu dotykowego za telefon", () => {
        expect(shouldPauseForPortrait({ ...desktop, platform: "Win32", maxTouchPoints: 10 }, 600, 900)).toBe(false);
    });

    it.each([
        [{ ...desktop, userAgentDataMobile: true }, "Client Hint"],
        [{ ...desktop, userAgent: "Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile" }, "Android"],
        [{ ...desktop, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, "iPhone"],
        [{ ...desktop, platform: "MacIntel", maxTouchPoints: 5 }, "iPadOS"],
    ])("rozpoznaje mobile przez %s", (signals) => {
        expect(isRecognizedMobileDevice(signals)).toBe(true);
        expect(shouldPauseForPortrait(signals, 600, 900)).toBe(true);
        expect(shouldPauseForPortrait(signals, 900, 600)).toBe(false);
    });
});
