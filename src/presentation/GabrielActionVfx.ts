import Phaser from "phaser";

import {
    gabrielBeamHalfWidth,
    gabrielChargeHalfWidth,
    gabrielLaneLengthMultiplier,
    type GabrielAttack,
} from "../combat/Gabriel";
import { gabrielActionTextureKey } from "./GameArt";
import { groundAuraDepth } from "./PresentationDepth";

const gabrielTelegraphDepth = 3.95;
const gabrielEffectDepth = 4.12;

export function getGabrielTelegraphDepth(attack: GabrielAttack | "purge"): number {
    return attack === "aura" || attack === "purge" ? groundAuraDepth : gabrielTelegraphDepth;
}

export function getGabrielEffectDepth(variant: GabrielVfxVariant): number {
    return variant === "aura" || variant === "purge" ? groundAuraDepth : gabrielEffectDepth;
}

interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

export type GabrielVfxVariant = GabrielAttack | "escort" | "entry" | "purge" | "death";

const variantFrames: Readonly<Record<GabrielVfxVariant, number>> = {
    charge: 0,
    "wide-strike": 1,
    aura: 2,
    beam: 3,
    escort: 4,
    entry: 5,
    purge: 6,
    death: 7,
};

export function getGabrielVfxFrame(variant: GabrielVfxVariant): number {
    return variantFrames[variant];
}

export function getGabrielTelegraphGeometry(
    attack: GabrielAttack,
    source: WorldPoint,
    target: WorldPoint,
    radius: number,
): Readonly<{ x: number; y: number; width: number; height: number; rotation: number }> {
    if (attack === "charge" || attack === "beam") {
        const distance = Math.hypot(target.x - source.x, target.y - source.y) * gabrielLaneLengthMultiplier;
        return {
            x: source.x + (target.x - source.x) * gabrielLaneLengthMultiplier / 2,
            y: source.y + (target.y - source.y) * gabrielLaneLengthMultiplier / 2,
            width: distance,
            height: (attack === "charge" ? gabrielChargeHalfWidth : gabrielBeamHalfWidth) * 2,
            rotation: Math.atan2(target.y - source.y, target.x - source.x),
        };
    }
    return { x: source.x, y: source.y, width: radius * 2, height: radius * 2, rotation: 0 };
}

export class GabrielActionVfx {
    private readonly telegraph: Phaser.GameObjects.Image;
    private readonly effects: Phaser.GameObjects.Image[];

    public constructor(private readonly scene: Phaser.Scene) {
        this.telegraph = scene.add.image(0, 0, gabrielActionTextureKey, 0)
            .setDepth(gabrielTelegraphDepth)
            .setVisible(false);
        this.effects = Array.from({ length: 8 }, () => scene.add
            .image(0, 0, gabrielActionTextureKey, 0)
            .setDepth(gabrielEffectDepth)
            .setVisible(false));
    }

    public beginFrame(): void {
        this.telegraph.setVisible(false);
    }

    public renderTelegraph(
        attack: GabrielAttack,
        source: WorldPoint,
        target: WorldPoint,
        progress: number,
        radius: number,
    ): void {
        const geometry = getGabrielTelegraphGeometry(attack, source, target, radius);
        this.telegraph.setTexture(gabrielActionTextureKey, getGabrielVfxFrame(attack))
            .setPosition(geometry.x, geometry.y)
            .setDisplaySize(geometry.width, geometry.height)
            .setRotation(geometry.rotation)
            .setDepth(getGabrielTelegraphDepth(attack))
            .setAlpha(0.32 + Math.max(0, Math.min(1, progress)) * 0.58)
            .setVisible(true);
    }

    public renderPurge(source: WorldPoint, radius: number, progress: number): void {
        this.telegraph.setTexture(gabrielActionTextureKey, getGabrielVfxFrame("purge"))
            .setPosition(source.x, source.y)
            .setDisplaySize(radius * 2, radius * 2)
            .setRotation(0)
            .setDepth(getGabrielTelegraphDepth("purge"))
            .setAlpha(0.35 + Math.max(0, Math.min(1, progress)) * 0.55)
            .setVisible(true);
    }

    public play(variant: GabrielVfxVariant, point: WorldPoint, diameter: number, rotation = 0): void {
        const image = this.effects.find((candidate) => !candidate.visible) ?? this.effects[0]!;
        this.scene.tweens.killTweensOf(image);
        image.setTexture(gabrielActionTextureKey, getGabrielVfxFrame(variant))
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter * 0.7, diameter * 0.7)
            .setRotation(rotation)
            .setDepth(getGabrielEffectDepth(variant))
            .clearTint()
            .setAlpha(0.96)
            .setVisible(true);
        const scaleX = image.scaleX;
        const scaleY = image.scaleY;
        image.setScale(scaleX * 0.72, scaleY * 0.72);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            scaleX: scaleX * 1.22,
            scaleY: scaleY * 1.22,
            duration: variant === "death" ? 620 : variant === "purge" ? 480 : 300,
            onComplete: () => image.setVisible(false).setScale(scaleX, scaleY),
        });
    }

    public setPaused(paused: boolean): void {
        for (const image of this.effects) {
            for (const tween of this.scene.tweens.getTweensOf(image)) {
                if (paused) tween.pause(); else tween.resume();
            }
        }
    }

    public destroy(): void {
        this.telegraph.destroy();
        for (const image of this.effects) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
    }
}
