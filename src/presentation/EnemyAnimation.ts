import Phaser from "phaser";

import type { EnemyRole } from "../combat/Combat";
import { enemyAnimationTextureKeys } from "./GameArt";

export type EnemyAnimationState = "idle" | "move" | "attack" | "hit" | "death";

const enemyRoles: readonly EnemyRole[] = [
    "penitent", "crusader", "longbowman", "templar", "priest", "exorcist", "paladin", "siege-engine",
];

const statePriority: Readonly<Record<EnemyAnimationState, number>> = {
    idle: 0,
    move: 1,
    attack: 2,
    hit: 3,
    death: 4,
};

const transientDurationMs: Readonly<Record<"attack" | "hit", number>> = {
    attack: 360,
    hit: 220,
};

function getAnimationKey(role: EnemyRole, state: EnemyAnimationState): string {
    return `enemy-${role}-${state}-v1`;
}

export class EnemyAnimationStateMachine {
    private transient: { readonly state: "attack" | "hit"; readonly untilMs: number } | undefined;
    private forced: EnemyAnimationState | undefined;
    private dead = false;

    public trigger(state: "attack" | "hit" | "death", activeTimeMs: number): boolean {
        if (this.dead) {
            return false;
        }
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

    public resolve(activeTimeMs: number, moving: boolean): EnemyAnimationState {
        if (this.forced !== undefined) {
            return this.forced;
        }
        if (this.dead) {
            return "death";
        }
        if (this.transient !== undefined && this.transient.untilMs > activeTimeMs) {
            return this.transient.state;
        }
        this.transient = undefined;
        return moving ? "move" : "idle";
    }

    public force(state: EnemyAnimationState | undefined): void {
        this.forced = state;
    }

    public reset(): void {
        this.transient = undefined;
        this.forced = undefined;
        this.dead = false;
    }
}

export function registerEnemyAnimations(scene: Phaser.Scene): void {
    const definitions: ReadonlyArray<{
        readonly state: EnemyAnimationState;
        readonly frames: readonly number[];
        readonly frameRate: number;
        readonly repeat: number;
    }> = [
        { state: "idle", frames: [0, 1], frameRate: 3, repeat: -1 },
        { state: "move", frames: [2, 3], frameRate: 6, repeat: -1 },
        { state: "attack", frames: [4, 5], frameRate: 8, repeat: 0 },
        { state: "hit", frames: [6], frameRate: 1, repeat: 0 },
        { state: "death", frames: [7], frameRate: 1, repeat: 0 },
    ];
    for (const role of enemyRoles) {
        for (const definition of definitions) {
            const key = getAnimationKey(role, definition.state);
            if (scene.anims.exists(key)) {
                continue;
            }
            scene.anims.create({
                key,
                frames: scene.anims.generateFrameNumbers(enemyAnimationTextureKeys[role], {
                    frames: [...definition.frames],
                }),
                frameRate: definition.frameRate,
                repeat: definition.repeat,
            });
        }
    }
}

export class EnemyAnimator {
    private readonly stateMachine = new EnemyAnimationStateMachine();
    private currentState: EnemyAnimationState | undefined;
    private hitFlashActive = false;

    public constructor(
        private readonly sprite: Phaser.GameObjects.Sprite,
        private readonly role: EnemyRole,
    ) {}

    public update(activeTimeMs: number, moving: boolean, hitFlashActive: boolean): void {
        if (hitFlashActive && !this.hitFlashActive) {
            this.trigger("hit", activeTimeMs);
        }
        this.hitFlashActive = hitFlashActive;
        const state = this.stateMachine.resolve(activeTimeMs, moving);
        if (state === this.currentState) {
            return;
        }
        this.currentState = state;
        this.sprite.anims.play(getAnimationKey(this.role, state), true);
    }

    public trigger(state: "attack" | "hit" | "death", activeTimeMs: number): void {
        if (this.stateMachine.trigger(state, activeTimeMs)) {
            this.currentState = undefined;
        }
    }

    public force(state: EnemyAnimationState | undefined): void {
        this.stateMachine.force(state);
        this.currentState = undefined;
    }

    public setPaused(paused: boolean): void {
        if (paused) {
            this.sprite.anims.pause();
        } else {
            this.sprite.anims.resume();
        }
    }

    public reset(): void {
        this.stateMachine.reset();
        this.currentState = undefined;
        this.hitFlashActive = false;
        this.sprite.anims.stop();
        this.sprite.setFrame(0).clearTint().setAlpha(1).setAngle(0);
    }
}
