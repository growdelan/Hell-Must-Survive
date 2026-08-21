import Phaser from "phaser";

import {
    gameEvents,
    registryKeys,
    type GateWarningPayload,
    type InputSourceChangedPayload,
    type PauseChangedPayload,
    type RunSnapshotPayload,
} from "../gameEvents";
import type { PauseReason } from "../run/PauseReasons";

const joystickRadius = 72;
const joystickCenter = new Phaser.Math.Vector2(120, 600);

const pauseLabels: Record<PauseReason, string> = {
    manual: "PAUZA",
    blur: "BRAK FOKUSU",
    portrait: "OBRÓĆ URZĄDZENIE DO LANDSCAPE",
    levelUp: "WYBÓR ULEPSZENIA",
};

export class HudScene extends Phaser.Scene {
    private pauseBackdrop!: Phaser.GameObjects.Rectangle;
    private pauseText!: Phaser.GameObjects.Text;
    private inputText!: Phaser.GameObjects.Text;
    private joystickKnob!: Phaser.GameObjects.Arc;
    private joystickPointerId: number | undefined;
    private leviathanHpBar!: Phaser.GameObjects.Rectangle;
    private gateHpBar!: Phaser.GameObjects.Rectangle;
    private leviathanHpText!: Phaser.GameObjects.Text;
    private gateHpText!: Phaser.GameObjects.Text;
    private timerText!: Phaser.GameObjects.Text;
    private gateWarningText!: Phaser.GameObjects.Text;
    private gateWarningRemainingMs = 0;

    public constructor() {
        super("HudScene");
    }

