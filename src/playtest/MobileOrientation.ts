export interface MobileDeviceSignals {
    readonly userAgentDataMobile?: boolean;
    readonly userAgent: string;
    readonly platform: string;
    readonly maxTouchPoints: number;
}

const mobileUserAgentPattern = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

export function isRecognizedMobileDevice(signals: MobileDeviceSignals): boolean {
    return signals.userAgentDataMobile === true
        || mobileUserAgentPattern.test(signals.userAgent)
        || (signals.platform === "MacIntel" && signals.maxTouchPoints > 1);
}

export function shouldPauseForPortrait(
    signals: MobileDeviceSignals,
    viewportWidth: number,
    viewportHeight: number,
): boolean {
    return isRecognizedMobileDevice(signals) && viewportHeight > viewportWidth;
}
