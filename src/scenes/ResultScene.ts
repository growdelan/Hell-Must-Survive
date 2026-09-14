import { languagePreference, translateText } from "../i18n/Language";
import { addLocalizedText } from "../i18n/LocalizedText";
import { getKnownSynergyRecipes } from "../progression/SynergyDiscovery";
import Phaser from "phaser";
import { createInfernalFrame, infernalUi } from "../presentation/InfernalUi";

import { registryKeys } from "../gameEvents";
import { attachRunSettlement, type LossReason, type RunResult } from "../run/RunSession";
import {
    getGateRunResultLines,
    getRunResultLines,
    formatRunTime,
    getTrialResultLines,
    getRunResultTip,
    getRunBuildHighlight,
    getSettlementLines,
    getRunReportRows,
    type RunReportRow,
} from "../presentation/RunResultPresentation";
import { gateDraftTextureKeys, leviathanAnimationTextureKey } from "../presentation/GameArt";
import { createRunResultAnatomySnapshot } from "../presentation/LeviathanAnatomy";
import { LeviathanAnatomyPresentation } from "../presentation/LeviathanAnatomyPresentation";
import { getRunStartData, type RunRestartAction } from "../presentation/RunRestartPolicy";
import type { MetaProfileController } from "../meta/MetaProfileController";

const lossLabels: Record<LossReason, string> = {
    "leviathan-destroyed": "LEWIATAN ZOSTAŁ POKONANY",
    "gate-destroyed": "WROTA PIEKŁA UPADŁY",
};
const resultExitAnimationMs = 180;
const reportHeight = 182;
const reportRowGap = 12;
const reportLabelWidth = 156;
const reportValueX = 180;
const reportWidth = 680;

interface ReportPageRow extends RunReportRow {
    readonly height: number;
}

