import { getHellRootsCardLine } from "../presentation/GateDraftPresentation";
import { languagePreference, translateText } from "../i18n/Language";
import { addLocalizedText } from "../i18n/LocalizedText";
import { trialProgressText } from "../meta/TrialProgress";
import { GateCompass } from "../presentation/GateCompass";
import { GateCooldownHud } from "../presentation/GateCooldownHud";
import { RunCollectionPanel } from "../presentation/RunCollectionPanel";
import { getSynergyPreview } from "../presentation/SynergyUi";
import Phaser from "phaser";
import { createInfernalFrame, infernalUi } from "../presentation/InfernalUi";

import {
    getUpgradePathLabel,
    getUpgradeRequirementLabel,
    getUpgradeUnlockMessage,
} from "../presentation/UpgradeCardPresentation";
import {
    awakeningTextureKeys,
    leviathanAnimationTextureKey,
    characterTextureKeys,
    gateAscensionTextureKeys,
    gateDraftTextureKeys,
    getCorruptionChoiceTextureKey,
    getUpgradeCardTextureKey,
    shouldUseProceduralArt,
    upgradeArt,
    worldTextureKeys,
} from "../presentation/GameArt";
import { availableUpgrades } from "../progression/Upgrades";
import { GateThresholdWarningQueue } from "../combat/LateEnemyBehaviors";
import { isChoiceModalBlocked, resolveChoiceGamepadEdges, shouldShowPauseMessage } from "../presentation/ChoiceModalPolicy";
import { corruptionChoiceLayout } from "../presentation/CorruptionArt";
import { getCorruptionChoiceText } from "../presentation/CorruptionChoicePresentation";
import { GateDraftOverlay } from "../presentation/GateDraftOverlay";
import {
    choiceExitAnimationMs,
    getChoiceExitPlan,
    getHudReactions,
} from "../presentation/HudPresentation";

import {
    gameEvents,
    registryKeys,
    type GateWarningPayload,
    type CrusadePhaseAnnouncementPayload,
    type PauseChangedPayload,
    type RunSnapshotPayload,
    type UpgradeOfferPayload,
    type UpgradeUnlockedPayload,
    type CorruptionChoicePayload,
    type GateDraftOfferPayload,
    type GateAscendedPayload,
} from "../gameEvents";
import type { PauseReason } from "../run/PauseReasons";
import {
    isTouchJoystickEnabled,
    shouldResetTouchJoystick,
    shouldSuppressJoystickAfterUpgradeChoice,
    type UpgradeChoiceSource,
} from "../input/TouchJoystick";
import { isRecognizedMobileDevice } from "../playtest/MobileOrientation";

const joystickRadius = 72;
const joystickCenter = new Phaser.Math.Vector2(120, 600);

const pauseLabels: Record<PauseReason, string> = {
    hellRootsHarness: "Test Żywego Piekła",
    settings: "USTAWIENIA",
    manual: "PAUZA",
    collection: "KOLEKCJA",
    blur: "BRAK FOKUSU",
    portrait: "OBRÓĆ URZĄDZENIE DO LANDSCAPE",
    levelUp: "WYBÓR ULEPSZENIA",
    corruptionChoice: "WYBÓR CORRUPTION",
    gateDraft: "FORTYFIKACJA WRÓT",
    gateAscension: "HELL REIGNS SUPREME",
};

function getLeadingTransformation(snapshot: RunSnapshotPayload): string {
    const paths = [
        { name: "GLUTTONY", points: snapshot.pathPoints.gluttony, awakened: snapshot.gluttonyAwakened },
        { name: "ABYSS", points: snapshot.pathPoints.abyss, awakened: snapshot.abyssAwakened },
        { name: "HELLSPAWN", points: snapshot.pathPoints.hellspawn, awakened: snapshot.hellspawnAwakened },
    ];
    const leading = paths.reduce((current, candidate) => candidate.points > current.points ? candidate : current);
    return leading.awakened ? `${leading.name} AWAKENS` : `${leading.name} ${leading.points}/10`;
}

export class HudScene extends Phaser.Scene {
    private pauseBackdrop!: Phaser.GameObjects.Rectangle;
    private pauseFrame!: Phaser.GameObjects.Graphics;
    private collectionPanel!: RunCollectionPanel;
    private trialText!: Phaser.GameObjects.Text;
    private pauseText!: Phaser.GameObjects.Text;
    private joystickKnob: Phaser.GameObjects.Arc | undefined;
    private joystickPointerId: number | undefined;
    private touchJoystickAvailable = false;
    private leviathanHpBar!: Phaser.GameObjects.Rectangle;
    private gateHpBar!: Phaser.GameObjects.Rectangle;
    private leviathanHpText!: Phaser.GameObjects.Text;
    private gateHpText!: Phaser.GameObjects.Text;
    private timerText!: Phaser.GameObjects.Text;
    private phaseText!: Phaser.GameObjects.Text;
    private phaseAnnouncementText!: Phaser.GameObjects.Text;
    private phaseAnnouncementRemainingMs = 0;
    private gateAscensionBackdrop!: Phaser.GameObjects.Rectangle;
    private gateAscensionFrame!: Phaser.GameObjects.Image;
    private gateAscensionRune!: Phaser.GameObjects.Image;
    private gateAscensionText!: Phaser.GameObjects.Text;
    private gateAscensionRemainingMs = 0;
    private gateCompass!: GateCompass;
    private gateCooldownHud!: GateCooldownHud;
    private gateWarningText!: Phaser.GameObjects.Text;
    private gateWarningRemainingMs = 0;
    private gateOffscreen = false;
    private gateDirection: GateWarningPayload["direction"] = "góra";
    private gateThresholdWarnings = new GateThresholdWarningQueue();
    private transformationText!: Phaser.GameObjects.Text;
    private transformationRemainingMs = 0;
    private upgradeUnlockText!: Phaser.GameObjects.Text;
    private upgradeUnlockRemainingMs = 0;
    private lastTransformation = "";
    private soulsBar!: Phaser.GameObjects.Rectangle;
    private soulsText!: Phaser.GameObjects.Text;
    private corruptionBar!: Phaser.GameObjects.Rectangle;
    private corruptionText!: Phaser.GameObjects.Text;
    private corruptionBonusText!: Phaser.GameObjects.Text;
    private corruptionThresholdMarkers: Phaser.GameObjects.Rectangle[] = [];
    private upgradeObjects: Array<Phaser.GameObjects.Rectangle | Phaser.GameObjects.Text | Phaser.GameObjects.Image | Phaser.GameObjects.Container> = [];
    private currentOffer: UpgradeOfferPayload = { cards: [] };
    private currentCorruptionChoice: CorruptionChoicePayload = { options: [] };
    private currentGateDraft: GateDraftOfferPayload = { cards: [], phaseName: "" };
    private selectedCardIndex = 0;
    private choiceKeys: Phaser.Input.Keyboard.Key[] = [];
    private confirmWasDown = false;
    private leftWasDown = false;
    private rightWasDown = false;
    private suppressJoystickUntilPointerUp = false;
    private proceduralArt = false;
    private activePauseReasons: readonly PauseReason[] = [];
    private choiceInteractionBlocked = false;
    private gateDraftOverlay!: GateDraftOverlay;
    private compactHudGroups: Phaser.GameObjects.Container[] = [];
    private previousSnapshot: RunSnapshotPayload | undefined;

