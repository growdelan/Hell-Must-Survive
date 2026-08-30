import Phaser from "phaser";

import { leviathanVfxTextureKeys } from "./GameArt";

export type GluttonyVfxAction = "devour" | "rupture" | "heal" | "second-mouth";
export type AbyssVfxAction = "strike" | "pull" | "feeding";

interface VfxAnimationDefinition {
    readonly key: string;
    readonly texture: string;
    readonly frames: readonly number[];
    readonly frameRate: number;
}

const gluttonyDefinitions: Readonly<Record<GluttonyVfxAction, VfxAnimationDefinition>> = {
    devour: { key: "vfx-gluttony-devour-v1", texture: leviathanVfxTextureKeys.gluttony, frames: [0, 1, 2, 3], frameRate: 14 },
    rupture: { key: "vfx-gluttony-rupture-v1", texture: leviathanVfxTextureKeys.gluttony, frames: [4, 5, 6, 7], frameRate: 13 },
    heal: { key: "vfx-gluttony-heal-v1", texture: leviathanVfxTextureKeys.gluttony, frames: [8, 9], frameRate: 7 },
    "second-mouth": { key: "vfx-gluttony-second-mouth-v1", texture: leviathanVfxTextureKeys.gluttony, frames: [10, 11], frameRate: 12 },
};

const abyssDefinitions: Readonly<Record<AbyssVfxAction, VfxAnimationDefinition>> = {
    strike: { key: "vfx-abyss-strike-v1", texture: leviathanVfxTextureKeys.abyss, frames: [0, 1, 2, 3], frameRate: 15 },
    pull: { key: "vfx-abyss-pull-v1", texture: leviathanVfxTextureKeys.abyss, frames: [4, 5, 6, 7], frameRate: 14 },
    feeding: { key: "vfx-abyss-feeding-v1", texture: leviathanVfxTextureKeys.abyss, frames: [8, 9, 10, 11], frameRate: 13 },
};

export class ReusableVfxSlotPool {
    private readonly active: boolean[];

    public constructor(capacity: number) {
        this.active = Array.from({ length: Math.max(0, Math.floor(capacity)) }, () => false);
    }

    public acquire(): number | undefined {
        const index = this.active.indexOf(false);
        if (index < 0) {
            return undefined;
        }
        this.active[index] = true;
        return index;
    }

    public release(index: number): void {
        if (index >= 0 && index < this.active.length) {
            this.active[index] = false;
        }
    }

    public reset(): void {
        this.active.fill(false);
    }

    public get activeCount(): number {
        return this.active.filter(Boolean).length;
    }
}

function registerVfxAnimations(scene: Phaser.Scene): void {
    for (const definition of [...Object.values(gluttonyDefinitions), ...Object.values(abyssDefinitions)]) {
        if (scene.anims.exists(definition.key)) {
            continue;
        }
        scene.anims.create({
            key: definition.key,
            frames: scene.anims.generateFrameNumbers(definition.texture, { frames: [...definition.frames] }),
            frameRate: definition.frameRate,
            repeat: 0,
            hideOnComplete: true,
        });
    }
}

export class LeviathanActionVfx {
    private readonly spriteSlots = new ReusableVfxSlotPool(14);
    private readonly sprites: Phaser.GameObjects.Sprite[];
    private readonly strikeSlots = new ReusableVfxSlotPool(10);
    private readonly strikes: Phaser.GameObjects.Arc[];
    private readonly strikeTweens = new Map<number, Phaser.Tweens.Tween>();

    public constructor(private readonly scene: Phaser.Scene) {
        registerVfxAnimations(scene);
        this.sprites = Array.from({ length: 14 }, () => scene.add.sprite(0, 0, leviathanVfxTextureKeys.gluttony)
            .setDepth(4.2)
            .setVisible(false));
        this.strikes = Array.from({ length: 10 }, () => scene.add.circle(0, 0, 7, 0xe95835, 0.96)
            .setStrokeStyle(2, 0xffb07a, 0.9)
            .setDepth(4.15)
            .setVisible(false));
    }