    public create(): void {
        this.gateWarningRemainingMs = 0;
        this.joystickPointerId = undefined;
        this.add
            .text(32, 18, "LEWIATAN", {
                color: "#f3c76b",
                fontFamily: "system-ui, sans-serif",
                fontSize: "24px",
                fontStyle: "bold",
            })
            .setScrollFactor(0);
        this.add
            .text(32, 98, "Ruch: WASD / strzałki / gamepad / dotyk   •   Pauza: Esc / Menu", {
                color: "#d2c5d6",
                fontFamily: "system-ui, sans-serif",
                fontSize: "16px",
            })
            .setScrollFactor(0);

        this.createHealthBars();
        this.timerText = this.add.text(640, 26, "00:00", {
            color: "#f4f4f5",
            fontFamily: "system-ui, sans-serif",
            fontSize: "27px",
            fontStyle: "bold",
        }).setOrigin(0.5, 0).setScrollFactor(0);
        this.gateWarningText = this.add.text(640, 130, "", {
            align: "center",
            backgroundColor: "#6b1620",
            color: "#ffe4a8",
            fontFamily: "system-ui, sans-serif",
            fontSize: "23px",
            fontStyle: "bold",
            padding: { x: 18, y: 10 },
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(8).setVisible(false);

        this.inputText = this.add
            .text(1248, 100, "WEJŚCIE: KLAWIATURA", {
                color: "#a99bad",
                fontFamily: "system-ui, sans-serif",
                fontSize: "15px",
            })
            .setOrigin(1, 0)
            .setScrollFactor(0);

        this.createJoystick();

        this.pauseBackdrop = this.add
            .rectangle(640, 360, 1280, 720, 0x07070a, 0.78)
            .setScrollFactor(0)
            .setDepth(20)
            .setVisible(false);
        this.pauseText = this.add
            .text(640, 360, "", {
                align: "center",
                color: "#f4f4f5",
                fontFamily: "system-ui, sans-serif",
                fontSize: "34px",
                fontStyle: "bold",
                wordWrap: { width: 920 },
            })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(21)
            .setVisible(false);

        this.game.events.on(gameEvents.pauseChanged, this.handlePauseChanged, this);
        this.game.events.on(gameEvents.inputSourceChanged, this.handleInputSourceChanged, this);
        this.game.events.on(gameEvents.runSnapshotChanged, this.handleRunSnapshotChanged, this);
        this.game.events.on(gameEvents.gateWarning, this.handleGateWarning, this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);

        const initialPauseState = this.registry.get(registryKeys.pauseState) as PauseChangedPayload | undefined;
        if (initialPauseState !== undefined) {
            this.handlePauseChanged(initialPauseState);
        }
        const initialSnapshot = this.registry.get(registryKeys.runSnapshot) as RunSnapshotPayload | undefined;
        if (initialSnapshot !== undefined) {
            this.handleRunSnapshotChanged(initialSnapshot);
        }
    }

    public update(_time: number, delta: number): void {
        this.gateWarningRemainingMs = Math.max(0, this.gateWarningRemainingMs - delta);
        if (this.gateWarningRemainingMs === 0) {
            this.gateWarningText.setVisible(false);
        }
    }

    private createHealthBars(): void {
        this.add.rectangle(32, 55, 310, 24, 0x120d14, 0.94).setOrigin(0, 0).setStrokeStyle(2, 0x5f465d).setScrollFactor(0);
        this.leviathanHpBar = this.add.rectangle(34, 57, 306, 20, 0xb52d38, 1).setOrigin(0, 0).setScrollFactor(0);
        this.leviathanHpText = this.add.text(187, 67, "", {
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            fontSize: "14px",
            fontStyle: "bold",
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(1248, 58, "WROTA PIEKŁA", {
            color: "#f3c76b",
            fontFamily: "system-ui, sans-serif",
            fontSize: "20px",
            fontStyle: "bold",
        }).setOrigin(1, 1).setScrollFactor(0);
        this.add.rectangle(938, 62, 310, 24, 0x120d14, 0.94).setOrigin(0, 0).setStrokeStyle(2, 0x5f465d).setScrollFactor(0);
        this.gateHpBar = this.add.rectangle(940, 64, 306, 20, 0xe27232, 1).setOrigin(0, 0).setScrollFactor(0);
        this.gateHpText = this.add.text(1093, 74, "", {
            color: "#ffffff",
            fontFamily: "system-ui, sans-serif",
            fontSize: "14px",
            fontStyle: "bold",
        }).setOrigin(0.5).setScrollFactor(0);
    }

    private createJoystick(): void {
        this.add.circle(joystickCenter.x, joystickCenter.y, joystickRadius, 0x211a2a, 0.72)
            .setStrokeStyle(3, 0x9d849f, 0.8)
            .setScrollFactor(0)
            .setInteractive();
        this.joystickKnob = this.add.circle(joystickCenter.x, joystickCenter.y, 30, 0xd7b75e, 0.85)
            .setScrollFactor(0);

        this.input.on(Phaser.Input.Events.POINTER_DOWN, this.handlePointerDown, this);
        this.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove, this);
        this.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp, this);
        this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.handlePointerUp, this);
    }

    private handlePointerDown(pointer: Phaser.Input.Pointer): void {
        if (Phaser.Math.Distance.Between(pointer.x, pointer.y, joystickCenter.x, joystickCenter.y) <= joystickRadius * 1.35) {
            this.joystickPointerId = pointer.id;
            this.updateJoystick(pointer);
        }
    }

    private handlePointerMove(pointer: Phaser.Input.Pointer): void {
        if (pointer.id === this.joystickPointerId && pointer.isDown) {
            this.updateJoystick(pointer);
        }
    }

    private handlePointerUp(pointer: Phaser.Input.Pointer): void {
        if (pointer.id !== this.joystickPointerId) {
            return;
        }

        this.joystickPointerId = undefined;
        this.joystickKnob.setPosition(joystickCenter.x, joystickCenter.y);
        this.game.events.emit(gameEvents.touchVectorChanged, { x: 0, y: 0 });
    }

    private updateJoystick(pointer: Phaser.Input.Pointer): void {
        const offset = new Phaser.Math.Vector2(pointer.x - joystickCenter.x, pointer.y - joystickCenter.y);
        if (offset.length() > joystickRadius) {
            offset.setLength(joystickRadius);
        }

        this.joystickKnob.setPosition(joystickCenter.x + offset.x, joystickCenter.y + offset.y);
        this.game.events.emit(gameEvents.touchVectorChanged, {
            x: offset.x / joystickRadius,
            y: offset.y / joystickRadius,
        });
    }

    private handlePauseChanged(payload: PauseChangedPayload): void {
        this.pauseBackdrop.setVisible(payload.paused);
        this.pauseText
            .setText(payload.reasons.map((reason) => pauseLabels[reason]).join("\n\n"))
            .setVisible(payload.paused);
    }

    private handleInputSourceChanged(payload: InputSourceChangedPayload): void {
        const labels = { keyboard: "KLAWIATURA", gamepad: "GAMEPAD", touch: "DOTYK" } as const;
        this.inputText.setText(`WEJŚCIE: ${labels[payload.source]}`);
    }

    private handleRunSnapshotChanged(snapshot: RunSnapshotPayload): void {
        this.leviathanHpBar.setScale(Math.max(0, snapshot.leviathanHp / snapshot.leviathanMaxHp), 1);
        this.gateHpBar.setScale(Math.max(0, snapshot.gateHp / snapshot.gateMaxHp), 1);
        this.leviathanHpText.setText(`${Math.ceil(snapshot.leviathanHp)} / ${snapshot.leviathanMaxHp}`);
        this.gateHpText.setText(`${Math.ceil(snapshot.gateHp)} / ${snapshot.gateMaxHp}`);

        const totalSeconds = Math.floor(snapshot.activeTimeMs / 1000);
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
        const seconds = (totalSeconds % 60).toString().padStart(2, "0");
        this.timerText.setText(`${minutes}:${seconds}`);
    }

    private handleGateWarning(payload: GateWarningPayload): void {
        const arrows = { lewo: "←", prawo: "→", góra: "↑", dół: "↓" } as const;
        this.gateWarningRemainingMs = 1400;
        this.gateWarningText.setText(`${arrows[payload.direction]}  WROTA SĄ ATAKOWANE  ${arrows[payload.direction]}`).setVisible(true);
    }

    private cleanup(): void {
        this.game.events.off(gameEvents.pauseChanged, this.handlePauseChanged, this);
        this.game.events.off(gameEvents.inputSourceChanged, this.handleInputSourceChanged, this);
        this.game.events.off(gameEvents.runSnapshotChanged, this.handleRunSnapshotChanged, this);
        this.game.events.off(gameEvents.gateWarning, this.handleGateWarning, this);
        this.game.events.emit(gameEvents.touchVectorChanged, { x: 0, y: 0 });
    }
}
