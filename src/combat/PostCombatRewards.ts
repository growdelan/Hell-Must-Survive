export function flushPostCombatRewards<T>(
    rewards: readonly T[],
    runContinues: boolean,
    resolve: (reward: T) => void,
): number {
    if (!runContinues) {
        return 0;
    }
    for (const reward of rewards) {
        resolve(reward);
    }
    return rewards.length;
}
