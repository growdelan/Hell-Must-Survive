import { getKnownSynergyRecipes } from "../progression/SynergyDiscovery";
import Phaser from "phaser";

import { gameEvents, registryKeys } from "../gameEvents";
import type { AwakensVariantId, PactId } from "../meta/MetaIdentifiers";
import type { MetaProfileController } from "../meta/MetaProfileController";
import { MetaOverlay } from "../presentation/MetaOverlay";
import { resolveMetaGamepadAction, type MetaGamepadState } from "../presentation/MetaInputPolicy";
import type { UpgradePath } from "../progression/Upgrades";
import type { RunResult } from "../run/RunSession";
import type { AuraCosmeticId } from "../meta/Mastery";

interface MetaSceneData {
    readonly initialView?: "awakens" | "trials";
    readonly returnTo?: "start" | "result";
    readonly result?: RunResult;
}

export class MetaScene extends Phaser.Scene {
    private overlay: MetaOverlay | undefined;
    private initialView: "awakens" | "trials" = "awakens";
    private controller!: MetaProfileController;
    private returnTo: "start" | "result" = "start";
    private result: RunResult | undefined;
    private confirmingReset = false;
    private previousPad: MetaGamepadState | undefined;
    private exiting = false;

    public constructor() {
        super("MetaScene");
    }

    public init(data: MetaSceneData): void {
        this.initialView = data.initialView ?? "awakens";
        this.returnTo = data.returnTo ?? "start";
        this.result = data.result;
    }

    public create(): void {
        this.previousPad = undefined;
        this.exiting = false;
        this.confirmingReset = false;
        this.controller = this.registry.get(registryKeys.metaProfileController) as MetaProfileController;
        const gameElement = document.getElementById("game");
        if (gameElement === null) throw new Error("Brak kontenera #game dla Kuźni.");
        this.overlay = new MetaOverlay(gameElement, {
            setTrialTitle: id => {
                const status = this.controller.setTrialTitle(id);
                this.overlay?.render(this.controller.getState(), status === "selected" ? "Tytuł zapisany."
                    : status === "locked" ? "Najpierw zdobądź ten tytuł." : "Nie udało się zapisać tytułu — wyposażenie bez zmian.");
            },
            setTrial: trial => {
                const status = this.controller.setTrial(trial, getKnownSynergyRecipes());
                this.overlay?.render(this.controller.getState(), status === "selected" ? "Wybór próby zapisany."
                    : status === "locked" ? "Próba niedostępna." : "Nie udało się zapisać wyboru próby.");
            },
            purchase: this.purchase,
            equip: this.equip,
            setPactRank: this.setPactRank,
            setCosmetic: this.setCosmetic,
            setDoctrine: id => {
                const status = this.controller.setDoctrine(id, getKnownSynergyRecipes());
                this.overlay?.render(this.controller.getState(), status === "selected" ? this.controller.getState().profile.lastRunSelection.trialWarning ?? "Doktryna zapisana. START rozpocznie nowy run."
                    : status === "locked" ? "Najpierw wygraj podstawową krucjatę." : "Nie udało się zapisać doktryny.");
            },
            start: this.startRun,
            back: this.goBack,
            requestReset: this.requestReset,
            cancelReset: this.cancelReset,
            confirmReset: this.confirmReset,
        }, this.initialView);
        this.overlay.render(this.controller.getState());
        window.addEventListener("keydown", this.handleKeyDown);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    }

    public update(): void {
        const pad = this.input.gamepad?.getPad(0);
        const current = {
            up: Boolean(pad?.up || (pad?.leftStick.y ?? 0) < -0.55),
            down: Boolean(pad?.down || (pad?.leftStick.y ?? 0) > 0.55),
            confirm: pad?.A ?? false,
            back: pad?.B ?? false,
        };
        const action = resolveMetaGamepadAction(this.previousPad, current);
        this.previousPad = current;
        if (this.registry.get(registryKeys.settingsOpen)) return;
        if (action === "back") {
            if (this.confirmingReset) this.cancelReset();
            else this.goBack();
            return;
        }
        if (action === "previous") this.overlay?.moveFocus(-1);
        else if (action === "next") this.overlay?.moveFocus(1);
        else if (action === "confirm") this.overlay?.activateFocused();
    }