    public playBasicStrike(from: Phaser.Types.Math.Vector2Like, to: Phaser.Types.Math.Vector2Like): void {
        const index = this.strikeSlots.acquire();
        if (index === undefined) {
            return;
        }
        const strike = this.strikes[index]!;
        strike.setPosition(from.x ?? 0, from.y ?? 0).setScale(0.7).setAlpha(1).setVisible(true);
        const tween = this.scene.tweens.add({
            targets: strike,
            x: to.x ?? 0,
            y: to.y ?? 0,
            scale: 1.65,
            alpha: 0,
            duration: 125,
            ease: "Quad.easeOut",
            onComplete: () => this.releaseStrike(index),
        });
        this.strikeTweens.set(index, tween);
    }

    public playGluttony(
        action: GluttonyVfxAction,
        position: Phaser.Types.Math.Vector2Like,
        rotation = 0,
        displaySize = 170,
    ): void {
        this.playSprite(gluttonyDefinitions[action], position, rotation, displaySize);
    }

    public playAbyss(
        action: AbyssVfxAction,
        position: Phaser.Types.Math.Vector2Like,
        rotation = 0,
        displaySize = 190,
    ): void {
        this.playSprite(abyssDefinitions[action], position, rotation, displaySize);
    }

    public setPaused(paused: boolean): void {
        for (const sprite of this.sprites) {
            if (paused) sprite.anims.pause();
            else sprite.anims.resume();
        }
        for (const tween of this.strikeTweens.values()) {
            if (paused) tween.pause();
            else tween.resume();
        }
    }

    public reset(): void {
        this.spriteSlots.reset();
        this.strikeSlots.reset();
        for (const sprite of this.sprites) {
            if (sprite.scene === undefined) {
                continue;
            }
            sprite.removeAllListeners(Phaser.Animations.Events.ANIMATION_COMPLETE);
            sprite.anims.stop();
            sprite.setVisible(false).setAlpha(1).setScale(1).setRotation(0).clearTint();
        }
        for (const tween of this.strikeTweens.values()) {
            tween.remove();
        }
        this.strikeTweens.clear();
        for (const strike of this.strikes) {
            if (strike.scene === undefined) {
                continue;
            }
            strike.setVisible(false).setAlpha(1).setScale(1).setRotation(0);
        }
    }

    public destroy(): void {
        this.reset();
        this.sprites.forEach((sprite) => {
            if (sprite.scene !== undefined) {
                sprite.destroy();
            }
        });
        this.strikes.forEach((strike) => {
            if (strike.scene !== undefined) {
                strike.destroy();
            }
        });
    }

    private playSprite(
        definition: VfxAnimationDefinition,
        position: Phaser.Types.Math.Vector2Like,
        rotation: number,
        displaySize: number,
    ): void {
        const index = this.spriteSlots.acquire();
        if (index === undefined) {
            return;
        }
        const sprite = this.sprites[index]!;
        sprite.removeAllListeners(Phaser.Animations.Events.ANIMATION_COMPLETE);
        sprite.setTexture(definition.texture)
            .setPosition(position.x ?? 0, position.y ?? 0)
            .setDisplaySize(displaySize, displaySize)
            .setRotation(rotation)
            .setAlpha(1)
            .setVisible(true);
        sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            sprite.setVisible(false).setAlpha(1).setScale(1).setRotation(0).clearTint();
            this.spriteSlots.release(index);
        });
        sprite.anims.play(definition.key, true);
    }

    private releaseStrike(index: number): void {
        const strike = this.strikes[index];
        strike?.setVisible(false).setAlpha(1).setScale(1).setRotation(0);
        this.strikeTweens.delete(index);
        this.strikeSlots.release(index);
    }
}
