import Phaser from "phaser";

import type { BroodKind } from "../progression/Hellspawn";
import { broodAnimationTextureKeys } from "./GameArt";

export type BroodAnimationState = "idle" | "move" | "attack" | "birth" | "hit" | "death";

const broodKinds: readonly BroodKind[] = ["larva", "parasite", "hellspawn", "imp"];

const statePriority: Readonly<Record<BroodAnimationState, number>> = {
    idle: 0,
    move: 1,
    attack: 2,
    birth: 3,
    hit: 4,
    death: 5,
};

const transientDurationMs: Readonly<Record<"attack" | "birth" | "hit", number>> = {
    attack: 300,
    birth: 420,
    hit: 180,
};

export function getBroodDisplayWidth(kind: BroodKind): number {
    if (kind === "larva") return 24;
    if (kind === "parasite") return 22;
    if (kind === "imp") return 30;
    return 38;
}

function getAnimationKey(kind: BroodKind, state: BroodAnimationState): string {
    return `brood-${kind}-${state}-v1`;
}

export class BroodAnimationStateMachine {
    private transient: { readonly state: "attack" | "birth" | "hit"; readonly untilMs: number } | undefined;
    private forced: BroodAnimationState | undefined;
    private dead = false;

    public trigger(state: "attack" | "birth" | "hit" | "death", activeTimeMs: number): boolean {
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
        this.transient = { state, untilMs: activeTimeMs + transientDurationMs[state] };
        return true;
    }

    public resolve(activeTimeMs: number, moving: boolean): BroodAnimationState {
        if (this.forced !== undefined) return this.forced;
        if (this.dead) return "death";
        if (this.transient !== undefined && this.transient.untilMs > activeTimeMs) return this.transient.state;
        this.transient = undefined;
        return moving ? "move" : "idle";
    }

    public force(state: BroodAnimationState | undefined): void {
        this.forced = state;
    }

    public reset(): void {
        this.transient = undefined;
        this.forced = undefined;
        this.dead = false;
    }
}

export function registerBroodAnimations(scene: Phaser.Scene): void {
    const definitions: ReadonlyArray<{
        readonly state: BroodAnimationState;
        readonly frames: readonly number[];
        readonly frameRate: number;
        readonly repeat: number;
    }> = [
        { state: "idle", frames: [0, 1], frameRate: 3, repeat: -1 },
        { state: "move", frames: [2, 3], frameRate: 7, repeat: -1 },
        { state: "attack", frames: [4, 5], frameRate: 10, repeat: 0 },
        { state: "birth", frames: [4, 5], frameRate: 7, repeat: 0 },
        { state: "hit", frames: [6], frameRate: 1, repeat: 0 },
        { state: "death", frames: [7], frameRate: 1, repeat: 0 },
    ];
    for (const kind of broodKinds) {
        for (const definition of definitions) {
            const key = getAnimationKey(kind, definition.state);
            if (scene.anims.exists(key)) continue;
            scene.anims.create({
                key,
                frames: scene.anims.generateFrameNumbers(broodAnimationTextureKeys[kind], {
                    frames: [...definition.frames],
                }),
                frameRate: definition.frameRate,
                repeat: definition.repeat,
            });
        }
    }
}

export class BroodAnimator {
    private readonly stateMachine = new BroodAnimationStateMachine();
    private currentState: BroodAnimationState | undefined;
    private kind: BroodKind | undefined;

    public constructor(private readonly sprite: Phaser.GameObjects.Sprite) {}

    public update(kind: BroodKind, activeTimeMs: number, moving: boolean): void {
        this.setKind(kind);
        const state = this.stateMachine.resolve(activeTimeMs, moving);
        if (state === this.currentState) return;
        this.currentState = state;
        this.sprite.anims.play(getAnimationKey(kind, state), true);
    }

    public trigger(state: "attack" | "birth" | "hit" | "death", activeTimeMs: number): void {
        if (this.stateMachine.trigger(state, activeTimeMs)) this.currentState = undefined;
    }

    public force(state: BroodAnimationState | undefined): void {
        this.stateMachine.force(state);
        this.currentState = undefined;
    }

    public setPaused(paused: boolean): void {
        if (paused) this.sprite.anims.pause(); else this.sprite.anims.resume();
    }

    public reset(kind?: BroodKind): void {
        this.stateMachine.reset();
        this.currentState = undefined;
        this.kind = undefined;
        this.sprite.anims.stop();
        this.sprite.clearTint().setAlpha(1).setAngle(0).setFrame(0);
        if (kind !== undefined) this.setKind(kind);
    }

    private setKind(kind: BroodKind): void {
        if (kind === this.kind) return;
        this.kind = kind;
        this.currentState = undefined;
        this.sprite.setTexture(broodAnimationTextureKeys[kind], 0);
        const width = getBroodDisplayWidth(kind);
        this.sprite.setDisplaySize(width, width * 1.25);
    }
}

export function setBroodAnimatorsPaused(
    animators: readonly (BroodAnimator | undefined)[],
    paused: boolean,
): void {
    for (const animator of animators) animator?.setPaused(paused);
}