    public constructor() {
        super("HudScene");
    }

    public create(): void {
        this.previousSnapshot = undefined;
        this.proceduralArt = shouldUseProceduralArt(import.meta.env.DEV, window.location.search);
        this.gateWarningRemainingMs = 0;
        this.gateThresholdWarnings = new GateThresholdWarningQueue();
        this.joystickPointerId = undefined;
        this.compactHudGroups = [];
        let hudStart = this.children.list.length;
        this.createHealthBars();
        const healthObjects = this.children.list.slice(hudStart);
        hudStart = this.children.list.length;
        this.createSoulsBar();
        const soulsObjects = this.children.list.slice(hudStart);
        hudStart = this.children.list.length;
        this.createCorruptionBar();
        const corruptionObjects = this.children.list.slice(hudStart);
        this.timerText = addLocalizedText(this, 640, 20, "00:00", {
            color: infernalUi.text,
            fontFamily: infernalUi.titleFont,
            fontSize: "32px",
            fontStyle: "normal",
        }).setOrigin(0.5, 0).setScrollFactor(0);
        this.phaseText = addLocalizedText(this, 640, 58, "", {
            color: "#d3ad82",
            fontFamily: "system-ui, sans-serif",
            fontSize: "15px",
            fontStyle: "bold",
        }).setOrigin(0.5, 0).setScrollFactor(0);
        this.trialText = addLocalizedText(this, 640, 187, "", { fontFamily: "system-ui, sans-serif", fontSize: "13px",
            color: "#dfba8b", backgroundColor: "#19120e", padding: { x: 8, y: 4 }, align: "center", wordWrap: { width: 570 } })
            .setOrigin(0.5, 0).setScrollFactor(0).setDepth(8);
        this.gateOffscreen = false;
        this.gateDirection = "góra";
        this.gateCompass = new GateCompass(this, 66, 146).setScale(0.8);
        this.gateCooldownHud = new GateCooldownHud(this, 126, 132);
        this.gateWarningText = addLocalizedText(this, 996, 128, "", {
            align: "center",
            color: "#ffe4a8",
            fontFamily: "system-ui, sans-serif",
            fontSize: "18px",
            fontStyle: "bold",
            padding: { x: 10, y: 7 },
            wordWrap: { width: 230 },
        }).setOrigin(0, 0).setScrollFactor(0).setDepth(8).setVisible(false);
        this.groupCompactHud([
            ...healthObjects.filter(object => (object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform).x < 640),
            this.gateCompass,
            this.gateCooldownHud,
        ], 32, 14).setDepth(8);
        this.groupCompactHud([
            ...healthObjects.filter(object => (object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform).x >= 640),
            this.gateWarningText,
        ], 1248, 14).setDepth(8);
        this.groupCompactHud([...soulsObjects, this.timerText, this.phaseText], 640, 14).setDepth(8);
        this.groupCompactHud(corruptionObjects, 640, 706);
        this.resizeCompactHud();
        this.scale.on(Phaser.Scale.Events.RESIZE, this.resizeCompactHud, this);
        this.transformationText = addLocalizedText(this, 640, 205, "", {
            align: "center",
            backgroundColor: "#5d101c",
            color: "#ffd479",
            fontFamily: "system-ui, sans-serif",
            fontSize: "38px",
            fontStyle: "bold",
            padding: { x: 28, y: 16 },
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(12).setVisible(false);
        this.upgradeUnlockText = addLocalizedText(this, 640, 178, "", {
            align: "center",
            backgroundColor: "#261a15",
            color: infernalUi.text,
            fontFamily: "system-ui, sans-serif",
            fontSize: "22px",
            fontStyle: "bold",
            padding: { x: 18, y: 10 },
            wordWrap: { width: 900 },
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(14).setVisible(false);
        this.phaseAnnouncementText = addLocalizedText(this, 640, 285, "", {
            align: "center",
            color: "#fff0bd",
            fontFamily: "system-ui, sans-serif",
            fontSize: "42px",
            fontStyle: "bold",
            stroke: "#3b1118",
            strokeThickness: 8,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(13).setVisible(false);
        this.gateAscensionBackdrop = this.add.rectangle(640, 360, 1280, 720, 0x120306, 0.76)
            .setScrollFactor(0).setDepth(50).setVisible(false);
        this.gateAscensionRune = this.add.image(640, 360, gateDraftTextureKeys.runeFlash)
            .setDisplaySize(520, 520).setScrollFactor(0).setDepth(51).setVisible(false);
        this.gateAscensionFrame = this.add.image(640, 360, gateAscensionTextureKeys.overlay)
            .setDisplaySize(1280, 720).setScrollFactor(0).setDepth(52).setVisible(false);
        this.gateAscensionText = addLocalizedText(this, 640, 360, "HELL REIGNS SUPREME", {
            align: "center",
            color: "#ffe6a3",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: "46px",
            fontStyle: "bold",
            stroke: "#4b0909",
            strokeThickness: 9,
            wordWrap: { width: 720 },
        }).setOrigin(0.5).setScrollFactor(0).setDepth(53).setVisible(false);

        this.touchJoystickAvailable = this.isMobileDevice();
        if (this.touchJoystickAvailable) {
            this.createJoystick();
        }

        this.pauseBackdrop = this.add
            .rectangle(640, 360, 1280, 720, 0x07070a, 0.78)
            .setScrollFactor(0)
            .setDepth(20)
            .setVisible(false);
        this.pauseFrame = createInfernalFrame(this, 190, 235, 900, 250).setDepth(21).setVisible(false);
        this.pauseText = addLocalizedText(this, 640, 360, "", {
                align: "center",
                color: infernalUi.text,
                fontFamily: infernalUi.titleFont,
                fontSize: "34px",
                fontStyle: "bold",
                wordWrap: { width: 820 },
            })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(22)
            .setVisible(false);

        this.collectionPanel = new RunCollectionPanel(this.game.canvas, open => this.game.events.emit(gameEvents.collectionToggle, open));
        this.game.events.on(gameEvents.collectionClose, this.handleCollectionClose, this);
        const gameElement = document.getElementById("game");
        if (gameElement === null) {
            throw new Error("Brak kontenera #game dla Gate Draft UI.");
        }
        this.gateDraftOverlay = new GateDraftOverlay(
            gameElement,
            (upgradeId) => this.game.events.emit(gameEvents.gateUpgradeChosen, upgradeId),
            () => this.game.events.emit(gameEvents.gateDraftSelectionCompleted),
            (index) => {
                this.selectedCardIndex = index;
            },
        );

        this.game.events.on(gameEvents.pauseChanged, this.handlePauseChanged, this);
        this.game.events.on(gameEvents.runSnapshotChanged, this.handleRunSnapshotChanged, this);
        this.game.events.on(gameEvents.gateWarning, this.handleGateWarning, this);
        this.game.events.on(gameEvents.upgradeOfferChanged, this.handleUpgradeOfferChanged, this);
        this.game.events.on(gameEvents.upgradeUnlocked, this.handleUpgradeUnlocked, this);
        this.game.events.on(gameEvents.corruptionChoiceChanged, this.handleCorruptionChoiceChanged, this);
        this.game.events.on(gameEvents.gateDraftOfferChanged, this.handleGateDraftOfferChanged, this);
        this.game.events.on(gameEvents.gateAscended, this.handleGateAscended, this);
        this.game.events.on(gameEvents.crusadePhaseAnnounced, this.handleCrusadePhaseAnnounced, this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);

        const initialPauseState = this.registry.get(registryKeys.pauseState) as PauseChangedPayload | undefined;
        if (initialPauseState !== undefined) {
            this.handlePauseChanged(initialPauseState);
        }
        const initialSnapshot = this.registry.get(registryKeys.runSnapshot) as RunSnapshotPayload | undefined;
        if (initialSnapshot !== undefined) {
            this.handleRunSnapshotChanged(initialSnapshot);
        }
        const initialOffer = this.registry.get(registryKeys.upgradeOffer) as UpgradeOfferPayload | undefined;
        if (initialOffer !== undefined) {
            this.handleUpgradeOfferChanged(initialOffer);
        }
        const initialCorruptionChoice = this.registry.get(registryKeys.corruptionChoice) as CorruptionChoicePayload | undefined;
        if (initialCorruptionChoice !== undefined) {
            this.handleCorruptionChoiceChanged(initialCorruptionChoice);
        }
        const initialGateDraft = this.registry.get(registryKeys.gateDraftOffer) as GateDraftOfferPayload | undefined;
        if (initialGateDraft !== undefined) {
            this.handleGateDraftOfferChanged(initialGateDraft);
        }
        this.choiceKeys = [
            this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
            this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
            this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
            this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
            this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
            this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        ];
        this.choiceKeys[0]!.on("down", () => this.chooseCard(0, "keyboard"));
        this.choiceKeys[1]!.on("down", () => this.chooseCard(1, "keyboard"));
        this.choiceKeys[2]!.on("down", () => this.chooseCard(2, "keyboard"));
        this.choiceKeys[3]!.on("down", () => this.moveCardSelection(-1));
        this.choiceKeys[4]!.on("down", () => this.moveCardSelection(1));
        this.choiceKeys[5]!.on("down", () => this.chooseCard(this.selectedCardIndex, "keyboard"));
        this.installDevelopmentArtGallery();
    }

    public update(_time: number, delta: number): void {
        this.gateWarningRemainingMs = Math.max(0, this.gateWarningRemainingMs - delta);
        const gateThreshold = this.gateThresholdWarnings.advance(delta);
        this.gateWarningText.setVisible(gateThreshold !== undefined);
        if (gateThreshold !== undefined) {
            this.gateWarningText.setText(`WROTA: POZOSTAŁO ${gateThreshold}% HP`);
        }
        this.gateCompass.updateWarning(this.gateDirection, this.gateWarningRemainingMs > 0, this.gateOffscreen);
        this.transformationRemainingMs = Math.max(0, this.transformationRemainingMs - delta);
        if (this.transformationRemainingMs === 0) {
            this.transformationText.setVisible(false);
        }
        this.upgradeUnlockRemainingMs = Math.max(0, this.upgradeUnlockRemainingMs - delta);
        if (this.upgradeUnlockRemainingMs === 0) {
            this.upgradeUnlockText.setVisible(false);
        }
        this.phaseAnnouncementRemainingMs = Math.max(0, this.phaseAnnouncementRemainingMs - delta);
        if (this.phaseAnnouncementRemainingMs === 0) {
            this.phaseAnnouncementText.setVisible(false);
        }
        if (this.gateAscensionRemainingMs > 0) {
            this.gateAscensionRemainingMs = Math.max(0, this.gateAscensionRemainingMs - delta);
            if (this.gateAscensionRemainingMs === 0) {
                this.setGateAscensionVisible(false);
                this.game.events.emit(gameEvents.gateAscensionCompleted);
            }
        }
        this.updateUpgradeInput();
    }

    private installDevelopmentArtGallery(): void {
        if (!import.meta.env.DEV || this.proceduralArt
            || new URLSearchParams(window.location.search).get("m12Gallery") !== "1") {
            return;
        }
        this.add.rectangle(640, 360, 1280, 720, 0x09060d, 0.97).setScrollFactor(0).setDepth(80);
        this.add.image(58, 52, characterTextureKeys.leviathan)
            .setDisplaySize(70, 78).setScrollFactor(0).setDepth(81);
        addLocalizedText(this, 106, 24, "M12 — 18 MUTACJI / AWAKENS / ASCENDANT", {
            color: "#ffe098", fontFamily: "system-ui, sans-serif", fontSize: "25px", fontStyle: "bold",
        }).setScrollFactor(0).setDepth(81);

        availableUpgrades.forEach((upgrade, index) => {
            const column = index % 6;
            const row = Math.floor(index / 6);
            const x = 105 + column * 205;
            const y = 150 + row * 180;
            this.add.image(x - 35, y, upgradeArt[upgrade.id]!.mutationKey)
                .setDisplaySize(88, 88).setScrollFactor(0).setDepth(81);
            this.add.image(x + 49, y, upgradeArt[upgrade.id]!.cardKey)
                .setDisplaySize(58, 58).setScrollFactor(0).setDepth(82);
            addLocalizedText(this, x, y + 59, upgrade.name, {
                align: "center", color: "#f5dfcf", fontFamily: "system-ui, sans-serif", fontSize: "12px",
                wordWrap: { width: 186 },
            }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(82);
        });

        const transformations = [
            { key: awakeningTextureKeys.gluttony, label: "GLUTTONY AWAKENS" },
            { key: awakeningTextureKeys.abyss, label: "ABYSS AWAKENS" },
            { key: awakeningTextureKeys.hellspawn, label: "HELLSPAWN AWAKENS" },
            { key: worldTextureKeys.ascendantCrown, label: "ASCENDANT" },
        ];
        transformations.forEach((transformation, index) => {
            const x = 820 + index * 120;
            this.add.image(x, 650, transformation.key).setDisplaySize(86, 86).setScrollFactor(0).setDepth(81);
            addLocalizedText(this, x, 696, transformation.label, {
                align: "center", color: "#ffbd69", fontFamily: "system-ui, sans-serif", fontSize: "10px",
            }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(82);
        });
    }

    private groupCompactHud(objects: Phaser.GameObjects.GameObject[], x: number, y: number): Phaser.GameObjects.Container {
        for (const object of objects) {
            const positioned = object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;
            positioned.setPosition(positioned.x - x, positioned.y - y);
        }
        const group = this.add.container(x, y, objects).setScrollFactor(0);
        this.compactHudGroups.push(group);
        return group;
    }

    private resizeCompactHud(): void {
        this.trialText?.setFontSize(Math.max(13, Math.ceil(11 * 720 / Math.max(1, this.scale.displaySize.height))));
        const scale = this.scale.displaySize.width >= 1100 ? 0.78 : 1;
        for (const group of this.compactHudGroups) group.setScale(scale);
        const parent = this.game.canvas.parentElement;
        if (parent) {
            const canvasBounds = this.game.canvas.getBoundingClientRect();
            const parentBounds = parent.getBoundingClientRect();
            const corruptionTop = canvasBounds.top - parentBounds.top
                + (706 - 82 * scale) * canvasBounds.height / 720;
            parent.style.setProperty("--corruption-hud-top", `${corruptionTop}px`);
        }
    }

    private createSoulsBar(): void {
        createInfernalFrame(this, 470, 14, 340, 91);
        this.add.rectangle(492, 94, 296, 5, 0x101012).setOrigin(0, 0).setScrollFactor(0);
        this.soulsBar = this.add.rectangle(492, 94, 296, 5, 0x9bc2c0).setOrigin(0, 0).setScrollFactor(0);
        this.soulsText = addLocalizedText(this, 640, 84, "", {
            color: infernalUi.text, fontFamily: infernalUi.bodyFont, fontSize: "15px",
        }).setOrigin(0.5).setScrollFactor(0);
    }

    private createCorruptionBar(): void {
        const x = 465;
        const y = 658;
        const width = 350;
        createInfernalFrame(this, x - 16, y - 34, width + 32, 82);
        this.add.rectangle(x, y, width, 12, 0x101012).setOrigin(0, 0)
            .setStrokeStyle(1, 0xa7788b).setScrollFactor(0);
        this.corruptionBar = this.add.rectangle(x + 2, y + 2, width - 4, 8, 0xb24c76)
            .setOrigin(0, 0).setScale(0, 1).setScrollFactor(0);
        const veins = this.add.graphics().setScrollFactor(0).lineStyle(2, 0x76334f, 0.7);
        for (let offset = 8; offset < width - 8; offset += 17) {
            veins.lineBetween(x + offset, y + 10, x + offset + 7, y + 2);
        }
        this.corruptionThresholdMarkers = [0.05, 0.2, 0.4, 0.7].map((threshold) => this.add
            .rectangle(x + width * threshold, y - 3, 2, 18, 0xeee1c6)
            .setOrigin(0.5, 0).setScrollFactor(0));
        this.corruptionText = addLocalizedText(this, 640, y - 19, "CORRUPTION 0.0%", {
            color: infernalUi.text, fontFamily: infernalUi.titleFont, fontSize: "20px",
        }).setOrigin(0.5).setScrollFactor(0);
        this.corruptionBonusText = addLocalizedText(this, 640, y + 21, "BONUS ×1,2: NIEAKTYWNY", {
            color: infernalUi.muted, fontFamily: infernalUi.bodyFont, fontSize: "15px",
        }).setOrigin(0.5, 0).setScrollFactor(0);
    }

    private createHealthBars(): void {
        [32, 878].forEach((x, index) => {
            createInfernalFrame(this, x, 22, 370, 78);
            this.add.rectangle(x + 34, 61, 58, 64, infernalUi.raised)
                .setStrokeStyle(1, infernalUi.iron, 0.6).setScrollFactor(0);
            const key = index === 0 ? leviathanAnimationTextureKey : worldTextureKeys.gate;
            if (this.textures.exists(key)) {
                const portrait = this.add.image(x + 34, 59, key, index === 0 ? 0 : undefined);
                portrait.setScale(Math.min(52 / portrait.width, 60 / portrait.height)).setScrollFactor(0);
            }
            addLocalizedText(this, x + 78, 31, index === 0 ? "LEWIATAN" : "WROTA PIEKŁA", {
                color: "#eee1c6", fontFamily: infernalUi.titleFont, fontSize: "21px",
            }).setScrollFactor(0);
            this.add.rectangle(x + 78, 62, 276, 8, 0x101012).setOrigin(0, 0)
                .setStrokeStyle(1, infernalUi.iron).setScrollFactor(0);
        });
        this.leviathanHpBar = this.add.rectangle(112, 64, 272, 4, 0xac473b).setOrigin(0, 0).setScrollFactor(0);
        this.gateHpBar = this.add.rectangle(958, 64, 272, 4, 0x997149).setOrigin(0, 0).setScrollFactor(0);
        const hpStyle = {
            color: "#fff7ed", fontFamily: infernalUi.bodyFont, fontSize: "17px",
            stroke: "#101012", strokeThickness: 3,
        };
        this.leviathanHpText = addLocalizedText(this, 248, 85, "", hpStyle).setOrigin(0.5).setScrollFactor(0);
        this.gateHpText = addLocalizedText(this, 1094, 85, "", hpStyle).setOrigin(0.5).setScrollFactor(0);
    }

    private createJoystick(): void {
        this.add.circle(joystickCenter.x, joystickCenter.y, joystickRadius, infernalUi.panel, 0.72)
            .setStrokeStyle(2, infernalUi.iron, 0.8)
            .setScrollFactor(0)
            .setInteractive();
        this.joystickKnob = this.add.circle(joystickCenter.x, joystickCenter.y, 30, infernalUi.iron, 0.85)
            .setScrollFactor(0);

        this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
        this.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
        this.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
        this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    }

    private handlePointerDown(pointer: Phaser.Input.Pointer): void {
        if (!isTouchJoystickEnabled(
            this.touchJoystickAvailable,
            this.getActiveChoiceCount(),
            this.suppressJoystickUntilPointerUp,
        )) {
            return;
        }
        if (Phaser.Math.Distance.Between(pointer.x, pointer.y, joystickCenter.x, joystickCenter.y) <= joystickRadius * 1.35) {
            this.joystickPointerId = pointer.id;
            this.updateJoystick(pointer);
        }
    }

    private handlePointerMove(pointer: Phaser.Input.Pointer): void {
        if (!isTouchJoystickEnabled(this.touchJoystickAvailable, this.getActiveChoiceCount())) {
            return;
        }
        if (pointer.id === this.joystickPointerId && pointer.isDown) {
            this.updateJoystick(pointer);
        }
    }

    private handlePointerUp(pointer: Phaser.Input.Pointer): void {
        this.suppressJoystickUntilPointerUp = false;
        if (pointer.id !== this.joystickPointerId) {
            return;
        }

        this.joystickPointerId = undefined;
        this.joystickKnob?.setPosition(joystickCenter.x, joystickCenter.y);
        this.game.events.emit(gameEvents.touchVectorChanged, { x: 0, y: 0 });
    }

    private updateJoystick(pointer: Phaser.Input.Pointer): void {
        const offset = new Phaser.Math.Vector2(pointer.x - joystickCenter.x, pointer.y - joystickCenter.y);
        if (offset.length() > joystickRadius) {
            offset.setLength(joystickRadius);
        }

        this.joystickKnob?.setPosition(joystickCenter.x + offset.x, joystickCenter.y + offset.y);
        this.game.events.emit(gameEvents.touchVectorChanged, {
            x: offset.x / joystickRadius,
            y: offset.y / joystickRadius,
        });
    }

    private readonly handleCollectionClose = (): void => this.collectionPanel.close();

    private handlePauseChanged(payload: PauseChangedPayload): void {
        this.activePauseReasons = payload.reasons;
        if (payload.reasons.includes("settings")) this.resetJoystick();
        this.trialText.setVisible(!payload.paused && this.trialText.text.length > 0);
        this.tweens.killTweensOf([this.pauseBackdrop, this.pauseText]);
        this.pauseBackdrop.setVisible(payload.paused && !payload.reasons.includes("settings")).setAlpha(0.88);
        this.collectionPanel.setPauseReasons(payload.reasons);
        this.pauseText.setVisible(payload.paused).setAlpha(1).setScale(1)
            .setPosition(640, 360).setFontSize(22).setLineSpacing(4)
            .setText([...payload.reasons.map(reason => pauseLabels[reason]),
                ...(this.previousSnapshot?.trialProgress ? [this.previousSnapshot.trialProgress.condition, trialProgressText(this.previousSnapshot.trialProgress)] : [])].join("\n"));
        const height = Math.max(210, this.pauseText.height + 72);
        this.pauseFrame.destroy();
        this.pauseFrame = createInfernalFrame(this, 190, 360 - height / 2, 900, height)
            .setDepth(21).setVisible(payload.paused);
        this.refreshChoiceModalAvailability();
    }

    private handleRunSnapshotChanged(snapshot: RunSnapshotPayload): void {
        this.gateCooldownHud.render(snapshot.gateCooldowns ?? [], snapshot.activeTimeMs,
            this.activePauseReasons.length > 0 || snapshot.phase === "won" || snapshot.phase === "lost");
        const trialText = trialProgressText(snapshot.trialProgress) || snapshot.trialWarning || "";
        if (this.trialText.text !== translateText(trialText)) this.trialText.setText(trialText);
        this.trialText.setVisible(trialText.length > 0 && this.activePauseReasons.length === 0);
        const reactions = getHudReactions(this.previousSnapshot, snapshot);
        this.leviathanHpBar.setScale(Math.max(0, snapshot.leviathanHp / snapshot.leviathanMaxHp), 1);
        this.gateHpBar.setScale(Math.max(0, snapshot.gateHp / snapshot.gateMaxHp), 1);
        this.leviathanHpText.setText(`${Math.ceil(snapshot.leviathanHp)} / ${snapshot.leviathanMaxHp}`);
        this.gateHpText.setText(`${Math.ceil(snapshot.gateHp)} / ${snapshot.gateMaxHp}`);

        const totalSeconds = Math.floor(snapshot.activeTimeMs / 1000);
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
        const seconds = (totalSeconds % 60).toString().padStart(2, "0");
        this.timerText.setText(`${minutes}:${seconds}`);
        this.phaseText.setText(snapshot.crusadePhaseName);
        this.soulsBar.setScale(Math.max(0, Math.min(1, snapshot.souls / snapshot.soulsForNextLevel)), 1);
        this.soulsText.setText(`POZIOM ${snapshot.level}  •  SOULS ${snapshot.souls} / ${snapshot.soulsForNextLevel}`);
        this.corruptionBar.setScale(snapshot.corruption.currentCoverage, 1);
        this.corruptionText.setText(`CORRUPTION ${(snapshot.corruption.currentCoverage * 100).toFixed(1)}%`);
        const bonusPresentation = snapshot.corruption.bonusState === "active"
            ? { label: "AKTYWNY", color: "#ffbd69" }
            : snapshot.corruption.bonusState === "suppressed"
                ? { label: "TŁUMIONY", color: "#f4aa68" }
                : { label: "NIEAKTYWNY", color: infernalUi.muted };
        this.corruptionBonusText.setText(`BONUS ×1,2: ${bonusPresentation.label}`).setColor(bonusPresentation.color);
        snapshot.corruption.thresholds.forEach((threshold, index) => {
            this.corruptionThresholdMarkers[index]?.setFillStyle(threshold.reached ? 0xffbd69 : 0xd6b08a);
        });
        const transformation = snapshot.ascendantPath === "abyss"
            ? "BENEATH ALL THINGS"
            : snapshot.ascendantPath === "gluttony"
                ? "THE ENDLESS MAW"
                : snapshot.ascendantPath === "hellspawn"
                    ? "FATHER OF VERMIN"
                    : getLeadingTransformation(snapshot);
        if ((transformation === "GLUTTONY AWAKENS" || transformation === "THE ENDLESS MAW"
            || transformation === "ABYSS AWAKENS" || transformation === "BENEATH ALL THINGS"
            || transformation === "HELLSPAWN AWAKENS" || transformation === "FATHER OF VERMIN")
            && transformation !== this.lastTransformation) {
            this.tweens.killTweensOf(this.transformationText);
            this.transformationText.setText(transformation).setVisible(true).setAlpha(0).setScale(0.78);
            this.tweens.add({
                targets: this.transformationText,
                alpha: 1,
                scale: 1,
                duration: 280,
                ease: "Back.Out",
                yoyo: true,
                hold: 1_760,
            });
            this.transformationRemainingMs = 2600;
        }
        this.lastTransformation = transformation;
        if (reactions.leviathanHp) this.pulseHud([this.leviathanHpBar, this.leviathanHpText]);
        if (reactions.gateHp) this.pulseHud([this.gateHpBar, this.gateHpText]);
        if (reactions.souls || reactions.level) this.pulseHud([this.soulsBar, this.soulsText]);
        if (reactions.phase) this.pulseHud([this.phaseText], true);
        if (reactions.corruption) this.pulseHud([this.corruptionBar, this.corruptionText], true);
        this.previousSnapshot = snapshot;
        this.collectionPanel.update(snapshot);
    }

    private handleCrusadePhaseAnnounced(payload: CrusadePhaseAnnouncementPayload): void {
        this.tweens.killTweensOf(this.phaseAnnouncementText);
        this.phaseAnnouncementText.setText(payload.name).setVisible(true).setAlpha(0).setScale(0.82);
        this.tweens.add({
            targets: this.phaseAnnouncementText,
            alpha: 1,
            scale: 1,
            duration: 320,
            ease: "Back.Out",
            yoyo: true,
            hold: 2_350,
        });
        this.phaseAnnouncementRemainingMs = 3_200;
    }

    private handleGateAscended(_payload: GateAscendedPayload): void {
        this.gateAscensionRemainingMs = 2_600;
        this.setGateAscensionVisible(true);
        this.gateAscensionBackdrop.setAlpha(0);
        this.gateAscensionFrame.setAlpha(0);
        this.gateAscensionRune.setAlpha(0).setAngle(-18);
        this.gateAscensionText.setAlpha(0).setScale(0.85);
        this.tweens.add({ targets: this.gateAscensionBackdrop, alpha: 0.76, duration: 180 });
        this.tweens.add({
            targets: [this.gateAscensionFrame, this.gateAscensionText],
            alpha: 1,
            duration: 420,
            ease: "Back.Out",
        });
        this.tweens.add({
            targets: this.gateAscensionRune,
            alpha: { from: 0, to: 0.92 },
            angle: 8,
            duration: 520,
            yoyo: true,
            hold: 120,
            ease: "Cubic.Out",
        });
    }

    private setGateAscensionVisible(visible: boolean): void {
        this.gateAscensionBackdrop.setVisible(visible);
        this.gateAscensionFrame.setVisible(visible);
        this.gateAscensionRune.setVisible(visible);
        this.gateAscensionText.setVisible(visible);
    }

    private handleUpgradeOfferChanged(payload: UpgradeOfferPayload): void {
        for (const object of this.upgradeObjects) {
            object.destroy();
        }
        this.upgradeObjects = [];
        this.currentOffer = payload;
        document.body.classList.toggle("run-choice-active", this.getActiveChoiceCount() > 0);
        this.selectedCardIndex = 0;
        if (shouldResetTouchJoystick(this.touchJoystickAvailable, this.getActiveChoiceCount())) {
            this.resetJoystick();
        }
        if (payload.cards.length === 0) {
            return;
        }

        const heading = addLocalizedText(this, 640, 112, "WYBIERZ ULEPSZENIE", {
            color: infernalUi.text,
            fontFamily: infernalUi.titleFont,
            fontSize: "34px",
            fontStyle: "bold",
        }).setOrigin(0.5).setScrollFactor(0).setDepth(31);
        this.upgradeObjects.push(heading);

        payload.cards.forEach((card, index) => {
            const x = 240 + index * 400;
            const background = this.add.rectangle(x, 390, 350, 500, infernalUi.panel, 0.98)
                .setFillStyle(infernalUi.panel, 0)
                .setScrollFactor(0)
                .setDepth(30)
                .setInteractive({ useHandCursor: true });
            background.on(Phaser.Input.Events.POINTER_OVER, () => {
                this.selectedCardIndex = index;
                this.refreshCardSelection();
            });
            background.on(Phaser.Input.Events.POINTER_DOWN, () => this.chooseCard(index, "pointer"));
            const pathLabel = getUpgradePathLabel(card);
            const cardTextureKey = getUpgradeCardTextureKey(card.id, import.meta.env.DEV, window.location.search);
            const icon = this.createChoiceHeader(x, card.name, index, cardTextureKey);
            const requirementLabel = getUpgradeRequirementLabel(card);
            const text = addLocalizedText(this, x, 363, `${pathLabel}\n${requirementLabel}\nRANGA ${card.currentRank} → ${card.nextRank}\n\n${card.description}${getSynergyPreview(this.previousSnapshot, { kind: "upgrade", id: card.id, rank: card.nextRank }).map((line) => `\n${line}`).join("")}`, {
                align: "center", color: infernalUi.text, fontFamily: infernalUi.bodyFont,
                fontSize: "21px", lineSpacing: 5, wordWrap: { width: 310 },
            }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(31);
            this.fitChoiceText(text, 576);
            const stopLanguage = languagePreference.subscribe(() => {
                text.setScale(1).setFontSize(21);
                this.fitChoiceText(text, 576);
            });
            text.once("destroy", stopLanguage);
            this.upgradeObjects.push(background, icon, text);
        });
        this.refreshChoiceModalAvailability();
        this.animateModalEntry(this.upgradeObjects);
    }

    private handleGateDraftOfferChanged(payload: GateDraftOfferPayload): void {
        for (const object of this.upgradeObjects) {
            object.destroy();
        }
        this.upgradeObjects = [];
        this.currentGateDraft = payload;
        document.body.classList.toggle("run-choice-active", this.getActiveChoiceCount() > 0);
        this.selectedCardIndex = 0;
        if (payload.cards.length === 0) {
            this.gateDraftOverlay.hide();
            return;
        }
        this.gateDraftOverlay.show(payload, Object.fromEntries(payload.cards.map((card) => [card.id,
            [...getSynergyPreview(this.previousSnapshot, { kind: "gate", id: card.id, rank: card.nextRank }),
                ...getHellRootsCardLine(card, this.previousSnapshot?.hellRoots?.mode === "network" && !this.previousSnapshot?.hellRoots?.experiment,
                    this.previousSnapshot?.gateFortifications.ascended ?? false)]])));
        this.refreshChoiceModalAvailability();
    }

    private handleUpgradeUnlocked(payload: UpgradeUnlockedPayload): void {
        this.tweens.killTweensOf(this.upgradeUnlockText);
        this.upgradeUnlockText
            .setText(getUpgradeUnlockMessage(payload.coreName, payload.unlockedNames))
            .setVisible(true)
            .setAlpha(0)
            .setScale(0.92);
        this.tweens.add({
            targets: this.upgradeUnlockText,
            alpha: 1,
            scale: 1,
            duration: 180,
            ease: "Cubic.Out",
            yoyo: true,
            hold: 1_440,
        });
        this.upgradeUnlockRemainingMs = 2_000;
    }

    private handleCorruptionChoiceChanged(payload: CorruptionChoicePayload): void {
        for (const object of this.upgradeObjects) {
            object.destroy();
        }
        this.upgradeObjects = [];
        this.currentCorruptionChoice = payload;
        document.body.classList.toggle("run-choice-active", this.getActiveChoiceCount() > 0);
        this.selectedCardIndex = 0;
        if (shouldResetTouchJoystick(this.touchJoystickAvailable, this.getActiveChoiceCount())) {
            this.resetJoystick();
        }
        if (payload.options.length === 0) {
            return;
        }

        const heading = addLocalizedText(this, 640, corruptionChoiceLayout.headingY, "WYBIERZ DOMINIUM CORRUPTION", {
            color: "#ffbd69",
            fontFamily: infernalUi.titleFont,
            fontSize: "34px",
            fontStyle: "bold",
        }).setOrigin(0.5).setScrollFactor(0).setDepth(31);
        this.upgradeObjects.push(heading);

        payload.options.forEach((option, index) => {
            const x = corruptionChoiceLayout.cardCenters[index]!;
            const background = this.add.rectangle(
                x,
                corruptionChoiceLayout.cardCenterY,
                corruptionChoiceLayout.cardWidth,
                corruptionChoiceLayout.cardHeight,
                infernalUi.panel,
                0.98,
            )
                .setFillStyle(infernalUi.panel, 0)
                .setScrollFactor(0)
                .setDepth(30)
                .setInteractive({ useHandCursor: true });
            background.on(Phaser.Input.Events.POINTER_OVER, () => {
                this.selectedCardIndex = index;
                this.refreshCardSelection();
            });
            background.on(Phaser.Input.Events.POINTER_DOWN, () => this.chooseCard(index, "pointer"));
            const textureKey = getCorruptionChoiceTextureKey(option.id, import.meta.env.DEV, window.location.search);
            const icon = this.createChoiceHeader(x, option.name, index, textureKey);
            const text = addLocalizedText(this, x, corruptionChoiceLayout.textY - 12,
                getCorruptionChoiceText(index, option).split("\n").slice(1).join("\n")
                    + getSynergyPreview(this.previousSnapshot, { kind: "specialization", id: option.id }).map((line) => `\n${line}`).join(""), {
                    align: "center", color: infernalUi.text, fontFamily: infernalUi.bodyFont,
                    fontSize: `${corruptionChoiceLayout.choiceFontSize}px`, lineSpacing: 1, wordWrap: { width: 310 },
                }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(31);
            this.fitChoiceText(text, 576);
            const stopLanguage = languagePreference.subscribe(() => {
                text.setScale(1).setFontSize(corruptionChoiceLayout.choiceFontSize);
                this.fitChoiceText(text, 576);
            });
            text.once("destroy", stopLanguage);
            this.upgradeObjects.push(background, icon, text);
        });
        this.refreshChoiceModalAvailability();
        this.animateModalEntry(this.upgradeObjects);
    }

    private createChoiceHeader(x: number, name: string, index: number, textureKey?: string): Phaser.GameObjects.Container {
        const header = this.add.container(x, 390).setScrollFactor(0).setDepth(31);
        const surface = this.add.graphics().setName("choice-surface");
        this.drawChoiceSurface(surface, index === this.selectedCardIndex);
        header.add(surface);
        const ornament = this.add.graphics().lineStyle(1, infernalUi.iron, 0.35);
        ornament.lineBetween(-148, -38, 148, -38);
        ornament.fillStyle(infernalUi.action).fillRect(-148, 194, 296, 36);
        ornament.lineStyle(1, infernalUi.iron).strokeRect(-148, 194, 296, 36);
        header.add(ornament);
        header.add(addLocalizedText(this, 0, 212, `${index + 1}  ·  WYBIERZ`, {
            color: infernalUi.text, fontFamily: infernalUi.titleFont, fontSize: "17px",
        }).setOrigin(0.5));
        if (textureKey !== undefined) {
            const image = this.add.image(0, corruptionChoiceLayout.illustrationY - 402, textureKey);
            image.setScale(Math.min(corruptionChoiceLayout.illustrationSize / image.width, corruptionChoiceLayout.illustrationSize / image.height));
            header.add(image);
        }
        header.add(addLocalizedText(this, 0, -73, name, {
            color: "#eee1c6", fontFamily: infernalUi.titleFont, fontSize: "25px",
            align: "center", wordWrap: { width: 308 },
        }).setOrigin(0.5));
        return header;
    }

    private drawChoiceSurface(surface: Phaser.GameObjects.Graphics, selected: boolean): void {
        surface.clear().fillStyle(selected ? infernalUi.raised : infernalUi.panel, 0.98)
            .fillRect(-175, -250, 350, 500)
            .lineStyle(selected ? 2 : 1, selected ? infernalUi.focus : infernalUi.iron)
            .strokeRect(-175, -250, 350, 500)
            .lineStyle(1, infernalUi.iron, 0.22)
            .strokeRect(-170, -245, 340, 490);
        surface.lineStyle(2, infernalUi.iron);
        surface.lineBetween(-175, -238, -163, -250);
        surface.lineBetween(163, -250, 175, -238);
    }

    private fitChoiceText(text: Phaser.GameObjects.Text, bottom: number): void {
        let size = 21;
        while (text.y + text.height > bottom && size > 16) {
            text.setFontSize(--size);
        }
        if (text.y + text.height > bottom) text.setScale((bottom - text.y) / text.height);
    }

    private updateUpgradeInput(): void {
        if (this.getActiveChoiceCount() === 0) {
            return;
        }
        const pad = this.input.gamepad?.getPad(0);
        if (pad === undefined) {
            return;
        }
        const leftDown = pad.left || pad.axes[0]?.getValue()! < -0.6;
        const rightDown = pad.right || pad.axes[0]?.getValue()! > 0.6;
        const confirmDown = pad.A;
        const edges = resolveChoiceGamepadEdges({
            left: this.leftWasDown,
            right: this.rightWasDown,
            confirm: this.confirmWasDown,
        }, {
            left: leftDown,
            right: rightDown,
            confirm: confirmDown,
        }, this.choiceInteractionBlocked);
        this.leftWasDown = edges.state.left;
        this.rightWasDown = edges.state.right;
        this.confirmWasDown = edges.state.confirm;
        if (edges.move !== undefined) {
            this.moveCardSelection(edges.move);
        }
        if (edges.confirm) {
            this.chooseCard(this.selectedCardIndex, "gamepad");
        }
    }

    private moveCardSelection(direction: -1 | 1): void {
        if (this.choiceInteractionBlocked || this.gateDraftOverlay.isAnimating) {
            return;
        }
        const choiceCount = this.getActiveChoiceCount();
        if (choiceCount === 0) {
            return;
        }
        this.selectedCardIndex = (this.selectedCardIndex + direction + choiceCount) % choiceCount;
        this.refreshCardSelection();
    }

    private refreshCardSelection(): void {
        if (this.currentGateDraft.cards.length > 0) {
            this.gateDraftOverlay.setSelected(this.selectedCardIndex, true);
            return;
        }
        for (let index = 0; index < this.getActiveChoiceCount(); index += 1) {
            const background = this.upgradeObjects[1 + index * 3];
            if (background instanceof Phaser.GameObjects.Rectangle) {
                const header = this.upgradeObjects[2 + index * 3];
                if (header instanceof Phaser.GameObjects.Container) {
                    const surface = header.getByName("choice-surface");
                    if (surface instanceof Phaser.GameObjects.Graphics) this.drawChoiceSurface(surface, index === this.selectedCardIndex);
                }
            }
        }
    }

    private chooseCard(index: number, source: UpgradeChoiceSource): void {
        if (this.choiceInteractionBlocked || this.gateDraftOverlay.isAnimating) {
            return;
        }
        const gateCard = this.currentGateDraft.cards[index];
        if (gateCard !== undefined) {
            this.suppressJoystickUntilPointerUp = shouldSuppressJoystickAfterUpgradeChoice(source);
            this.gateDraftOverlay.choose(index);
            return;
        }
        const specialization = this.currentCorruptionChoice.options[index];
        if (specialization !== undefined) {
            this.suppressJoystickUntilPointerUp = shouldSuppressJoystickAfterUpgradeChoice(source);
            this.showChoiceReaction(index);
            this.animateChoiceExit(index);
            this.game.events.emit(gameEvents.corruptionSpecializationChosen, specialization.id);
            return;
        }
        const card = this.currentOffer.cards[index];
        if (card !== undefined) {
            this.suppressJoystickUntilPointerUp = shouldSuppressJoystickAfterUpgradeChoice(source);
            this.showChoiceReaction(index);
            this.animateChoiceExit(index);
            this.game.events.emit(gameEvents.upgradeChosen, card.id);
        }
    }

    private animateChoiceExit(selectedIndex: number): void {
        const exitingObjects = this.upgradeObjects;
        this.upgradeObjects = [];
        exitingObjects.forEach((object, objectIndex) => {
            if (object instanceof Phaser.GameObjects.Rectangle) object.disableInteractive();
            const target = object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform
                & Phaser.GameObjects.Components.Alpha & Phaser.GameObjects.Components.Depth;
            const plan = getChoiceExitPlan(objectIndex, selectedIndex);
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                target.destroy();
                return;
            }
            target.setDepth(target.depth + 4);
            this.tweens.killTweensOf(target);
            this.tweens.add({
                targets: target,
                y: target.y + plan.yOffset,
                scaleX: target.scaleX * plan.scaleMultiplier,
                scaleY: target.scaleY * plan.scaleMultiplier,
                alpha: 0,
                duration: choiceExitAnimationMs,
                ease: "Cubic.In",
                onComplete: () => {
                    if (target.active) target.destroy();
                },
            });
        });
    }

    private animateModalEntry(objects: readonly Phaser.GameObjects.GameObject[]): void {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        objects.forEach((object, index) => {
            const target = object as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform
                & Phaser.GameObjects.Components.Alpha;
            const targetY = target.y;
            target.setAlpha(0).setY(targetY + 16);
            this.tweens.add({
                targets: target,
                y: targetY,
                alpha: 1,
                duration: 180,
                delay: Math.min(index * 18, 90),
                ease: "Cubic.Out",
            });
        });
    }

    private showChoiceReaction(index: number): void {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const background = this.upgradeObjects[1 + index * 3];
        const x = background !== undefined && "x" in background ? Number(background.x) : 640;
        const flash = this.add.circle(x, 390, 92, 0xffd36a, 0.25).setScrollFactor(0).setDepth(36);
        this.tweens.add({
            targets: flash,
            alpha: 0,
            scale: 1.8,
            duration: 260,
            onComplete: () => flash.destroy(),
        });
    }

    private pulseHud(targets: readonly Phaser.GameObjects.GameObject[], emphasize = false): void {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (const target of targets) {
            this.tweens.killTweensOf(target);
            const alphaTarget = target as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Alpha;
            alphaTarget.setAlpha(1);
            this.tweens.add({
                targets: alphaTarget,
                alpha: emphasize ? 0.55 : 0.68,
                duration: 90,
                yoyo: true,
                ease: "Sine.InOut",
            });
        }
    }

    private getActiveChoiceCount(): number {
        return this.currentGateDraft.cards.length
            || this.currentCorruptionChoice.options.length
            || this.currentOffer.cards.length;
    }

    private refreshChoiceModalAvailability(): void {
        const choiceReason = this.currentGateDraft.cards.length > 0
            ? "gateDraft"
            : this.currentCorruptionChoice.options.length > 0
            ? "corruptionChoice"
            : this.currentOffer.cards.length > 0 ? "levelUp" : undefined;
        this.choiceInteractionBlocked = isChoiceModalBlocked(this.activePauseReasons, choiceReason);
        const showPauseMessage = !this.activePauseReasons.includes("collection")
            && !this.activePauseReasons.includes("settings") && shouldShowPauseMessage(this.activePauseReasons, choiceReason);
        this.pauseFrame.setVisible(showPauseMessage);
        this.pauseText.setVisible(showPauseMessage);
        this.gateDraftOverlay.setBlocked(this.choiceInteractionBlocked);
        for (const object of this.upgradeObjects) {
            object.setVisible(!this.choiceInteractionBlocked);
            if (object instanceof Phaser.GameObjects.Rectangle) {
                if (this.choiceInteractionBlocked) {
                    object.disableInteractive();
                } else {
                    object.setInteractive({ useHandCursor: true });
                }
            }
        }
    }

    private resetJoystick(): void {
        this.joystickPointerId = undefined;
        this.joystickKnob?.setPosition(joystickCenter.x, joystickCenter.y);
        this.game.events.emit(gameEvents.touchVectorChanged, { x: 0, y: 0 });
    }

    private isMobileDevice(): boolean {
        const navigatorWithClientHints = navigator as Navigator & {
            readonly userAgentData?: { readonly mobile?: boolean };
        };
        const userAgentDataMobile = navigatorWithClientHints.userAgentData?.mobile;
        return isRecognizedMobileDevice({
            ...(userAgentDataMobile === undefined ? {} : { userAgentDataMobile }),
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            maxTouchPoints: navigator.maxTouchPoints,
        });
    }

    private handleGateWarning(payload: GateWarningPayload): void {
        this.gateDirection = payload.direction;
        this.gateOffscreen = payload.offscreen ?? true;
        if (payload.underAttack) this.gateWarningRemainingMs = 1_400;
        if (payload.thresholds !== undefined) this.gateThresholdWarnings.enqueue(payload.thresholds);
        this.gateCompass.updateWarning(this.gateDirection, this.gateWarningRemainingMs > 0, this.gateOffscreen);
    }

    private cleanup(): void {
        this.gateCooldownHud.destroy();
        document.body.classList.remove("run-choice-active");
        this.scale.off(Phaser.Scale.Events.RESIZE, this.resizeCompactHud, this);
        this.compactHudGroups = [];
        this.game.events.off(gameEvents.pauseChanged, this.handlePauseChanged, this);
        this.game.events.off(gameEvents.runSnapshotChanged, this.handleRunSnapshotChanged, this);
        this.game.events.off(gameEvents.gateWarning, this.handleGateWarning, this);
        this.game.events.off(gameEvents.upgradeOfferChanged, this.handleUpgradeOfferChanged, this);
        this.game.events.off(gameEvents.upgradeUnlocked, this.handleUpgradeUnlocked, this);
        this.game.events.off(gameEvents.corruptionChoiceChanged, this.handleCorruptionChoiceChanged, this);
        this.game.events.off(gameEvents.gateDraftOfferChanged, this.handleGateDraftOfferChanged, this);
        this.game.events.off(gameEvents.gateAscended, this.handleGateAscended, this);
        this.game.events.off(gameEvents.crusadePhaseAnnounced, this.handleCrusadePhaseAnnounced, this);
        for (const key of this.choiceKeys) {
            key.destroy();
        }
        this.collectionPanel.destroy();
        this.game.events.off(gameEvents.collectionClose, this.handleCollectionClose, this);
        this.gateDraftOverlay.destroy();
        this.game.events.emit(gameEvents.touchVectorChanged, { x: 0, y: 0 });
    }
}
