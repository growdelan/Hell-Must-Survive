import { howToPlaySlides } from "./StartScreenContent";

export const startScreenActions = ["start", "forge", "trials", "how-to", "about", "credits"] as const;

export type StartScreenAction = typeof startScreenActions[number];
export type StartScreenPanel = Exclude<StartScreenAction, "start" | "forge" | "trials">;
export type StartScreenView = "main" | StartScreenPanel | "exiting";

export interface StartScreenState {
    readonly view: StartScreenView;
    readonly selectedAction: StartScreenAction;
    readonly portraitBlocked: boolean;
    readonly helpSlide: number;
    readonly forgeAvailable: boolean;
}

export interface StartRequestResult {
    readonly state: StartScreenState;
    readonly startRun: boolean;
}

export function resolvePrimaryStartAction(forgeAvailable: boolean): "run" | "forge" {
    return forgeAvailable ? "forge" : "run";
}

export interface StartScreenGamepadState {
    readonly previous: boolean;
    readonly next: boolean;
    readonly slidePrevious: boolean;
    readonly slideNext: boolean;
    readonly confirm: boolean;
    readonly back: boolean;
}

export interface StartScreenGamepadEdges {
    readonly state: StartScreenGamepadState;
    readonly move?: -1 | 1;
    readonly slide?: -1 | 1;
    readonly confirm: boolean;
    readonly back: boolean;
}

export function createStartScreenState(forgeAvailable = false): StartScreenState {
    return {
        view: "main",
        selectedAction: "start",
        portraitBlocked: false,
        helpSlide: 0,
        forgeAvailable,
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
    const availableActions = startScreenActions.filter((action) => (action !== "forge" && action !== "trials") || state.forgeAvailable);
    const currentIndex = availableActions.indexOf(state.selectedAction);
    const nextIndex = (currentIndex + direction + availableActions.length) % availableActions.length;
    return { ...state, selectedAction: availableActions[nextIndex]! };
}

export function openStartScreenPanel(state: StartScreenState, panel: StartScreenPanel): StartScreenState {
    return state.view === "main"
        ? { ...state, view: panel, selectedAction: panel, helpSlide: 0 }
        : state;
}

export function closeStartScreenPanel(state: StartScreenState): StartScreenState {
    return state.view !== "main" && state.view !== "exiting"
        ? { ...state, view: "main", selectedAction: state.view }
        : state;
}

export function moveStartScreenSlide(state: StartScreenState, direction: -1 | 1): StartScreenState {
    return state.view === "how-to"
        ? { ...state, helpSlide: Math.max(0, Math.min(howToPlaySlides.length - 1, state.helpSlide + direction)) }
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
    view: StartScreenView = "main",
): StartScreenGamepadEdges {
    if (previous === undefined) {
        return {
            state: current,
            confirm: false,
            back: false,
        };
    }
    const mainMenu = view === "main";
    // W menu obie osie oznaczają ten sam ruch, również gdy próg przekroczą w różnych klatkach.
    const previousPressed = (current.previous || (mainMenu && current.slidePrevious))
        && !(previous.previous || (mainMenu && previous.slidePrevious));
    const nextPressed = (current.next || (mainMenu && current.slideNext))
        && !(previous.next || (mainMenu && previous.slideNext));
    const slidePreviousPressed = view === "how-to" && current.slidePrevious && !previous.slidePrevious;
    const slideNextPressed = view === "how-to" && current.slideNext && !previous.slideNext;
    return {
        state: current,
        ...(previousPressed === nextPressed ? {} : { move: previousPressed ? -1 as const : 1 as const }),
        ...(slidePreviousPressed === slideNextPressed ? {} : { slide: slidePreviousPressed ? -1 as const : 1 as const }),
        confirm: current.confirm && !previous.confirm,
        back: current.back && !previous.back,
    };
}
