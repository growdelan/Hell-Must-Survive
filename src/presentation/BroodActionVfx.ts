import Phaser from "phaser";

import type { BroodKind } from "../progression/Hellspawn";
import { broodActionTextureKey, broodAnimationTextureKeys } from "./GameArt";
import { getBroodDisplayWidth } from "./BroodAnimation";
import { InfernalSpinesVfx } from "./InfernalSpinesVfx";

interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

interface IdentifiedWorldPoint extends WorldPoint {
    readonly id: number;
}

export type BroodVfxVariant = "spike" | "spike-impact" | "infection" | "birth" | "attack"
    | "explosion" | "brood-feast" | "tentacled-brood";

const variantFrames: Readonly<Record<BroodVfxVariant, number>> = {
    spike: 0,
    "spike-impact": 1,
    infection: 2,
    birth: 3,
    attack: 4,
    explosion: 5,
    "brood-feast": 6,
    "tentacled-brood": 7,
};

export function getBroodVfxFrame(variant: BroodVfxVariant): number {
    return variantFrames[variant];
}

export function resolveBroodVfxTargetPoints(
    targetIds: readonly number[],
    targets: readonly IdentifiedWorldPoint[],
): readonly WorldPoint[] {
    const targetsById = new Map(targets.map((target) => [target.id, target]));
    return targetIds.flatMap((targetId) => {
        const target = targetsById.get(targetId);
        return target === undefined ? [] : [{ x: target.x, y: target.y }];
    });
}

export class BroodActionVfx {
    private readonly effects: Phaser.GameObjects.Image[];
    private readonly spines: InfernalSpinesVfx;

    public constructor(private readonly scene: Phaser.Scene, effectLimit: number) {
        this.spines = new InfernalSpinesVfx(scene);
        this.effects = Array.from({ length: Math.max(8, effectLimit) }, () => scene.add
            .image(0, 0, broodActionTextureKey, 0)
            .setDepth(4.08)
            .setVisible(false));
    }

    public play(variant: BroodVfxVariant, point: WorldPoint, diameter: number, rotation = 0): void {
        const image = this.claim();
        image.setTexture(broodActionTextureKey, getBroodVfxFrame(variant))
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter * 0.68, diameter * 0.68)
            .setRotation(rotation)
            .clearTint()
            .setAlpha(0.92)
            .setVisible(true);
        const scaleX = image.scaleX;
        const scaleY = image.scaleY;
        image.setScale(scaleX * 0.72, scaleY * 0.72);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            scaleX: scaleX * 1.25,
            scaleY: scaleY * 1.25,
            duration: variant === "explosion" ? 360 : 240,
            onComplete: () => image.setVisible(false).setScale(scaleX, scaleY),
        });
    }

    public playSpines(source: WorldPoint, target: WorldPoint, rank = 1): void {
        this.spines.play(source, target, rank);
    }

    public playDeath(kind: BroodKind, point: WorldPoint): void {
        const image = this.claim();
        const width = getBroodDisplayWidth(kind);
        image.setTexture(broodAnimationTextureKeys[kind], 7)
            .setPosition(point.x, point.y)
            .setDisplaySize(width, width * 1.25)
            .setRotation(0)
            .clearTint()
            .setAlpha(1)
            .setVisible(true);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            duration: 360,
            delay: 100,
            onComplete: () => image.setVisible(false),
        });
    }

    public setPaused(paused: boolean): void {
        this.spines.setPaused(paused);
        for (const image of this.effects) {
            for (const tween of this.scene.tweens.getTweensOf(image)) {
                if (paused) tween.pause(); else tween.resume();
            }
        }
    }

    public destroy(): void {
        this.spines.destroy();
        for (const image of this.effects) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
    }

    private claim(): Phaser.GameObjects.Image {
        const image = this.effects.find((candidate) => !candidate.visible) ?? this.effects[0]!;
        this.scene.tweens.killTweensOf(image);
        return image;
    }
}
