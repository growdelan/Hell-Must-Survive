export const startScreenActions = ["start", "credits"] as const;

export type StartScreenAction = typeof startScreenActions[number];
export type StartScreenView = "main" | "credits" | "exiting";

export interface StartScreenState {
    readonly view: StartScreenView;
    readonly selectedAction: StartScreenAction;
    readonly portraitBlocked: boolean;
}

export interface StartRequestResult {
    readonly state: StartScreenState;
    readonly startRun: boolean;
}

export interface StartScreenGamepadState {
    readonly previous: boolean;
    readonly next: boolean;
    readonly confirm: boolean;
    readonly back: boolean;
}

export interface StartScreenGamepadEdges {
    readonly state: StartScreenGamepadState;
    readonly move?: -1 | 1;
    readonly confirm: boolean;
    readonly back: boolean;
}

export function createStartScreenState(): StartScreenState {
    return {
        view: "main",
        selectedAction: "start",
        portraitBlocked: false,
    };
}

export function selectStartScreenAction(
    state: StartScreenState,
    selectedAction: StartScreenAction,
): StartScreenState {
    return state.view === "main" ? { ...state, selectedAction } : state;
}

export function moveStartScreenSelection(state: StartScreenState, direction: -1 | 1): StartScreenState {
    if (state.view !== "main") {
        return state;
    }
    const currentIndex = startScreenActions.indexOf(state.selectedAction);
    const nextIndex = (currentIndex + direction + startScreenActions.length) % startScreenActions.length;
    return { ...state, selectedAction: startScreenActions[nextIndex]! };
}

export function openStartScreenCredits(state: StartScreenState): StartScreenState {
    return state.view === "main"
        ? { ...state, view: "credits", selectedAction: "credits" }
        : state;
}

export function closeStartScreenCredits(state: StartScreenState): StartScreenState {
    return state.view === "credits"
        ? { ...state, view: "main", selectedAction: "credits" }
        : state;
}

export function requestRunStart(state: StartScreenState, isMobilePortrait: boolean): StartRequestResult {
    if (state.view !== "main") {
        return { state, startRun: false };
    }
    if (isMobilePortrait) {
        return {
            state: { ...state, portraitBlocked: true },
            startRun: false,
        };
    }
    return {
        state: { ...state, view: "exiting", portraitBlocked: false },
        startRun: true,
    };
}

export function reconcileStartScreenOrientation(
    state: StartScreenState,
    isMobilePortrait: boolean,
): StartScreenState {
    return state.portraitBlocked && !isMobilePortrait
        ? { ...state, portraitBlocked: false }
        : state;
}

export function resolveStartScreenGamepadEdges(
    previous: StartScreenGamepadState | undefined,
    current: StartScreenGamepadState,
): StartScreenGamepadEdges {
    if (previous === undefined) {
        return {
            state: current,
            confirm: false,
            back: false,
        };
    }
    const previousPressed = current.previous && !previous.previous;
    const nextPressed = current.next && !previous.next;
    return {
        state: current,
        ...(previousPressed === nextPressed ? {} : { move: previousPressed ? -1 as const : 1 as const }),
        confirm: current.confirm && !previous.confirm,
        back: current.back && !previous.back,
    };
}
