import Phaser from "phaser";

import { gameEvents, registryKeys, type PauseChangedPayload } from "../gameEvents";
import { GameInputController } from "../input/GameInputController";
import { PauseReasons, type PauseReason } from "../run/PauseReasons";

const worldWidth = 2400;
const worldHeight = 1600;
const playerSpeed = 260;

export class RunScene extends Phaser.Scene {
    private inputController!: GameInputController;
    private leviathan!: Phaser.Physics.Arcade.Image;
    private pauseKey!: Phaser.Input.Keyboard.Key;
    private readonly pauseReasons = new PauseReasons();

    public constructor() {
        super("RunScene");
    }

    public create(): void {
        this.createArena();
        this.createLeviathanTexture();

        this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
        this.leviathan = this.physics.add.image(worldWidth / 2, worldHeight / 2, "leviathan-placeholder");
        this.leviathan.setCircle(42, 14, 14).setCollideWorldBounds(true).setDepth(2);

        this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
        this.cameras.main.startFollow(this.leviathan, true, 0.12, 0.12);

        this.inputController = new GameInputController(this);
        this.pauseKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);

        window.addEventListener("blur", this.handleBlur);
        window.addEventListener("focus", this.handleFocus);
        document.addEventListener("visibilitychange", this.handleVisibilityChange);
        window.addEventListener("resize", this.handleOrientationChange);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
        this.handleOrientationChange();
        this.emitPauseState();
    }

    public update(): void {
        if (Phaser.Input.Keyboard.JustDown(this.pauseKey) || this.inputController.consumeGamepadMenuPress()) {
            this.pauseReasons.toggle("manual");
            this.applyPauseState();
        }

        const input = this.inputController.read();

        if (this.pauseReasons.isPaused) {
            this.leviathan.setVelocity(0, 0);
            return;
        }

        this.leviathan.setVelocity(input.x * playerSpeed, input.y * playerSpeed);
    }

    private createArena(): void {
        this.cameras.main.setBackgroundColor("#120f17");

        const graphics = this.add.graphics();
        graphics.fillStyle(0x181321, 1).fillRect(0, 0, worldWidth, worldHeight);
        graphics.lineStyle(2, 0x34263f, 0.55);

        for (let x = 0; x <= worldWidth; x += 160) {
            graphics.lineBetween(x, 0, x, worldHeight);
        }
        for (let y = 0; y <= worldHeight; y += 160) {
            graphics.lineBetween(0, y, worldWidth, y);
        }

        graphics.lineStyle(14, 0x9c2d36, 0.75).strokeRect(7, 7, worldWidth - 14, worldHeight - 14);
        this.add
            .text(worldWidth / 2, worldHeight / 2 + 120, "ARENA POTĘPIENIA", {
                color: "#604658",
                fontFamily: "system-ui, sans-serif",
                fontSize: "52px",
                fontStyle: "bold",
            })
            .setOrigin(0.5);
    }

    private createLeviathanTexture(): void {
        if (this.textures.exists("leviathan-placeholder")) {
            return;
        }

        const graphics = this.make.graphics({ x: 0, y: 0 });
        graphics.fillStyle(0x6b1521, 1).fillCircle(56, 56, 48);
        graphics.lineStyle(6, 0xe14b43, 1).strokeCircle(56, 56, 48);
        graphics.fillStyle(0xf0b95d, 1).fillCircle(39, 44, 7).fillCircle(73, 44, 7);
        graphics.fillStyle(0x17080b, 1).fillEllipse(56, 72, 48, 18);
        graphics.generateTexture("leviathan-placeholder", 112, 112);
        graphics.destroy();
    }

    private setPauseReason(reason: PauseReason, active: boolean): void {
        this.pauseReasons.set(reason, active);
        this.applyPauseState();
    }

    private applyPauseState(): void {
        if (this.pauseReasons.isPaused) {
            this.physics.world.pause();
            this.leviathan?.setVelocity(0, 0);
        } else {
            this.physics.world.resume();
        }

        this.emitPauseState();
    }

    private emitPauseState(): void {
        const payload: PauseChangedPayload = {
            paused: this.pauseReasons.isPaused,
            reasons: this.pauseReasons.reasons,
        };
        this.registry.set(registryKeys.pauseState, payload);
        this.game.events.emit(gameEvents.pauseChanged, payload);
    }

    private readonly handleBlur = (): void => {
        this.setPauseReason("blur", true);
    };

    private readonly handleFocus = (): void => {
        if (!document.hidden) {
            this.setPauseReason("blur", false);
        }
    };

    private readonly handleVisibilityChange = (): void => {
        this.setPauseReason("blur", document.hidden);
    };

    private readonly handleOrientationChange = (): void => {
        this.setPauseReason("portrait", window.innerHeight > window.innerWidth);
    };

    private cleanup(): void {
        window.removeEventListener("blur", this.handleBlur);
        window.removeEventListener("focus", this.handleFocus);
        document.removeEventListener("visibilitychange", this.handleVisibilityChange);
        window.removeEventListener("resize", this.handleOrientationChange);
    }
}
