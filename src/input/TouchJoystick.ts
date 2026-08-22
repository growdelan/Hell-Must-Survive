export type UpgradeChoiceSource = "keyboard" | "gamepad" | "pointer";

export function shouldSuppressJoystickAfterUpgradeChoice(source: UpgradeChoiceSource): boolean {
    return source === "pointer";
}

export function isTouchJoystickEnabled(
    isMobileDevice: boolean,
    choiceCount: number,
    suppressUntilPointerUp = false,
): boolean {
    return isMobileDevice && choiceCount === 0 && !suppressUntilPointerUp;
}

export function shouldResetTouchJoystick(isMobileDevice: boolean, choiceCount: number): boolean {
    return isMobileDevice && !isTouchJoystickEnabled(isMobileDevice, choiceCount);
}
