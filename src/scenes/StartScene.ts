import { getKnownSynergyRecipes } from "../progression/SynergyDiscovery";
import { doctrines } from "../crusade/CrusadeDoctrines";
import Phaser from "phaser";
import { gameEvents, registryKeys } from "../gameEvents";
import type { MetaProfileController } from "../meta/MetaProfileController";
import { shouldOpenMetaSmoke } from "../playtest/MetaSmoke";

import { shouldPauseForPortrait, type MobileDeviceSignals } from "../playtest/MobileOrientation";
import { StartScreenOverlay } from "../presentation/StartScreenOverlay";
import {
    closeStartScreenPanel,
    createStartScreenState,
    moveStartScreenSelection,
    moveStartScreenSlide,
    openStartScreenPanel,
    reconcileStartScreenOrientation,
    requestRunStart,
    resolvePrimaryStartAction,
    resolveStartScreenGamepadEdges,
    selectStartScreenAction,
    type StartScreenAction,
    type StartScreenGamepadState,
    type StartScreenPanel,
    type StartScreenState,
} from "../presentation/StartScreenPolicy";

const releasedGamepadState: StartScreenGamepadState = {
    previous: false,
    next: false,
    slidePrevious: false,
    slideNext: false,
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
        const metaProfileController = this.registry.get(registryKeys.metaProfileController) as MetaProfileController;
        if (shouldOpenMetaSmoke(import.meta.env.DEV, window.location.search)) {
            this.scene.start("MetaScene", { returnTo: "start" });
            return;
        }
        this.state = createStartScreenState(
            metaProfileController.getState().profile.completedChallenges.includes("first-formal-result"),
        );
        this.gamepadState = undefined;
        this.cameras.main.setBackgroundColor("#07070a");
        const gameElement = document.getElementById("game");
        if (gameElement === null) {
            throw new Error("Brak kontenera #game dla planszy startowej.");
        }
        this.overlay = new StartScreenOverlay(
            gameElement,
            this.handleAction,
            this.handleReturn,
            this.handleSelectionChanged,
            this.handleSlide,
        );
        const doctrine = doctrines[metaProfileController.getRunSelection(getKnownSynergyRecipes()).doctrine?.id ?? "baseline"];
        this.overlay.setDoctrineDescription(`${doctrine.name} · ${doctrine.description}`);
        this.overlay.render(this.state);
        window.addEventListener("keydown", this.handleKeyDown);
        window.addEventListener("keydown", this.handleFocusNavigation, true);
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
                previous: gamepad.up || gamepad.leftStick.y < -gamepadNavigationThreshold,
                next: gamepad.down || gamepad.leftStick.y > gamepadNavigationThreshold,
                slidePrevious: gamepad.left || gamepad.leftStick.x < -gamepadNavigationThreshold,
                slideNext: gamepad.right || gamepad.leftStick.x > gamepadNavigationThreshold,
                confirm: gamepad.A,
                back: gamepad.B,
            };
        const edges = resolveStartScreenGamepadEdges(this.gamepadState, current, this.state.view);
        this.gamepadState = edges.state;
        if (this.registry.get(registryKeys.settingsOpen)) return;
        if (edges.back) {
            this.closePanel();
            return;
        }
        if (edges.slide !== undefined) {
            this.handleSlide(edges.slide);
        } else if (edges.move !== undefined) {
            this.moveSelection(edges.move);
        }
        if (edges.confirm) {
            this.activateSelectedAction();
        }
    }

    private moveSelection(direction: -1 | 1): void {
        if (this.state.view !== "main") {
            if (this.state.view !== "exiting") this.overlay?.movePanelSelection(direction);
            return;
        }
        this.state = moveStartScreenSelection(this.state, direction);
        this.overlay?.render(this.state);
        if (this.state.view === "main") {
            this.overlay?.focusSelected(this.state.selectedAction);
        }
    }

    private activateSelectedAction(): void {
        if (this.state.view === "main") {
            this.handleAction(this.state.selectedAction);
        } else if (this.state.view !== "exiting") {
            this.overlay?.activatePanelSelection();
        }
    }

    private openPanel(panel: StartScreenPanel): void {
        this.state = openStartScreenPanel(this.state, panel);
        this.overlay?.render(this.state);
        if (this.state.view === panel) this.overlay?.focusReturn();
    }

    private closePanel(): void {
        const previousView = this.state.view;
        this.state = closeStartScreenPanel(this.state);
        this.overlay?.render(this.state);
        if (previousView !== "main" && this.state.view === "main") {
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
        // Odtwarzanie musi ruszyć w obsłudze START, zanim Phaser odroczy zmianę sceny.
        this.game.events.emit(gameEvents.runStartConfirmed);
        const metaProfileController = this.registry.get(registryKeys.metaProfileController) as MetaProfileController;
        this.scene.start("RunScene", { metaSelection: metaProfileController.getRunSelection(getKnownSynergyRecipes()) });
        this.scene.launch("HudScene");
    }

    private isMobilePortrait(): boolean {
        return shouldPauseForPortrait(getMobileDeviceSignals(), window.innerWidth, window.innerHeight);
    }

    private readonly handleAction = (action: StartScreenAction): void => {
        if (action === "start" && resolvePrimaryStartAction(this.state.forgeAvailable) === "run") this.startRun();
        else if (action === "start") this.scene.start("MetaScene", { returnTo: "start" });
        else if (action === "forge") this.scene.start("MetaScene", { returnTo: "start" });
        else if (action === "trials") this.scene.start("MetaScene", { returnTo: "start", initialView: "trials" });
        else this.openPanel(action);
    };
    private readonly handleReturn = (): void => this.closePanel();
    private readonly handleSlide = (direction: -1 | 1): void => {
        this.state = moveStartScreenSlide(this.state, direction);
        this.overlay?.render(this.state);
    };
    private readonly handleSelectionChanged = (action: StartScreenAction): void => {
        this.state = selectStartScreenAction(this.state, action);
        this.overlay?.render(this.state);
    };
    private readonly handleFocusNavigation = (event: KeyboardEvent): void => {
        if (this.registry.get(registryKeys.settingsOpen)) return;
        if (event.key === "Tab" && this.state.view !== "main" && this.state.view !== "exiting") {
            this.overlay?.cyclePanelFocus(event);
        }
    };
    private readonly handleKeyDown = (event: KeyboardEvent): void => {
        if (event.repeat || this.state.view === "exiting") {
            return;
        }
        const target = event.target;
        const panelActive = this.state.view !== "main";
        if (event.key === "Escape") {
            if (panelActive) {
                event.preventDefault();
                this.closePanel();
            }
            return;
        }
        if (target instanceof Element && target.closest(".settings-control") !== null) return;
        const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
        const vertical = event.key === "ArrowUp" || event.key === "ArrowDown";
        if (horizontal && this.state.view === "how-to") {
            event.preventDefault();
            this.handleSlide(event.key === "ArrowLeft" ? -1 : 1);
            return;
        }
        if (vertical && target instanceof Element && target.closest(".start-screen__info-content") !== null) return;
        if (vertical || (horizontal && this.state.view === "main")) {
            event.preventDefault();
            this.moveSelection(event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : 1);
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
        window.removeEventListener("keydown", this.handleFocusNavigation, true);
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
