export function isTouchJoystickEnabled(upgradeCardCount: number): boolean {
    return upgradeCardCount === 0;
}

export function shouldResetTouchJoystick(upgradeCardCount: number): boolean {
    return !isTouchJoystickEnabled(upgradeCardCount);
}
