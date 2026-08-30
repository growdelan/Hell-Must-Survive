import Phaser from "phaser";

import type { EnemyRole } from "../combat/Combat";
import { leviathanAnimationTextureKey } from "./GameArt";
import type { GateShowcase } from "./GatePresentation";

export type LeviathanAnimationState = "idle" | "move" | "attack" | "hit" | "death";
export type LeviathanShowcase = `leviathan-${LeviathanAnimationState}` | `enemy-${EnemyRole}`
    | "gluttony" | "abyss" | "brood" | "gabriel"
    | "crimson-dominion" | "abyssal-dominion" | "infernal-brood" | "world" | GateShowcase;
export interface LeviathanShowcaseOptions {
    readonly showcase: LeviathanShowcase;
    readonly rank: 1 | 2 | 3;
    readonly hybrid: boolean;
    readonly ascended: boolean;
}

const statePriority: Readonly<Record<LeviathanAnimationState, number>> = {
    idle: 0,
    move: 1,
    attack: 2,
    hit: 3,
    death: 4,
};

const animationKeys: Readonly<Record<LeviathanAnimationState, string>> = {
    idle: "leviathan-idle-v1",
    move: "leviathan-move-v1",
    attack: "leviathan-attack-v1",
    hit: "leviathan-hit-v1",
    death: "leviathan-death-v1",
};

const transientDurationMs: Readonly<Record<"attack" | "hit", number>> = {
    attack: 190,
    hit: 240,
};

export interface LeviathanReactionTweenPlan {
    readonly alpha: number;
    readonly angle: number;
    readonly duration: number;
    readonly yoyo: boolean;
}

export function getLeviathanReactionTweenPlan(
    state: LeviathanAnimationState,
): LeviathanReactionTweenPlan | undefined {
    if (state === "hit") {
        return { alpha: 0.55, angle: -5, duration: 120, yoyo: true };
    }
    if (state === "death") {
        return { alpha: 0.28, angle: 14, duration: 420, yoyo: false };
    }
    return undefined;
}

export class LeviathanAnimationStateMachine {
    private transient: { readonly state: "attack" | "hit"; readonly untilMs: number } | undefined;
    private forced: LeviathanAnimationState | undefined;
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
        const current = this.transient;
        if (current !== undefined && current.untilMs > activeTimeMs
            && statePriority[current.state] > statePriority[state]) {
            return false;
        }
        this.transient = { state, untilMs: activeTimeMs + transientDurationMs[state] };
        return true;
    }

    public resolve(activeTimeMs: number, moving: boolean): LeviathanAnimationState {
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

    public force(state: LeviathanAnimationState | undefined): void {
        this.forced = state;
    }

    public reset(): void {
        this.transient = undefined;
        this.forced = undefined;
        this.dead = false;
    }
}

export function resolveLeviathanShowcase(isDevelopment: boolean, search: string): LeviathanShowcase | undefined {
    if (!isDevelopment) {
        return undefined;
    }
    const value = new URLSearchParams(search).get("presentationShowcase");
    const enemyShowcases: ReadonlySet<string> = new Set([
        "enemy-penitent", "enemy-crusader", "enemy-longbowman", "enemy-templar",
        "enemy-priest", "enemy-exorcist", "enemy-paladin", "enemy-siege-engine",
    ]);
    return value === "leviathan-idle" || value === "leviathan-move" || value === "leviathan-attack"
        || value === "leviathan-hit" || value === "leviathan-death" || value === "gluttony" || value === "abyss"
        || value === "brood" || value === "gabriel"
        || value === "world"
        || value === "crimson-dominion" || value === "abyssal-dominion" || value === "infernal-brood"
        || value === "gate-fire" || value === "gate-artillery" || value === "gate-sustain"
        || value === "gate-maw-brand"
        || enemyShowcases.has(value ?? "")
        ? value as LeviathanShowcase
        : undefined;
}

