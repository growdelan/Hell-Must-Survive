import type { RunSession } from "../run/RunSession";

export function trackLeviathanHealing(
    session: RunSession,
    applyHealing: () => void,
    recordHealing: (amount: number) => void,
): void {
    const beforeHp = session.getSnapshot().leviathanHp;
    applyHealing();
    const healed = session.getSnapshot().leviathanHp - beforeHp;
    if (healed > 0) recordHealing(healed);
}
