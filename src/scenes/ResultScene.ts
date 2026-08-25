import Phaser from "phaser";

import { registryKeys } from "../gameEvents";
import type { LossReason, RunResult } from "../run/RunSession";
import {
    getGateRunResultLines,
    getRunResultLines,
    getRunResultTip,
    runResultLayout,
} from "../presentation/RunResultPresentation";
import { getRunStartData, type RunRestartAction } from "../presentation/RunRestartPolicy";

const lossLabels: Record<LossReason, string> = {
    "leviathan-destroyed": "LEWIATAN ZOSTAŁ POKONANY",
    "gate-destroyed": "WROTA PIEKŁA UPADŁY",
};

export class ResultScene extends Phaser.Scene {
    private result!: RunResult;
    private gamepadConfirmWasDown = false;
    private gamepadReplayWasDown = false;

    public constructor() {
        super("ResultScene");
    }

    public init(data: { readonly result: RunResult }): void {
        this.result = data.result;
    }

    public create(): void {
        this.cameras.main.setBackgroundColor("#10090e");
        const won = this.result.outcome === "won";
        this.add.text(640, runResultLayout.titleY, won ? "PIEKŁO OCALAŁO" : "RUN PRZEGRANY", {
            color: won ? "#f0b95d" : "#e85d4a",
            fontFamily: "system-ui, sans-serif",
            fontSize: `${runResultLayout.titleFontSize}px`,
            fontStyle: "bold",
        }).setOrigin(0.5);
        const gateLines = getGateRunResultLines(this.result);
        const hasGateSummary = gateLines.length > 0;
        this.add.text(
            hasGateSummary ? runResultLayout.mainColumnX : 640,
            runResultLayout.detailsCenterY,
            `${won ? "SIR GABRIEL ZOSTAŁ POKONANY" : lossLabels[this.result.reason as LossReason]}\n\n${getRunResultLines(this.result).join("\n")}`,
            {
                align: hasGateSummary ? "left" : "center",
                color: "#eadde7",
                fontFamily: "system-ui, sans-serif",
                fontSize: `${hasGateSummary
                    ? runResultLayout.compactDetailsFontSize
                    : runResultLayout.detailsFontSize}px`,
                lineSpacing: hasGateSummary
                    ? runResultLayout.compactDetailsLineSpacing
                    : runResultLayout.detailsLineSpacing,
                wordWrap: { width: hasGateSummary ? runResultLayout.columnWidth : 1080 },
            },
        ).setOrigin(0.5);
        if (hasGateSummary) {
            this.add.text(
                runResultLayout.gateColumnX,
                runResultLayout.detailsCenterY,
                gateLines.join("\n"),
                {
                    align: "left",
                    color: "#f3c77d",
                    fontFamily: "system-ui, sans-serif",
                    fontSize: `${runResultLayout.detailsFontSize}px`,
                    lineSpacing: runResultLayout.detailsLineSpacing,
                    wordWrap: { width: runResultLayout.columnWidth },
                },
            ).setOrigin(0.5);
        }
        this.add.text(640, runResultLayout.tipY, `WSKAZÓWKA: ${getRunResultTip(this.result).text}`, {
            align: "center",
            color: "#f0b95d",
            fontFamily: "system-ui, sans-serif",
            fontSize: "18px",
            fontStyle: "bold",
            wordWrap: { width: 980 },
        }).setOrigin(0.5);

        const freshButton = this.add.rectangle(450, 600, 330, 76, 0x9f2f37, 1)
            .setStrokeStyle(3, 0xf0b95d)
            .setInteractive({ useHandCursor: true });
        this.add.text(450, 600, "NOWY RUN", {
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            fontSize: "26px",
            fontStyle: "bold",
        }).setOrigin(0.5);
        const replayButton = this.add.rectangle(830, 600, 330, 76, 0x4b294d, 1)
            .setStrokeStyle(3, 0xf0b95d)
            .setInteractive({ useHandCursor: true });
        this.add.text(830, 600, "POWTÓRZ TEN SEED", {
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            fontSize: "22px",
            fontStyle: "bold",
        }).setOrigin(0.5);

        freshButton.on(Phaser.Input.Events.POINTER_DOWN, this.startFreshRun, this);
        replayButton.on(Phaser.Input.Events.POINTER_DOWN, this.replayRun, this);
        this.input.keyboard?.once("keydown-ENTER", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-SPACE", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-R", this.replayRun, this);
    }

    public update(): void {
        const gamepad = this.input.gamepad?.getPad(0);
        const confirmDown = gamepad?.A ?? false;
        if (confirmDown && !this.gamepadConfirmWasDown) {
            this.startFreshRun();
        }
        const replayDown = gamepad?.X ?? false;
        if (replayDown && !this.gamepadReplayWasDown) {
            this.replayRun();
        }
        this.gamepadConfirmWasDown = confirmDown;
        this.gamepadReplayWasDown = replayDown;
    }

    private startFreshRun(): void {
        this.startRun("fresh");
    }

    private replayRun(): void {
        this.startRun("replay");
    }

    private startRun(action: RunRestartAction): void {
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.runSnapshot);
        this.registry.remove(registryKeys.upgradeOffer);
        this.registry.remove(registryKeys.corruptionChoice);
        this.scene.start("RunScene", getRunStartData(action, this.result.seed));
        this.scene.launch("HudScene");
    }

}
