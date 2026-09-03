import Phaser from "phaser";

import {
    gabrielAttackTelegraphMs,
    gabrielBeamHalfWidth,
    gabrielChargeHalfWidth,
    gabrielLaneLengthMultiplier,
    type GabrielAttack,
} from "../combat/Gabriel";
import { gabrielActionTextureKey, gabrielAttackAnimationTextureKey } from "./GameArt";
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
): ReturnType<typeof getGabrielAttackGeometry> {
    // Obrażenia szarży sięgają za punkt przemieszczenia; ostrzeżenie obejmuje cały ten pas.
    const warningTarget = attack === "charge" ? {
        x: source.x + (target.x - source.x) * gabrielLaneLengthMultiplier,
        y: source.y + (target.y - source.y) * gabrielLaneLengthMultiplier,
    } : target;
    return getGabrielAttackGeometry(attack, source, warningTarget, radius);
}

export function getGabrielAttackGeometry(
    attack: GabrielAttack, source: WorldPoint, target: WorldPoint, radius: number,
): Readonly<{ x: number; y: number; width: number; height: number; rotation: number; originX: number }> {
    const rotation = Math.atan2(target.y - source.y, target.x - source.x);
    if (attack === "charge" || attack === "beam") {
        const length = Math.hypot(target.x - source.x, target.y - source.y)
            * (attack === "beam" ? gabrielLaneLengthMultiplier : 1);
        return { x: source.x, y: source.y, width: Math.max(1, length) / 0.8,
            height: (attack === "beam" ? gabrielBeamHalfWidth : gabrielChargeHalfWidth) * 2 / 0.75,
            rotation, originX: 0.1 };
    }
    return { x: source.x, y: source.y, width: radius * 2.4, height: radius * 2.4,
        rotation: attack === "wide-strike" ? rotation : 0, originX: 0.5 };
}

const attackFrames: Readonly<Record<GabrielAttack, number>> = {
    charge: 0, "wide-strike": 4, aura: 8, beam: 12,
};

export class GabrielActionVfx {
    private readonly telegraph: Phaser.GameObjects.Image;
    private readonly effects: Phaser.GameObjects.Image[];
    private showcaseAttack: {
        attack: GabrielAttack; source: WorldPoint; target: WorldPoint; radius: number; elapsedMs: number;
        onImpact?: () => void;
    } | undefined;

    public previewAttack(
        attack: GabrielAttack, source: WorldPoint, target: WorldPoint, radius: number, onImpact?: () => void,
    ): void {
        this.showcaseAttack = { attack, source: { x: source.x, y: source.y },
            target: { x: target.x, y: target.y }, radius, elapsedMs: 0, onImpact };
    }

    public constructor(private readonly scene: Phaser.Scene) {
        this.telegraph = scene.add.image(0, 0, gabrielActionTextureKey, 0)
            .setDepth(gabrielTelegraphDepth)
            .setVisible(false);
        this.effects = Array.from({ length: 8 }, () => scene.add
            .image(0, 0, gabrielActionTextureKey, 0)
            .setDepth(gabrielEffectDepth)
            .setVisible(false));
    }

    public beginFrame(deltaMs = 0): void {
        this.telegraph.setVisible(false);
        if (this.showcaseAttack === undefined) return;
        const preview = this.showcaseAttack;
        preview.elapsedMs += deltaMs;
        const durationMs = gabrielAttackTelegraphMs[preview.attack];
        if (preview.elapsedMs < durationMs) {
            this.renderTelegraph(preview.attack, preview.source, preview.target,
                preview.elapsedMs / durationMs, preview.radius);
        } else {
            this.showcaseAttack = undefined;
            this.playAttack(preview.attack, preview.source, preview.target, preview.radius);
            preview.onImpact?.();
        }
    }

    public renderTelegraph(
        attack: GabrielAttack,
        source: WorldPoint,
        target: WorldPoint,
        progress: number,
        radius: number,
    ): void {
        const geometry = getGabrielTelegraphGeometry(attack, source, target, radius);
        this.telegraph.setTexture(gabrielAttackAnimationTextureKey,
            attackFrames[attack] + Math.min(1, Math.floor(progress * 2)))
            .setOrigin(geometry.originX, 0.5)
            .setPosition(geometry.x, geometry.y)
            .setDisplaySize(geometry.width, geometry.height)
            .setRotation(geometry.rotation)
            .setDepth(getGabrielTelegraphDepth(attack))
            .setAlpha(0.32 + Math.max(0, Math.min(1, progress)) * 0.58)
            .setVisible(true);
    }

    public renderPurge(source: WorldPoint, radius: number, progress: number): void {
        this.telegraph.setTexture(gabrielActionTextureKey, getGabrielVfxFrame("purge"))
            .setOrigin(0.5)
            .setPosition(source.x, source.y)
            .setDisplaySize(radius * 2, radius * 2)
            .setRotation(0)
            .setDepth(getGabrielTelegraphDepth("purge"))
            .setAlpha(0.35 + Math.max(0, Math.min(1, progress)) * 0.55)
            .setVisible(true);
    }

    public playAttack(attack: GabrielAttack, source: WorldPoint, target: WorldPoint, radius: number): void {
        const image = this.effects.find((candidate) => !candidate.visible);
        if (image === undefined) return;
        this.scene.tweens.killTweensOf(image);
        const geometry = getGabrielAttackGeometry(attack, source, target, radius);
        image.setTexture(gabrielAttackAnimationTextureKey, attackFrames[attack])
            .setOrigin(geometry.originX, 0.5).setPosition(geometry.x, geometry.y)
            .setDisplaySize(geometry.width, geometry.height).setRotation(geometry.rotation)
            .setDepth(getGabrielEffectDepth(attack)).clearTint().setAlpha(1).setVisible(true);
        this.scene.tweens.add({
            targets: image, alpha: 0, duration: attack === "aura" ? 600 : 400,
            ease: "Cubic.easeIn",
            onUpdate: (tween: Phaser.Tweens.Tween) => image.setFrame(attackFrames[attack]
                + Math.min(3, Math.floor(tween.progress * 4))),
            onComplete: () => image.setVisible(false),
        });
    }

    public play(variant: GabrielVfxVariant, point: WorldPoint, diameter: number, rotation = 0): void {
        const image = this.effects.find((candidate) => !candidate.visible);
        if (image === undefined) return;
        this.scene.tweens.killTweensOf(image);
        image.setTexture(gabrielActionTextureKey, getGabrielVfxFrame(variant))
            .setOrigin(0.5)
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
        this.showcaseAttack = undefined;
        this.telegraph.destroy();
        for (const image of this.effects) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
    }
}
