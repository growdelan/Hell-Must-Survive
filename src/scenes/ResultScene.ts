import { getKnownSynergyRecipes } from "../progression/SynergyDiscovery";
import Phaser from "phaser";
import { createInfernalFrame, infernalUi } from "../presentation/InfernalUi";

import { registryKeys } from "../gameEvents";
import { attachRunSettlement, type LossReason, type RunResult } from "../run/RunSession";
import {
    getGateRunResultLines,
    getRunResultLines,
    getRunResultDetailsFontSize,
    getRunResultTip,
    getSettlementLines,
    runResultLayout,
} from "../presentation/RunResultPresentation";
import { getGateResultBackgroundTextureKey } from "../presentation/GatePresentation";
import { getRunStartData, type RunRestartAction } from "../presentation/RunRestartPolicy";
import type { MetaProfileController } from "../meta/MetaProfileController";

const lossLabels: Record<LossReason, string> = {
    "leviathan-destroyed": "LEWIATAN ZOSTAŁ POKONANY",
    "gate-destroyed": "WROTA PIEKŁA UPADŁY",
};
const resultExitAnimationMs = 180;

export class ResultScene extends Phaser.Scene {
    private result!: RunResult;
    private gamepadConfirmWasDown = false;
    private gamepadReplayWasDown = false;
    private gamepadForgeWasDown = false;
    private forgeAvailable = false;
    private resultObjects: Phaser.GameObjects.GameObject[] = [];
    private exiting = false;

    public constructor() {
        super("ResultScene");
    }

    public init(data: { readonly result: RunResult }): void {
        this.result = data.result;
    }

