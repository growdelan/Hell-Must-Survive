import Phaser from "phaser";

import { gameEvents } from "../gameEvents";
import { InputVectorMixer, type InputSource, type InputVector } from "./InputVector";

const gamepadDeadzone = 0.18;

export class GameInputController {
    private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys;
    private readonly wasd: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
    private readonly mixer = new InputVectorMixer();
    private activeSource: InputSource = "keyboard";
    private gamepadMenuDown = false;
    private organStrikeDown = false;
    private readonly organStrikeKey: Phaser.Input.Keyboard.Key;
    private organStrikePending = false;
    private readonly requestOrganStrike = (): void => { this.organStrikePending = true; };

    public constructor(private readonly scene: Phaser.Scene) {
        const keyboard = scene.input.keyboard;

        if (keyboard === null) {
            throw new Error("Obsługa klawiatury Phaser nie jest dostępna.");
        }

        this.cursors = keyboard.createCursorKeys();
        this.organStrikeKey = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
        this.organStrikeKey.on("down", this.requestOrganStrike);
        this.wasd = keyboard.addKeys("W,A,S,D") as Record<
            "W" | "A" | "S" | "D",
            Phaser.Input.Keyboard.Key
        >;

        scene.game.events.on(gameEvents.touchVectorChanged, this.handleTouchVector, this);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            scene.game.events.off(gameEvents.touchVectorChanged, this.handleTouchVector, this);
            this.organStrikeKey.off("down", this.requestOrganStrike);
        });
    }

    public read(): InputVector {
        this.readKeyboard();
        this.readGamepad();

        const vector = this.mixer.getVector();
        if (vector.source !== this.activeSource) {
            this.activeSource = vector.source;
            this.scene.game.events.emit(gameEvents.inputSourceChanged, { source: vector.source });
            if (import.meta.env.DEV) {
                console.info("[M13_INPUT]", JSON.stringify({ source: vector.source }));
            }
        }

        return vector;
    }

    public consumeGamepadMenuPress(): boolean {
        const gamepad = this.getPrimaryGamepad();
        const menuDown = gamepad?.buttons[9]?.pressed ?? false;
        const pressed = menuDown && !this.gamepadMenuDown;
        this.gamepadMenuDown = menuDown;
        return pressed;
    }

    public consumeOrganStrike(): boolean {
        const down = this.getPrimaryGamepad()?.buttons[2]?.pressed ?? false;
        const pressed = this.organStrikePending || down && !this.organStrikeDown;
        this.organStrikePending = false;
        this.organStrikeDown = down;
        return pressed;
    }

    private readKeyboard(): void {
        const left = this.cursors.left.isDown || this.wasd.A.isDown;
        const right = this.cursors.right.isDown || this.wasd.D.isDown;
        const up = this.cursors.up.isDown || this.wasd.W.isDown;
        const down = this.cursors.down.isDown || this.wasd.S.isDown;

        this.mixer.updateSource("keyboard", Number(right) - Number(left), Number(down) - Number(up));
    }

    private readGamepad(): void {
        const gamepad = this.getPrimaryGamepad();

        if (gamepad === undefined) {
            this.mixer.updateSource("gamepad", 0, 0);
            return;
        }

        const axisX = Math.abs(gamepad.axes[0] ?? 0) >= gamepadDeadzone ? (gamepad.axes[0] ?? 0) : 0;
        const axisY = Math.abs(gamepad.axes[1] ?? 0) >= gamepadDeadzone ? (gamepad.axes[1] ?? 0) : 0;
        const dpadX = Number(gamepad.buttons[15]?.pressed ?? false) - Number(gamepad.buttons[14]?.pressed ?? false);
        const dpadY = Number(gamepad.buttons[13]?.pressed ?? false) - Number(gamepad.buttons[12]?.pressed ?? false);

        this.mixer.updateSource("gamepad", dpadX || axisX, dpadY || axisY);
    }

    private getPrimaryGamepad(): Gamepad | undefined {
        if (typeof navigator.getGamepads !== "function") {
            return undefined;
        }

        return [...navigator.getGamepads()].find((gamepad): gamepad is Gamepad => gamepad !== null);
    }

    private handleTouchVector(vector: Readonly<{ x: number; y: number }>): void {
        this.mixer.updateSource("touch", vector.x, vector.y);
    }
}
