import Phaser from "phaser";

import "./style.css";

class BootScene extends Phaser.Scene {
    public constructor() {
        super("BootScene");
    }

    public create(): void {
        const { centerX, centerY } = this.cameras.main;

        this.add
            .text(centerX, centerY, "Hell Must Survive", {
                color: "#f4f4f5",
                fontFamily: "system-ui, sans-serif",
                fontSize: "42px",
            })
            .setOrigin(0.5);
    }
}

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
    scene: [BootScene],
};

new Phaser.Game(gameConfig);