export class ResultScene extends Phaser.Scene {
    private result!: RunResult;
    private gamepadConfirmWasDown = false;
    private gamepadReplayWasDown = false;
    private gamepadForgeWasDown = false;
    private forgeAvailable = false;
    private resultObjects: Phaser.GameObjects.GameObject[] = [];
    private exiting = false;
    private reportTab = 0;
    private reportPage = 0;
    private reportContent!: Phaser.GameObjects.Container;
    private reportMeasure!: Phaser.GameObjects.Text;
    private reportLabelMeasure!: Phaser.GameObjects.Text;
    private pageLabel!: Phaser.GameObjects.Text;
    private reportTabs: Phaser.GameObjects.Text[] = [];
    private reportSections: readonly (readonly string[])[] = [];
    private reportPages: ReportPageRow[][] = [];
    private navigationWasDown = false;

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
        this.reportTab = 0;
        this.reportPage = 0;
        this.reportTabs = [];
        this.navigationWasDown = false;
        document.body.classList.add("result-screen-active");
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => document.body.classList.remove("result-screen-active"));
        this.cameras.main.setBackgroundColor("#090807");
        if (this.textures.exists(gateDraftTextureKeys.background)) {
            const backdrop = this.add.image(640, 360, gateDraftTextureKeys.background).setAlpha(0.16);
            backdrop.setScale(Math.max(1280 / backdrop.width, 720 / backdrop.height));
        }
        const won = this.result.outcome === "won";
        this.label(640, 28, "HELL MUST SURVIVE · KONIEC KRUCJATY", 12, infernalUi.muted).setOrigin(0.5);
        this.label(640, 68, won ? "Piekło ocalało" : "Piekło pogrążone", 44, infernalUi.text, true).setOrigin(0.5);
        this.label(640, 106, won ? "Sir Gabriel został pokonany. Wrota wciąż stoją." : lossLabels[this.result.reason as LossReason], 16, infernalUi.muted).setOrigin(0.5);

        const portraitFrame = createInfernalFrame(this, 48, 144, 246, 428);
        this.resultObjects.push(portraitFrame);
        const portraitDivider = this.add.graphics().lineStyle(1, infernalUi.iron, 0.45)
            .lineBetween(72, 366, 270, 366);
        this.resultObjects.push(portraitDivider);
        if (this.textures.exists(leviathanAnimationTextureKey)) {
            const portraitActor = this.add.sprite(171, 266, leviathanAnimationTextureKey, 0);
            const portrait = new LeviathanAnatomyPresentation(this, portraitActor);
            portrait.update(createRunResultAnatomySnapshot(this.result));
            this.resultObjects.push(portraitActor, ...portrait.getDisplayObjects());
        }
        this.label(171, 387, "LEWIATAN", 25, infernalUi.text, true).setOrigin(0.5);
        this.label(171, 418, this.result.build.ascendantPath?.toUpperCase() ?? "Obrońca Wrót Piekła", 16, infernalUi.muted).setOrigin(0.5);
        this.label(171, 450, getRunBuildHighlight(this.result), 12, infernalUi.muted).setOrigin(0.5)
            .setWordWrapWidth(198).setAlign("center");
        this.label(171, 488, `POZIOM ${this.result.build.level}`, 23, infernalUi.text, true).setOrigin(0.5);
        this.label(171, 522, `Seed: ${this.result.seed}`, 14, infernalUi.muted).setOrigin(0.5);

        const metrics = [
            ["CZAS OBRONY", formatRunTime(this.result.activeTimeMs)],
            ["POKONANI", String(this.result.stats.enemiesDefeated)],
            ["CORRUPTION", `${(this.result.corruption.finalCoverage * 100).toFixed(1)}%`],
            ["HP WRÓT", `${Math.ceil(this.result.hp.gate.current)} / ${this.result.hp.gate.max}`],
        ];
        metrics.forEach(([name, value], index) => {
            const x = 322 + index * 226;
            this.resultObjects.push(createInfernalFrame(this, x, 144, 214, 86));
            this.label(x + 107, 167, name!, 12, infernalUi.muted).setOrigin(0.5);
            this.label(x + 107, 200, value!, 29, infernalUi.text, true).setOrigin(0.5);
        });
        this.resultObjects.push(createInfernalFrame(this, 322, 244, 892, 328));
        this.reportSections = [
            [...getSettlementLines(this.result), `Wskazówka: ${getRunResultTip(this.result).text}`, ...getTrialResultLines(this.result)],
            getRunResultLines(this.result),
            getGateRunResultLines(this.result).length ? getGateRunResultLines(this.result) : ["Nie zebrano fortyfikacji w tym runie."],
        ];
        ["Podsumowanie", "Przebieg i build", "Wrota i próby"].forEach((name, index) => {
            const x = 340 + index * 278;
            this.button(x, 260, 266, 82, `${index + 1} · ${name}`, () => this.selectReport(index), false);
            const marker = this.label(x + 133, 331, "━━━━", 12, index === 0 ? "#ffe3aa" : infernalUi.muted).setOrigin(0.5);
            this.reportTabs.push(marker);
            this.input.keyboard?.on(`keydown-${["ONE", "TWO", "THREE"][index]}`, () => this.selectReport(index));
        });
        this.reportContent = this.add.container(354, 366);
        this.resultObjects.push(this.reportContent);
        this.reportMeasure = addLocalizedText(this, 0, 0, "", {
            fontFamily: infernalUi.bodyFont, fontSize: "20px", lineSpacing: 4,
        }).setVisible(false);
        this.reportLabelMeasure = addLocalizedText(this, 0, 0, "", {
            fontFamily: infernalUi.bodyFont, fontSize: "14px", fontStyle: "bold", lineSpacing: 3,
            wordWrap: { width: reportLabelWidth },
        }).setVisible(false);
        const divider = this.add.graphics().lineStyle(1, infernalUi.iron, 0.35)
            .lineBetween(1062, 366, 1062, 546);
        this.resultObjects.push(divider);
        this.pageLabel = this.label(1138, 448, "", 14, infernalUi.muted).setOrigin(0.5);
        this.button(1088, 352, 100, 82, "←", () => this.turnReportPage(-1), false);
        this.button(1088, 468, 100, 82, "→", () => this.turnReportPage(1), false);
        this.input.keyboard?.on("keydown-LEFT", () => this.turnReportPage(-1));
        this.input.keyboard?.on("keydown-RIGHT", () => this.turnReportPage(1));
        this.selectReport(0);
        const stopLanguage = languagePreference.subscribe(() => {
            const page = this.reportPage;
            this.selectReport(this.reportTab);
            this.turnReportPage(page);
        });
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopLanguage);

        this.button(this.forgeAvailable ? 170 : 330, 598, 300, 82, "Broń Wrót", () => this.startFreshRun(), true);
        this.button(this.forgeAvailable ? 490 : 650, 598, 300, 82, "Powtórz seed", () => this.replayRun(), false);
        if (this.forgeAvailable) this.button(810, 598, 300, 82, "Kuźnia Lewiatana", () => this.openForge(), false);
        this.input.keyboard?.once("keydown-ENTER", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-SPACE", this.startFreshRun, this);
        this.input.keyboard?.once("keydown-R", this.replayRun, this);
        if (this.forgeAvailable) this.input.keyboard?.once("keydown-F", this.openForge, this);
        this.label(640, 700, `ENTER / A · NOWY RUN     R / X · REPLAY${this.forgeAvailable ? "     F / Y · KUŹNIA" : ""}     1–3 · ZAKŁADKA     ← → · STRONA`, 12, infernalUi.muted).setOrigin(0.5);
    }

    private label(x: number, y: number, text: string, size: number, color: string, title = false): Phaser.GameObjects.Text {
        const label = addLocalizedText(this, x, y, text, { fontFamily: title ? infernalUi.titleFont : infernalUi.bodyFont,
            fontSize: `${size}px`, color, fontStyle: "normal" });
        this.resultObjects.push(label);
        return label;
    }

    private button(x: number, y: number, width: number, height: number, text: string, action: () => void, primary: boolean): void {
        const frame = this.add.graphics();
        const draw = (focus: boolean): void => {
            frame.clear().fillStyle(primary ? infernalUi.action : infernalUi.raised, 0.95).fillRect(x, y, width, height)
                .lineStyle(focus ? 2 : 1, focus ? infernalUi.focus : infernalUi.iron).strokeRect(x, y, width, height);
            if (primary) frame.lineStyle(1, infernalUi.iron, 0.3).strokeRect(x + 4, y + 4, width - 8, height - 8);
        };
        draw(false);
        const hit = this.add.rectangle(x + width / 2, y + height / 2, width, height, 0, 0).setInteractive({ useHandCursor: true });
        hit.on("pointerover", () => draw(true));
        hit.on("pointerout", () => draw(false));
        hit.on("pointerdown", () => { if (!this.exiting) action(); });
        this.resultObjects.push(frame, hit);
        this.label(x + width / 2, y + height / 2, text, 22, infernalUi.text, true).setOrigin(0.5);
    }

    private selectReport(index: number): void {
        if (this.exiting) return;
        this.reportTab = index;
        this.reportPage = 0;
        this.reportPages = [];
        let page: ReportPageRow[] = [];
        let usedHeight = 0;
        const nextPage = (): void => {
            if (page.length) this.reportPages.push(page);
            page = [];
            usedHeight = 0;
        };
        for (const row of getRunReportRows(this.reportSections[index]!)) {
            this.reportMeasure.setWordWrapWidth(row.label ? reportWidth - reportValueX : reportWidth);
            const lines = this.reportMeasure.getWrappedText(translateText(row.value));
            const heightFor = (value: string, label = row.label): number => Math.max(
                this.reportMeasure.setText(value).height,
                label ? this.reportLabelMeasure.setText(label.toUpperCase()).height + 3 : 0,
            );
            const fullHeight = heightFor(lines.join("\n"));
            if (page.length && fullHeight <= reportHeight && usedHeight + fullHeight > reportHeight) nextPage();
            let cursor = 0;
            while (cursor < lines.length) {
                const label = row.label && cursor > 0 ? `${row.label} · cd.` : row.label;
                if (page.length && usedHeight + heightFor(lines[cursor]!, label) > reportHeight) nextPage();
                let end = cursor + 1;
                while (end < lines.length && usedHeight + heightFor(lines.slice(cursor, end + 1).join("\n"), label) <= reportHeight) end++;
                const value = lines.slice(cursor, end).join("\n");
                const height = heightFor(value, label);
                page.push({ ...(label ? { label } : {}), value, height });
                usedHeight += height + reportRowGap;
                cursor = end;
                if (cursor < lines.length) nextPage();
            }
        }
        nextPage();
        if (!this.reportPages.length) this.reportPages.push([{ value: "Brak danych.", height: 24 }]);
        this.reportTabs.forEach((marker, i) => marker.setColor(i === index ? "#ffe3aa" : "#504033"));
        this.turnReportPage(0);
    }

    private turnReportPage(direction: number): void {
        if (this.exiting) return;
        this.reportPage = Math.max(0, Math.min(this.reportPages.length - 1, this.reportPage + direction));
        this.reportContent.removeAll(true);
        let y = 0;
        for (const row of this.reportPages[this.reportPage]!) {
            if (row.label) {
                this.reportContent.add(addLocalizedText(this, 0, y + 3, row.label.toUpperCase(), {
                    color: infernalUi.muted, fontFamily: infernalUi.bodyFont,
                    fontSize: "14px", fontStyle: "bold", lineSpacing: 3,
                    wordWrap: { width: reportLabelWidth },
                }));
            }
            this.reportContent.add(addLocalizedText(this, row.label ? reportValueX : 0, y, row.value, {
                color: infernalUi.text, fontFamily: infernalUi.bodyFont, fontSize: "20px", lineSpacing: 4,
                wordWrap: { width: row.label ? reportWidth - reportValueX : reportWidth },
            }));
            y += row.height + reportRowGap;
            if (y < reportHeight) this.reportContent.add(this.add.graphics()
                .lineStyle(1, infernalUi.iron, 0.18).lineBetween(0, y - 6, reportWidth, y - 6));
        }
        this.pageLabel.setText(`${this.reportPage + 1} / ${this.reportPages.length}`);
    }

    public update(): void {
        const gamepad = this.input.gamepad?.getPad(0);
        const navigationDown = Boolean(gamepad?.left || gamepad?.right || gamepad?.up || gamepad?.down);
        if (this.registry.get(registryKeys.settingsOpen)) {
            this.navigationWasDown = navigationDown;
            this.gamepadConfirmWasDown = gamepad?.A ?? false;
            this.gamepadReplayWasDown = gamepad?.X ?? false;
            this.gamepadForgeWasDown = gamepad?.Y ?? false;
            return;
        }
        if (navigationDown && !this.navigationWasDown) {
            if (gamepad?.up || gamepad?.down) this.selectReport((this.reportTab + (gamepad.down ? 1 : 2)) % 3);
            else this.turnReportPage(gamepad?.right ? 1 : -1);
        }
        this.navigationWasDown = navigationDown;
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
