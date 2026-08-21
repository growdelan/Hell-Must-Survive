import Phaser from "phaser";

import "./style.css";
import { BootScene } from "./scenes/BootScene";
import { HudScene } from "./scenes/HudScene";
import { ResultScene } from "./scenes/ResultScene";
import { RunScene } from "./scenes/RunScene";

const gameConfig: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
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
    scene: [BootScene, RunScene, HudScene, ResultScene],
};

new Phaser.Game(gameConfig);
