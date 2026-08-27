export interface RunBalanceProfile {
    readonly soulsRewardMultiplier: number;
    readonly firstLevelSouls: number;
    readonly levelSoulGrowth: number;
    readonly incomingLeviathanDamageMultiplier: number;
    readonly incomingGateDamageMultiplier: number;
}

export const playtestBalanceProfile: RunBalanceProfile = Object.freeze({
    soulsRewardMultiplier: 0.20,
    firstLevelSouls: 65,
    levelSoulGrowth: 28,
    incomingLeviathanDamageMultiplier: 0.16,
    incomingGateDamageMultiplier: 0.22,
});

export function scaleSoulsReward(baseSouls: number, multiplier: number): number {
    if (!Number.isFinite(baseSouls) || baseSouls <= 0 || !Number.isFinite(multiplier) || multiplier <= 0) {
        return 0;
    }
    return Math.max(1, Math.floor(baseSouls * multiplier));
}

export function scaleIncomingDamage(damage: number, multiplier: number): number {
    if (!Number.isFinite(damage) || damage <= 0 || !Number.isFinite(multiplier) || multiplier <= 0) {
        return 0;
    }
    return damage * Math.min(1, multiplier);
}
