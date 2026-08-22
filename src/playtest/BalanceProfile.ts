export const playtestBalanceProfile = {
    incomingLeviathanDamageMultiplier: 0.16,
    incomingGateDamageMultiplier: 0.22,
} as const;

export function scaleIncomingDamage(damage: number, multiplier: number): number {
    if (!Number.isFinite(damage) || damage <= 0 || !Number.isFinite(multiplier) || multiplier <= 0) {
        return 0;
    }
    return damage * Math.min(1, multiplier);
}
