import Phaser from "phaser";

import { registryKeys } from "../gameEvents";
import type { LossReason, RunResult } from "../run/RunSession";
import { getRunResultLines } from "../presentation/RunResultPresentation";

const lossLabels: Record<LossReason, string> = {
    "leviathan-destroyed": "LEWIATAN ZOSTAŁ POKONANY",
    "gate-destroyed": "WROTA PIEKŁA UPADŁY",
};

export class ResultScene extends Phaser.Scene {
    private result!: RunResult;
    private gamepadConfirmWasDown = false;

    public constructor() {
        super("ResultScene");
    }

    public init(data: { readonly result: RunResult }): void {
        this.result = data.result;
    }

    public create(): void {
        this.cameras.main.setBackgroundColor("#10090e");
        const won = this.result.outcome === "won";
        this.add.text(640, 105, won ? "PIEKŁO OCALAŁO" : "RUN PRZEGRANY", {
            color: won ? "#f0b95d" : "#e85d4a",
            fontFamily: "system-ui, sans-serif",
            fontSize: "54px",
            fontStyle: "bold",
        }).setOrigin(0.5);
        this.add.text(
            640,
            285,
            `${won ? "SIR GABRIEL ZOSTAŁ POKONANY" : lossLabels[this.result.reason as LossReason]}\n\n${getRunResultLines(this.result).join("\n")}`,
            {
                align: "center",
                color: "#eadde7",
                fontFamily: "system-ui, sans-serif",
                fontSize: "20px",
                lineSpacing: 8,
                wordWrap: { width: 1080 },
            },
        ).setOrigin(0.5);

        const button = this.add.rectangle(640, 600, 300, 76, 0x9f2f37, 1)
            .setStrokeStyle(3, 0xf0b95d)
            .setInteractive({ useHandCursor: true });
        this.add.text(640, 600, "RUN AGAIN", {
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            fontSize: "28px",
            fontStyle: "bold",
        }).setOrigin(0.5);

        button.on(Phaser.Input.Events.POINTER_DOWN, this.startFreshRun, this);
        this.input.keyboard?.once("keydown-ENTER", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-SPACE", this.startFreshRun, this);
    }

    public update(): void {
        const confirmDown = this.input.gamepad?.getPad(0)?.A ?? false;
        if (confirmDown && !this.gamepadConfirmWasDown) {
            this.startFreshRun();
        }
        this.gamepadConfirmWasDown = confirmDown;
    }

    private startFreshRun(): void {
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.runSnapshot);
        this.registry.remove(registryKeys.upgradeOffer);
        this.scene.start("RunScene");
        this.scene.launch("HudScene");
    }

}
