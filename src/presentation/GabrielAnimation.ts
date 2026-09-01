import Phaser from "phaser";

import type { GabrielAttack } from "../combat/Gabriel";
import { gabrielAnimationTextureKey } from "./GameArt";

export type GabrielAnimationState = "entry" | "idle" | "move" | GabrielAttack | "hit" | "phase-two" | "death";

export const gabrielDeathPresentationMs = 620;

export const gabrielAnimationFrames: Readonly<Record<GabrielAnimationState, readonly number[]>> = Object.freeze({
    entry: [2, 3],
    idle: [0, 1],
    move: [2, 3],
    charge: [2, 4, 5],
    "wide-strike": [4, 5],
    aura: [0, 4, 0],
    beam: [1, 4, 5],
    hit: [6],
    "phase-two": [4, 5],
    death: [7],
});

export function shouldDelayGabrielDefeatPresentation(
    reason: string,
    skipDeathAnimation: boolean,
    proceduralArt: boolean,
): boolean {
    return reason === "gabriel-defeated" && !skipDeathAnimation && !proceduralArt;
}

const statePriority: Readonly<Record<GabrielAnimationState, number>> = {
    idle: 0,
    move: 1,
    entry: 2,
    charge: 2,
    "wide-strike": 2,
    aura: 2,
    beam: 2,
    hit: 3,
    "phase-two": 4,
    death: 5,
};

export function getGabrielAnimationKey(state: GabrielAnimationState): string {
    return `gabriel-${state}-v1`;
}

export class GabrielAnimationStateMachine {
    private transient: { readonly state: Exclude<GabrielAnimationState, "idle" | "move" | "death">; readonly untilMs: number }
        | undefined;
    private forced: GabrielAnimationState | undefined;
    private dead = false;

    public trigger(
        state: Exclude<GabrielAnimationState, "idle" | "move">,
        activeTimeMs: number,
        durationMs = state === "hit" ? 240 : 480,
    ): boolean {
        if (this.dead) return false;
        if (state === "death") {
            this.dead = true;
            this.transient = undefined;
            return true;
        }
        if (this.transient !== undefined && this.transient.untilMs > activeTimeMs
            && statePriority[this.transient.state] > statePriority[state]) {
            return false;
        }
        this.transient = { state, untilMs: activeTimeMs + Math.max(0, durationMs) };
        return true;
    }

    public resolve(activeTimeMs: number, moving: boolean): GabrielAnimationState {
        if (this.forced !== undefined) return this.forced;
        if (this.dead) return "death";
        if (this.transient !== undefined && this.transient.untilMs > activeTimeMs) return this.transient.state;
        this.transient = undefined;
        return moving ? "move" : "idle";
    }

    public force(state: GabrielAnimationState | undefined): void {
        this.forced = state;
    }

    public reset(): void {
        this.transient = undefined;
        this.forced = undefined;
        this.dead = false;
    }
}

export function registerGabrielAnimations(scene: Phaser.Scene): void {
    const definitions: ReadonlyArray<{
        readonly state: GabrielAnimationState;
        readonly frames: readonly number[];
        readonly frameRate: number;
        readonly repeat: number;
    }> = [
        { state: "entry", frames: gabrielAnimationFrames.entry, frameRate: 5, repeat: 0 },
        { state: "idle", frames: gabrielAnimationFrames.idle, frameRate: 3, repeat: -1 },
        { state: "move", frames: gabrielAnimationFrames.move, frameRate: 6, repeat: -1 },
        { state: "charge", frames: gabrielAnimationFrames.charge, frameRate: 7, repeat: 0 },
        { state: "wide-strike", frames: gabrielAnimationFrames["wide-strike"], frameRate: 7, repeat: 0 },
        { state: "aura", frames: gabrielAnimationFrames.aura, frameRate: 6, repeat: 0 },
        { state: "beam", frames: gabrielAnimationFrames.beam, frameRate: 6, repeat: 0 },
        { state: "hit", frames: gabrielAnimationFrames.hit, frameRate: 1, repeat: 0 },
        { state: "phase-two", frames: gabrielAnimationFrames["phase-two"], frameRate: 5, repeat: -1 },
        { state: "death", frames: gabrielAnimationFrames.death, frameRate: 1, repeat: 0 },
    ];
    for (const definition of definitions) {
        const key = getGabrielAnimationKey(definition.state);
        if (scene.anims.exists(key)) continue;
        scene.anims.create({
            key,
            frames: scene.anims.generateFrameNumbers(gabrielAnimationTextureKey, { frames: [...definition.frames] }),
            frameRate: definition.frameRate,
            repeat: definition.repeat,
        });
    }
}

export class GabrielAnimator {
    private readonly stateMachine = new GabrielAnimationStateMachine();
    private currentState: GabrielAnimationState | undefined;

    public constructor(private readonly sprite: Phaser.GameObjects.Sprite) {}

    public update(activeTimeMs: number, moving: boolean): void {
        const state = this.stateMachine.resolve(activeTimeMs, moving);
        if (state === this.currentState) return;
        this.currentState = state;
        this.sprite.anims.play(getGabrielAnimationKey(state), true);
    }

    public trigger(
        state: Exclude<GabrielAnimationState, "idle" | "move">,
        activeTimeMs: number,
        durationMs?: number,
    ): void {
        if (this.stateMachine.trigger(state, activeTimeMs, durationMs)) this.currentState = undefined;
    }

    public force(state: GabrielAnimationState | undefined): void {
        this.stateMachine.force(state);
        this.currentState = undefined;
    }

    public setPaused(paused: boolean): void {
        if (paused) this.sprite.anims.pause(); else this.sprite.anims.resume();
    }

    public reset(): void {
        this.stateMachine.reset();
        this.currentState = undefined;
        this.sprite.anims.stop();
        this.sprite.setFrame(0).clearTint().setAlpha(1).setAngle(0);
    }
}
