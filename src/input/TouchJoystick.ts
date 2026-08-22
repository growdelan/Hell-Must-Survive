export type UpgradeChoiceSource = "keyboard" | "gamepad" | "pointer";

export function shouldSuppressJoystickAfterUpgradeChoice(source: UpgradeChoiceSource): boolean {
    return source === "pointer";
}

export function isTouchJoystickEnabled(upgradeCardCount: number, suppressUntilPointerUp = false): boolean {
    return upgradeCardCount === 0 && !suppressUntilPointerUp;
}

export function shouldResetTouchJoystick(upgradeCardCount: number): boolean {
    return !isTouchJoystickEnabled(upgradeCardCount);
}