    private readonly purchase = (id: AwakensVariantId): void => {
        const status = this.controller.purchaseVariant(id);
        const messages = {
            purchased: "Wariant kupiony. Wyposaż go osobno, gdy będziesz gotowy.",
            "already-owned": "Ten wariant jest już kupiony.",
            locked: "Najpierw spełnij wymaganie ścieżki.",
            "insufficient-ember": "Za mało Żaru na ten zakup.",
            unknown: "Nieznany wariant.",
            "save-failed": "Nie udało się zapisać zakupu.",
        } as const;
        this.overlay?.render(this.controller.getState(), messages[status]);
    };

    private readonly equip = (path: UpgradePath, id: AwakensVariantId): void => {
        const status = this.controller.equipVariant(path, id);
        const messages = {
            equipped: "Loadout zapisany dla następnego nowego runu.",
            "not-owned": "Najpierw kup ten wariant.",
            "wrong-path": "Wariant nie należy do tej ścieżki.",
            "save-failed": "Nie udało się zapisać loadoutu.",
        } as const;
        this.overlay?.render(this.controller.getState(), messages[status]);
    };

    private readonly setPactRank = (id: PactId, rank: number): void => {
        const status = this.controller.setPactRank(id, rank);
        const messages = {
            selected: "Konfiguracja Paktów została zapisana dla następnego runu.",
            locked: "Ta ranga Paktu nie jest jeszcze odblokowana.",
            unsupported: "Ten Pakt nie jest obsługiwany w wybranym Kręgu.",
            invalid: "Nieprawidłowa ranga Paktu.",
            "save-failed": "Nie udało się zapisać konfiguracji Paktów.",
        } as const;
        this.overlay?.render(this.controller.getState(), messages[status]);
    };

    private readonly setCosmetic = (id?: AuraCosmeticId): void => {
        const status = this.controller.setCosmetic(id);
        this.overlay?.render(this.controller.getState(), status === "selected"
            ? "Kosmetyka została zapisana dla następnego runu."
            : status === "locked" ? "Ta kosmetyka nie jest odblokowana." : "Nie udało się zapisać kosmetyki.");
    };

    private readonly requestReset = (): void => {
        this.confirmingReset = true;
        this.overlay?.render(this.controller.getState(), "", true);
        this.overlay?.focusResetCancel();
    };

    private readonly cancelReset = (): void => {
        this.confirmingReset = false;
        this.overlay?.render(this.controller.getState(), "Reset anulowany.");
    };

    private readonly confirmReset = (): void => {
        const reset = this.controller.reset();
        this.confirmingReset = false;
        this.overlay?.render(this.controller.getState(), reset
            ? "Profil meta został zresetowany. Możesz od razu rozpocząć bazowy run."
            : "Nie udało się zresetować profilu.");
    };

    private readonly startRun = (): void => {
        if (this.exiting) return;
        this.exiting = true;
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.runSnapshot);
        this.registry.remove(registryKeys.upgradeOffer);
        this.registry.remove(registryKeys.corruptionChoice);
        this.game.events.emit(gameEvents.runStartConfirmed);
        this.scene.start("RunScene", { metaSelection: this.controller.getRunSelection(getKnownSynergyRecipes()) });
        this.scene.launch("HudScene");
    };

    private readonly goBack = (): void => {
        if (this.exiting) return;
        this.exiting = true;
        if (this.returnTo === "result" && this.result !== undefined) {
            this.scene.start("ResultScene", { result: this.result });
        } else {
            this.scene.start("StartScene");
        }
    };

    private readonly handleKeyDown = (event: KeyboardEvent): void => {
        if (event.key === "Escape") {
            event.preventDefault();
            if (this.confirmingReset) this.cancelReset();
            else this.goBack();
        } else if (event.key === "Tab" && this.confirmingReset) {
            event.preventDefault();
            this.overlay?.cycleResetFocus(event.shiftKey ? -1 : 1);
        } else if ((event.key === "ArrowUp" || event.key === "ArrowDown")
            && !(event.target instanceof HTMLElement && ["BUTTON", "INPUT"].includes(event.target.tagName))) {
            event.preventDefault();
            this.overlay?.moveFocus(event.key === "ArrowUp" ? -1 : 1);
        }
    };

    private cleanup(): void {
        window.removeEventListener("keydown", this.handleKeyDown);
        this.overlay?.destroy();
        this.overlay = undefined;
    }
}
