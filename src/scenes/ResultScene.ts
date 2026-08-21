import Phaser from "phaser";

import { registryKeys } from "../gameEvents";
import type { LossReason, RunResult } from "../run/RunSession";

const lossLabels: Record<LossReason, string> = {
    "leviathan-destroyed": "LEWIATAN ZOSTAŁ POKONANY",
    "gate-destroyed": "WROTA PIEKŁA UPADŁY",
};

export class ResultScene extends Phaser.Scene {
    private result!: RunResult;

    public constructor() {
        super("ResultScene");
    }

    public init(data: { readonly result: RunResult }): void {
        this.result = data.result;
    }

    public create(): void {
        this.cameras.main.setBackgroundColor("#10090e");
        this.add.text(640, 190, "RUN PRZEGRANY", {
            color: "#e85d4a",
            fontFamily: "system-ui, sans-serif",
            fontSize: "54px",
            fontStyle: "bold",
        }).setOrigin(0.5);
        this.add.text(
            640,
            300,
            `${lossLabels[this.result.reason]}\n\nCzas: ${this.formatTime(this.result.activeTimeMs)}   •   Pokonani: ${this.result.enemiesDefeated}`,
            {
                align: "center",
                color: "#eadde7",
                fontFamily: "system-ui, sans-serif",
                fontSize: "25px",
                lineSpacing: 10,
            },
        ).setOrigin(0.5);

        const button = this.add.rectangle(640, 470, 300, 76, 0x9f2f37, 1)
            .setStrokeStyle(3, 0xf0b95d)
            .setInteractive({ useHandCursor: true });
        this.add.text(640, 470, "RUN AGAIN", {
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            fontSize: "28px",
            fontStyle: "bold",
        }).setOrigin(0.5);

        button.on(Phaser.Input.Events.POINTER_DOWN, this.startFreshRun, this);
        this.input.keyboard?.once("keydown-ENTER", this.startFreshRun, this);
    }

    private startFreshRun(): void {
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.runSnapshot);
        this.scene.start("RunScene");
        this.scene.launch("HudScene");
    }

    private formatTime(milliseconds: number): string {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
        const seconds = (totalSeconds % 60).toString().padStart(2, "0");
        return `${minutes}:${seconds}`;
    }
}
