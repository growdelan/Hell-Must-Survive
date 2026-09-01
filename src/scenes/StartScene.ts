import Phaser from "phaser";

import { shouldPauseForPortrait, type MobileDeviceSignals } from "../playtest/MobileOrientation";
import { StartScreenOverlay } from "../presentation/StartScreenOverlay";
import {
    closeStartScreenCredits,
    createStartScreenState,
    moveStartScreenSelection,
    openStartScreenCredits,
    reconcileStartScreenOrientation,
    requestRunStart,
    resolveStartScreenGamepadEdges,
    selectStartScreenAction,
    type StartScreenAction,
    type StartScreenGamepadState,
    type StartScreenState,
} from "../presentation/StartScreenPolicy";

const releasedGamepadState: StartScreenGamepadState = {
    previous: false,
    next: false,
    confirm: false,
    back: false,
};
const gamepadNavigationThreshold = 0.55;

export class StartScene extends Phaser.Scene {
    private state: StartScreenState = createStartScreenState();
    private overlay: StartScreenOverlay | undefined;
    private gamepadState: StartScreenGamepadState | undefined;

    public constructor() {
        super("StartScene");
    }

    public create(): void {
        this.state = createStartScreenState();
        this.gamepadState = undefined;
        this.cameras.main.setBackgroundColor("#07070a");
        const gameElement = document.getElementById("game");
        if (gameElement === null) {
            throw new Error("Brak kontenera #game dla planszy startowej.");
        }
        this.overlay = new StartScreenOverlay(
            gameElement,
            this.handleStart,
            this.handleCredits,
            this.handleReturn,
            this.handleSelectionChanged,
        );
        this.overlay.render(this.state);
        window.addEventListener("keydown", this.handleKeyDown);
        window.addEventListener("resize", this.handleOrientationChange);
        window.addEventListener("orientationchange", this.handleOrientationChange);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    }

    public update(): void {
        this.updateGamepad();
    }

    private updateGamepad(): void {
        const gamepad = this.input.gamepad?.getPad(0);
        const current: StartScreenGamepadState = gamepad === null || gamepad === undefined
            ? releasedGamepadState
            : {
                previous: gamepad.up || gamepad.left
                    || gamepad.leftStick.y < -gamepadNavigationThreshold
                    || gamepad.leftStick.x < -gamepadNavigationThreshold,
                next: gamepad.down || gamepad.right
                    || gamepad.leftStick.y > gamepadNavigationThreshold
                    || gamepad.leftStick.x > gamepadNavigationThreshold,
                confirm: gamepad.A,
                back: gamepad.B,
            };
        const edges = resolveStartScreenGamepadEdges(this.gamepadState, current);
        this.gamepadState = edges.state;
        if (edges.back) {
            this.closeCredits();
            return;
        }
        if (edges.move !== undefined) {
            this.moveSelection(edges.move);
        }
        if (edges.confirm) {
            this.activateSelectedAction();
        }
    }

    private moveSelection(direction: -1 | 1): void {
        this.state = moveStartScreenSelection(this.state, direction);
        this.overlay?.render(this.state);
        if (this.state.view === "main") {
            this.overlay?.focusSelected(this.state.selectedAction);
        }
    }

    private activateSelectedAction(): void {
        if (this.state.view === "credits") {
            this.closeCredits();
        } else if (this.state.selectedAction === "credits") {
            this.openCredits();
        } else {
            this.startRun();
        }
    }

    private openCredits(): void {
        this.state = openStartScreenCredits(this.state);
        this.overlay?.render(this.state);
        if (this.state.view === "credits") {
            this.overlay?.focusReturn();
        }
    }

    private closeCredits(): void {
        const previousView = this.state.view;
        this.state = closeStartScreenCredits(this.state);
        this.overlay?.render(this.state);
        if (previousView === "credits" && this.state.view === "main") {
            this.overlay?.focusSelected(this.state.selectedAction);
        }
    }

    private startRun(): void {
        const request = requestRunStart(this.state, this.isMobilePortrait());
        this.state = request.state;
        this.overlay?.render(this.state);
        if (!request.startRun) {
            return;
        }
        this.scene.start("RunScene");
        this.scene.launch("HudScene");
    }

    private isMobilePortrait(): boolean {
        return shouldPauseForPortrait(getMobileDeviceSignals(), window.innerWidth, window.innerHeight);
    }

    private readonly handleStart = (): void => this.startRun();
    private readonly handleCredits = (): void => this.openCredits();
    private readonly handleReturn = (): void => this.closeCredits();
    private readonly handleSelectionChanged = (action: StartScreenAction): void => {
        this.state = selectStartScreenAction(this.state, action);
        this.overlay?.render(this.state);
    };
    private readonly handleKeyDown = (event: KeyboardEvent): void => {
        if (event.repeat || this.state.view === "exiting") {
            return;
        }
        const target = event.target;
        if (target instanceof Element && target.closest(".music-control") !== null) {
            return;
        }
        if (event.key === "Escape") {
            if (this.state.view === "credits") {
                event.preventDefault();
                this.closeCredits();
            }
            return;
        }
        const previous = event.key === "ArrowUp" || event.key === "ArrowLeft";
        const next = event.key === "ArrowDown" || event.key === "ArrowRight";
        if (previous || next) {
            event.preventDefault();
            this.moveSelection(previous ? -1 : 1);
            return;
        }
        if ((event.key === "Enter" || event.key === " ")
            && !(target instanceof Element && target.closest(".start-screen__button") !== null)) {
            event.preventDefault();
            this.activateSelectedAction();
        }
    };
    private readonly handleOrientationChange = (): void => {
        this.state = reconcileStartScreenOrientation(this.state, this.isMobilePortrait());
        this.overlay?.render(this.state);
    };

    private cleanup(): void {
        window.removeEventListener("keydown", this.handleKeyDown);
        window.removeEventListener("resize", this.handleOrientationChange);
        window.removeEventListener("orientationchange", this.handleOrientationChange);
        this.overlay?.destroy();
        this.overlay = undefined;
    }
}

function getMobileDeviceSignals(): MobileDeviceSignals {
    const navigatorWithClientHints = navigator as Navigator & {
        readonly userAgentData?: { readonly mobile?: boolean };
    };
    const userAgentDataMobile = navigatorWithClientHints.userAgentData?.mobile;
    return {
        ...(userAgentDataMobile === undefined ? {} : { userAgentDataMobile }),
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        maxTouchPoints: navigator.maxTouchPoints,
    };
}