export function resolveLeviathanShowcaseOptions(
    isDevelopment: boolean,
    search: string,
): LeviathanShowcaseOptions | undefined {
    const showcase = resolveLeviathanShowcase(isDevelopment, search);
    if (showcase === undefined) {
        return undefined;
    }
    const parameters = new URLSearchParams(search);
    const requestedRank = Number(parameters.get("presentationRank") ?? 3);
    const rank = Math.max(1, Math.min(3, Math.floor(Number.isFinite(requestedRank) ? requestedRank : 3))) as 1 | 2 | 3;
    return {
        showcase,
        rank,
        hybrid: parameters.get("presentationHybrid") === "1",
        ascended: parameters.get("presentationAscended") === "1",
    };
}

export function registerLeviathanAnimations(scene: Phaser.Scene): void {
    const definitions: ReadonlyArray<{
        readonly state: LeviathanAnimationState;
        readonly frames: readonly number[];
        readonly frameRate: number;
        readonly repeat: number;
    }> = [
        { state: "idle", frames: [0, 1], frameRate: 3, repeat: -1 },
        { state: "move", frames: [2, 3], frameRate: 6, repeat: -1 },
        { state: "attack", frames: [4, 5], frameRate: 12, repeat: 0 },
        { state: "hit", frames: [6], frameRate: 1, repeat: 0 },
        { state: "death", frames: [7], frameRate: 1, repeat: 0 },
    ];
    for (const definition of definitions) {
        const key = animationKeys[definition.state];
        if (scene.anims.exists(key)) {
            continue;
        }
        scene.anims.create({
            key,
            frames: scene.anims.generateFrameNumbers(leviathanAnimationTextureKey, {
                frames: [...definition.frames],
            }),
            frameRate: definition.frameRate,
            repeat: definition.repeat,
        });
    }
}

export class LeviathanAnimator {
    private readonly stateMachine = new LeviathanAnimationStateMachine();
    private currentState: LeviathanAnimationState | undefined;
    private reactionTween: Phaser.Tweens.Tween | undefined;

    public constructor(private readonly sprite: Phaser.Physics.Arcade.Sprite) {}

    public update(activeTimeMs: number, moving: boolean): void {
        const state = this.stateMachine.resolve(activeTimeMs, moving);
        if (state === this.currentState) {
            return;
        }
        this.resetReactionVisuals();
        this.currentState = state;
        this.sprite.anims.play(animationKeys[state], true);
        const reaction = getLeviathanReactionTweenPlan(state);
        if (reaction !== undefined) {
            this.reactionTween = this.sprite.scene.tweens.add({
                targets: this.sprite,
                alpha: reaction.alpha,
                angle: reaction.angle,
                duration: reaction.duration,
                yoyo: reaction.yoyo,
                ease: state === "death" ? "Cubic.easeIn" : "Sine.easeInOut",
                onComplete: () => { this.reactionTween = undefined; },
            });
        }
    }

    public trigger(state: "attack" | "hit" | "death", activeTimeMs: number): void {
        if (this.stateMachine.trigger(state, activeTimeMs)) {
            this.currentState = undefined;
        }
    }

    public force(state: LeviathanAnimationState | undefined): void {
        this.stateMachine.force(state);
        this.currentState = undefined;
    }

    public setPaused(paused: boolean): void {
        if (paused) {
            this.sprite.anims.pause();
            this.reactionTween?.pause();
        } else {
            this.sprite.anims.resume();
            this.reactionTween?.resume();
        }
    }

    public reset(): void {
        this.stateMachine.reset();
        this.currentState = undefined;
        this.resetReactionVisuals();
        this.sprite.anims.stop();
        this.sprite.setFrame(0).clearTint().setAlpha(1).setRotation(0);
    }

    private resetReactionVisuals(): void {
        this.reactionTween?.remove();
        this.reactionTween = undefined;
        this.sprite.setAlpha(1).setAngle(0);
    }
}