    public create(): void {
        const metaProfileController = this.registry.get(registryKeys.metaProfileController) as MetaProfileController;
        if (this.result.settlement === undefined) {
            this.result = attachRunSettlement(this.result, metaProfileController.settle(this.result));
        }
        this.forgeAvailable = metaProfileController.getState().profile.completedChallenges
            .includes("first-formal-result");
        this.gamepadConfirmWasDown = false;
        this.gamepadReplayWasDown = false;
        this.gamepadForgeWasDown = false;
        this.exiting = false;
        this.resultObjects = [];
        this.cameras.main.setBackgroundColor("#100f12");
        const gateBackgroundTextureKey = getGateResultBackgroundTextureKey(this.result.reason);
        if (gateBackgroundTextureKey !== undefined) {
            this.add.image(640, 330, gateBackgroundTextureKey)
                .setDisplaySize(520, 520)
                .setAlpha(0.18);
        }
        const won = this.result.outcome === "won";
        const hasFortifications = getGateRunResultLines(this.result).length > 0;
        if (hasFortifications) {
            this.resultObjects.push(createInfernalFrame(this, 70, 90, 560, 366));
            this.resultObjects.push(createInfernalFrame(this, 650, 90, 560, 366));
        } else {
            this.resultObjects.push(createInfernalFrame(this, 70, 90, 1140, 366));
        }
        this.resultObjects.push(createInfernalFrame(this, 70, 464, 1140, 66));
        const ornament = this.add.graphics().lineStyle(2, infernalUi.bone);
        ornament.lineBetween(190, 60, 365, 60).lineBetween(915, 60, 1090, 60);
        this.resultObjects.push(ornament);
        const title = this.add.text(640, runResultLayout.titleY, won ? "PIEKŁO OCALAŁO" : "PIEKŁO POGRĄŻONE", {
            color: won ? "#f4c780" : "#ff9b88",
            fontFamily: infernalUi.titleFont,
            fontSize: `${runResultLayout.titleFontSize}px`,
            fontStyle: "bold",
        }).setOrigin(0.5);
        this.resultObjects.push(title);
        const gateLines = getGateRunResultLines(this.result);
        const hasGateSummary = gateLines.length > 0;
        const details = this.add.text(
            hasGateSummary ? runResultLayout.mainColumnX : 640,
            runResultLayout.detailsCenterY,
            `${won ? "SIR GABRIEL ZOSTAŁ POKONANY" : lossLabels[this.result.reason as LossReason]}\n\n${getRunResultLines(this.result).join("\n")}`,
            {
                align: hasGateSummary ? "left" : "center",
                color: infernalUi.text,
                fontFamily: infernalUi.bodyFont,
                fontSize: `${getRunResultDetailsFontSize(this.result)}px`,
                lineSpacing: hasGateSummary
                    ? runResultLayout.compactDetailsLineSpacing
                    : runResultLayout.detailsLineSpacing,
                wordWrap: { width: hasGateSummary ? runResultLayout.columnWidth : 1080 },
            },
        ).setOrigin(0.5);
        let detailsFontSize = getRunResultDetailsFontSize(this.result);
        while (details.height > runResultLayout.detailsAvailableHeight && detailsFontSize > 10) {
            details.setFontSize(--detailsFontSize);
        }
        this.resultObjects.push(details);
        if (hasGateSummary) {
            const gateDetails = this.add.text(
                runResultLayout.gateColumnX,
                273,
                gateLines.join("\n"),
                {
                    align: "left",
                    color: "#f3c77d",
                    fontFamily: infernalUi.bodyFont,
                    fontSize: `${runResultLayout.detailsFontSize}px`,
                    lineSpacing: runResultLayout.detailsLineSpacing,
                    wordWrap: { width: runResultLayout.columnWidth },
                },
            ).setOrigin(0.5);
            let gateFontSize = runResultLayout.detailsFontSize;
            while (gateDetails.height > 342 && gateFontSize > 10) gateDetails.setFontSize(--gateFontSize);
            this.resultObjects.push(gateDetails);
        }
        const settlementLines = getSettlementLines(this.result);
        settlementLines.forEach((line, index) => {
            const settlementDetails = this.add.text(
                640,
                runResultLayout.settlementY + (index - (settlementLines.length - 1) / 2) * 20,
                line,
                {
                    align: "center",
                    color: index === 1 ? infernalUi.text : "#f3c77d",
                    fontFamily: infernalUi.bodyFont,
                    fontSize: `${index === 1 ? 18 : runResultLayout.settlementFontSize}px`,
                    fontStyle: "bold",
                    wordWrap: { width: 1080 },
                },
            ).setOrigin(0.5);
            this.resultObjects.push(settlementDetails);
        });
        const tip = this.add.text(640, runResultLayout.tipY, `WSKAZÓWKA: ${getRunResultTip(this.result).text}`, {
            align: "center",
            color: "#f0b95d",
            fontFamily: infernalUi.bodyFont,
            fontSize: "18px",
            fontStyle: "bold",
            wordWrap: { width: 980 },
        }).setOrigin(0.5);
        this.resultObjects.push(tip);

        const freshX = this.forgeAvailable ? 250 : 450;
        const replayX = this.forgeAvailable ? 640 : 830;
        const buttonWidth = this.forgeAvailable ? 300 : 330;
        const freshButton = this.add.rectangle(freshX, 608, buttonWidth, 84, 0x742d23, 1)
            .setStrokeStyle(2, infernalUi.iron)
            .setInteractive({ useHandCursor: true });
        const freshLabel = this.add.text(freshX, 608, "NOWY RUN", {
            color: "#ffffff",
            fontFamily: infernalUi.bodyFont,
            fontSize: "26px",
            fontStyle: "bold",
        }).setOrigin(0.5);
        const replayButton = this.add.rectangle(replayX, 608, buttonWidth, 84, infernalUi.panel, 1)
            .setStrokeStyle(2, infernalUi.iron)
            .setInteractive({ useHandCursor: true });
        const replayLabel = this.add.text(replayX, 608, "POWTÓRZ TEN SEED", {
            color: "#ffffff",
            fontFamily: infernalUi.bodyFont,
            fontSize: "22px",
            fontStyle: "bold",
        }).setOrigin(0.5);

        freshButton.on(Phaser.Input.Events.POINTER_DOWN, this.startFreshRun, this);
        replayButton.on(Phaser.Input.Events.POINTER_DOWN, this.replayRun, this);
        this.input.keyboard?.once("keydown-ENTER", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-SPACE", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-R", this.replayRun, this);
        this.resultObjects.push(freshButton, freshLabel, replayButton, replayLabel);
        if (this.forgeAvailable) {
            const forgeButton = this.add.rectangle(1030, 608, 300, 84, infernalUi.panel, 1)
                .setStrokeStyle(2, infernalUi.iron)
                .setInteractive({ useHandCursor: true });
            const forgeLabel = this.add.text(1030, 608, "KUŹNIA", {
                color: "#ffffff",
                fontFamily: infernalUi.bodyFont,
                fontSize: "24px",
                fontStyle: "bold",
            }).setOrigin(0.5);
            forgeButton.on(Phaser.Input.Events.POINTER_DOWN, this.openForge, this);
            this.input.keyboard?.once("keydown-F", this.openForge, this);
            this.resultObjects.push(forgeButton, forgeLabel);
        }
        for (const object of this.resultObjects) {
            if (!(object instanceof Phaser.GameObjects.Rectangle)) continue;
            object.on(Phaser.Input.Events.POINTER_OVER, () => object.setStrokeStyle(3, infernalUi.focus));
            object.on(Phaser.Input.Events.POINTER_OUT, () => object.setStrokeStyle(2, infernalUi.iron));
        }
        const shortcuts = this.add.text(640, 665,
            this.forgeAvailable ? "ENTER / A · NOWY RUN     R / X · REPLAY     F / Y · KUŹNIA"
                : "ENTER / A · NOWY RUN     R / X · REPLAY", {
                color: infernalUi.muted, fontFamily: infernalUi.bodyFont, fontSize: "16px",
            }).setOrigin(0.5);
        this.resultObjects.push(shortcuts);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        this.resultObjects.forEach((object, index) => {
            const target = object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform
                & Phaser.GameObjects.Components.Alpha;
            const targetY = target.y;
            target.setAlpha(0).setY(targetY + 18);
            this.tweens.add({
                targets: target,
                y: targetY,
                alpha: 1,
                duration: 260,
                delay: Math.min(index * 25, 150),
                ease: "Cubic.Out",
            });
        });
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
        const forgeDown = gamepad?.Y ?? false;
        if (this.forgeAvailable && forgeDown && !this.gamepadForgeWasDown) this.openForge();
        this.gamepadForgeWasDown = forgeDown;
    }

