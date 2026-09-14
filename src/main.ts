import { mountHellRootsHarness } from "./presentation/HellRootsHarness";
import { localizeDom } from "./i18n/LocalizedDom";
import { createDoctrineSmokeStorage } from "./playtest/DoctrineSmoke";
import { FullscreenControl } from "./presentation/FullscreenControl";
import Phaser from "phaser";

import "./style.css";
import "./abyss-ui.css";
import { BootScene } from "./scenes/BootScene";
import { HudScene } from "./scenes/HudScene";
import { ResultScene } from "./scenes/ResultScene";
import { RunScene } from "./scenes/RunScene";
import { StartScene } from "./scenes/StartScene";
import { MetaScene } from "./scenes/MetaScene";
import { ProceduralAudioController } from "./audio/ProceduralAudio";
import { MusicController, mountAudioControls } from "./audio/MusicController";
import { gameEvents, registryKeys } from "./gameEvents";
import { applySafeAreaVariables, resolveDevelopmentSafeArea } from "./playtest/SafeArea";
import { MetaProfileController } from "./meta/MetaProfileController";
import { MetaProfileStorage, resolveMetaStorage } from "./meta/MetaProfileStorage";
import { resolveDevelopmentRenderer } from "./playtest/MetaSmoke";

const developmentSafeArea = resolveDevelopmentSafeArea(import.meta.env.DEV, window.location.search);
const developmentRenderer = resolveDevelopmentRenderer(import.meta.env.DEV, window.location.search);
if (developmentSafeArea !== undefined) {
    applySafeAreaVariables(document.documentElement.style, developmentSafeArea);
}

const metaProfileController = new MetaProfileController(new MetaProfileStorage((import.meta.env.DEV ? createDoctrineSmokeStorage(window.location.search) : undefined) ?? resolveMetaStorage(window)));

const gameConfig: Phaser.Types.Core.GameConfig = {
    type: developmentRenderer === "canvas" ? Phaser.CANVAS : Phaser.AUTO,
    parent: "game",
    backgroundColor: "#0b0b12",
    width: 1280,
    height: 720,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
        default: "arcade",
        arcade: {
            debug: false,
        },
    },
    input: {
        activePointers: 2,
        gamepad: true,
    },
    callbacks: {
        preBoot: (game) => game.registry.set(registryKeys.metaProfileController, metaProfileController),
    },
    scene: [BootScene, StartScene, MetaScene, RunScene, HudScene, ResultScene],
};

const stopLocalization = localizeDom(document.body);
const game = new Phaser.Game(gameConfig);
const removeHellRootsHarness = import.meta.env.DEV || import.meta.env.VITE_HELL_ROOTS_PRIVATE === "1" ? mountHellRootsHarness(game) : undefined;
const versionLabel = document.createElement("span");
versionLabel.className = "game-version";
versionLabel.textContent = `v${__APP_VERSION__}`;
versionLabel.setAttribute("aria-label", `Wersja gry ${__APP_VERSION__}`);
document.body.append(versionLabel);
const refreshFullscreenSize = (): void => {
    window.requestAnimationFrame(() => game.scale.refresh());
};
document.addEventListener("fullscreenchange", refreshFullscreenSize);
document.addEventListener("webkitfullscreenchange", refreshFullscreenSize);
const audio = new ProceduralAudioController(game.events, window);
const music = new MusicController(window);
game.events.on(gameEvents.runStartConfirmed, () => music.startFromUserGesture());
const settingsControl = mountAudioControls(music, audio, document, window, (open) => {
    game.registry.set(registryKeys.settingsOpen, open);
    for (const scene of game.scene.getScenes(true)) scene.input.keyboard?.resetKeys();
    game.events.emit(gameEvents.settingsToggle, open);
});
game.events.on(gameEvents.settingsClose, settingsControl.close);
const fullscreenControl = new FullscreenControl(document.querySelector<HTMLElement>(".settings-menu__fullscreen")!);
window.addEventListener("beforeunload", () => {
    document.removeEventListener("fullscreenchange", refreshFullscreenSize);
    document.removeEventListener("webkitfullscreenchange", refreshFullscreenSize);
    removeHellRootsHarness?.();
    stopLocalization();
    fullscreenControl.destroy();
    game.events.off(gameEvents.settingsClose, settingsControl.close);
    settingsControl.destroy();
    music.destroy();
    audio.destroy();
}, { once: true });
