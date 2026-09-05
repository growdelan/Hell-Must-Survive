import type { PauseReason } from "../run/PauseReasons";

export function isChoiceModalBlocked(
    reasons: readonly PauseReason[],
    choiceReason: "gateDraft" | "levelUp" | "corruptionChoice" | undefined,
): boolean {
    return choiceReason !== undefined && reasons.some((reason) =>
        reason !== choiceReason && !(reason === "gateDraft" && choiceReason !== "gateDraft"));
}

export function shouldShowPauseMessage(
    reasons: readonly PauseReason[],
    choiceReason: "gateDraft" | "levelUp" | "corruptionChoice" | undefined,
): boolean {
    return reasons.length > 0 && (choiceReason === undefined || isChoiceModalBlocked(reasons, choiceReason));
}

export interface ChoiceGamepadState {
    readonly left: boolean;
    readonly right: boolean;
    readonly confirm: boolean;
}

export interface ChoiceGamepadEdges {
    readonly state: ChoiceGamepadState;
    readonly move?: -1 | 1;
    readonly confirm: boolean;
}

export function resolveChoiceGamepadEdges(
    previous: ChoiceGamepadState,
    current: ChoiceGamepadState,
    blocked: boolean,
): ChoiceGamepadEdges {
    return {
        state: current,
        ...(blocked || current.left === current.right
            ? {}
            : current.left && !previous.left ? { move: -1 as const }
                : current.right && !previous.right ? { move: 1 as const } : {}),
        confirm: !blocked && current.confirm && !previous.confirm,
    };
}
