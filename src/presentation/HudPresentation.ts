import type { GateWarningPayload, RunSnapshotPayload } from "../gameEvents";

export const choiceExitAnimationMs = 180;

export interface ChoiceExitPlan {
    readonly selected: boolean;
    readonly yOffset: number;
    readonly scaleMultiplier: number;
}

export interface HudReactions {
    readonly leviathanHp: boolean;
    readonly gateHp: boolean;
    readonly souls: boolean;
    readonly level: boolean;
    readonly phase: boolean;
    readonly corruption: boolean;
}

export function getHudReactions(
    previous: RunSnapshotPayload | undefined,
    current: RunSnapshotPayload,
): HudReactions {
    if (previous === undefined) {
        return {
            leviathanHp: false,
            gateHp: false,
            souls: false,
            level: false,
            phase: false,
            corruption: false,
        };
    }
    return {
        leviathanHp: current.leviathanHp !== previous.leviathanHp,
        gateHp: current.gateHp !== previous.gateHp,
        souls: current.souls !== previous.souls,
        level: current.level !== previous.level,
        phase: current.crusadePhaseName !== previous.crusadePhaseName,
        corruption: current.corruption.currentCoverage !== previous.corruption.currentCoverage
            || current.corruption.stage !== previous.corruption.stage,
    };
}

export function getChoiceExitPlan(objectIndex: number, selectedCardIndex: number): ChoiceExitPlan {
    const selectedStart = 1 + selectedCardIndex * 3;
    const selected = objectIndex >= selectedStart && objectIndex < selectedStart + 3;
    return selected
        ? { selected: true, yOffset: -12, scaleMultiplier: 1.04 }
        : { selected: false, yOffset: 12, scaleMultiplier: 0.98 };
}

export function shouldAnimateGateWarning(payload: GateWarningPayload, warningAlreadyActive: boolean): boolean {
    return (payload.thresholds?.length ?? 0) > 0 || (payload.underAttack === true && !warningAlreadyActive);
}