    private startFreshRun(): void {
        this.startRun("fresh");
    }

    private replayRun(): void {
        this.startRun("replay");
    }

    private openForge(): void {
        if (this.exiting || !this.forgeAvailable) return;
        this.exiting = true;
        this.scene.start("MetaScene", { returnTo: "result", result: this.result });
    }

    private startRun(action: RunRestartAction): void {
        if (this.exiting) {
            return;
        }
        this.exiting = true;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            this.completeStartRun(action);
            return;
        }
        for (const object of this.resultObjects) {
            if (object instanceof Phaser.GameObjects.Rectangle) object.disableInteractive();
            const target = object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform
                & Phaser.GameObjects.Components.Alpha;
            this.tweens.killTweensOf(target);
            this.tweens.add({
                targets: target,
                y: target.y - 14,
                alpha: 0,
                duration: resultExitAnimationMs,
                ease: "Cubic.In",
            });
        }
        this.time.delayedCall(resultExitAnimationMs, () => this.completeStartRun(action));
    }

    private completeStartRun(action: RunRestartAction): void {
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.runSnapshot);
        this.registry.remove(registryKeys.upgradeOffer);
        this.registry.remove(registryKeys.corruptionChoice);
        const metaProfileController = this.registry.get(registryKeys.metaProfileController) as MetaProfileController;
        this.scene.start("RunScene", getRunStartData(
            action,
            this.result.seed,
            metaProfileController.getRunSelection(getKnownSynergyRecipes()),
            this.result.metaConfig,
        ));
        this.scene.launch("HudScene");
    }

}
