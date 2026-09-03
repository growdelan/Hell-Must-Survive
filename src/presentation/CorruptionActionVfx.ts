import Phaser from "phaser";

import type { CorruptionSpecialization } from "../corruption/CorruptionProgression";
import { corruptionActionTextureKeys, corruptionAnimationTextureKeys } from "./GameArt";
import { groundAuraDepth } from "./PresentationDepth";

const corruptionVfxDepth = 3.72;

interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

export type CorruptionVfxVariant =
    | "crimson-activation" | "crimson-regeneration" | "crimson-death-heal" | "crimson-shield"
    | "crimson-threshold" | "crimson-suppressed" | "crimson-stain" | "crimson-selection"
    | "abyssal-activation" | "abyssal-range" | "abyssal-slow" | "abyssal-rift-birth"
    | "abyssal-rift-active" | "abyssal-rift-collapse" | "abyssal-pull" | "abyssal-threshold"
    | "infernal-activation" | "infernal-fire" | "infernal-imp-birth" | "infernal-spikes"
    | "infernal-spikes-impact" | "infernal-threshold" | "infernal-suppressed" | "infernal-selection";

const variantFrames: Readonly<Record<CorruptionVfxVariant, Readonly<{
    specialization: CorruptionSpecialization;
    frame: number;
}>>> = {
    "crimson-activation": { specialization: "crimson-dominion", frame: 0 },
    "crimson-regeneration": { specialization: "crimson-dominion", frame: 1 },
    "crimson-death-heal": { specialization: "crimson-dominion", frame: 2 },
    "crimson-shield": { specialization: "crimson-dominion", frame: 3 },
    "crimson-threshold": { specialization: "crimson-dominion", frame: 4 },
    "crimson-suppressed": { specialization: "crimson-dominion", frame: 5 },
    "crimson-stain": { specialization: "crimson-dominion", frame: 6 },
    "crimson-selection": { specialization: "crimson-dominion", frame: 7 },
    "abyssal-activation": { specialization: "abyssal-dominion", frame: 0 },
    "abyssal-range": { specialization: "abyssal-dominion", frame: 1 },
    "abyssal-slow": { specialization: "abyssal-dominion", frame: 2 },
    "abyssal-rift-birth": { specialization: "abyssal-dominion", frame: 3 },
    "abyssal-rift-active": { specialization: "abyssal-dominion", frame: 4 },
    "abyssal-rift-collapse": { specialization: "abyssal-dominion", frame: 5 },
    "abyssal-pull": { specialization: "abyssal-dominion", frame: 6 },
    "abyssal-threshold": { specialization: "abyssal-dominion", frame: 7 },
    "infernal-activation": { specialization: "infernal-brood", frame: 0 },
    "infernal-fire": { specialization: "infernal-brood", frame: 1 },
    "infernal-imp-birth": { specialization: "infernal-brood", frame: 2 },
    "infernal-spikes": { specialization: "infernal-brood", frame: 3 },
    "infernal-spikes-impact": { specialization: "infernal-brood", frame: 4 },
    "infernal-threshold": { specialization: "infernal-brood", frame: 5 },
    "infernal-suppressed": { specialization: "infernal-brood", frame: 6 },
    "infernal-selection": { specialization: "infernal-brood", frame: 7 },
};

export function getCorruptionVfxFrame(variant: CorruptionVfxVariant): Readonly<{
    textureKey: string;
    frame: number;
}> {
    const definition = variantFrames[variant];
    return { textureKey: corruptionActionTextureKeys[definition.specialization], frame: definition.frame };
}

export interface CorruptionShowcaseStep {
    readonly coverage: 0.05 | 0.2 | 0.4 | 0.7;
    readonly variant: CorruptionVfxVariant;
    readonly diameter: number;
}

export function getCorruptionShowcaseSteps(
    specialization: CorruptionSpecialization,
): readonly CorruptionShowcaseStep[] {
    if (specialization === "crimson-dominion") {
        return [
            { coverage: 0.05, variant: "crimson-activation", diameter: 210 },
            { coverage: 0.05, variant: "crimson-regeneration", diameter: 150 },
            { coverage: 0.2, variant: "crimson-stain", diameter: 180 },
            { coverage: 0.2, variant: "crimson-death-heal", diameter: 180 },
            { coverage: 0.4, variant: "crimson-shield", diameter: 200 },
            { coverage: 0.4, variant: "crimson-suppressed", diameter: 160 },
            { coverage: 0.7, variant: "crimson-threshold", diameter: 300 },
        ];
    }
    if (specialization === "abyssal-dominion") {
        return [
            { coverage: 0.05, variant: "abyssal-activation", diameter: 210 },
            { coverage: 0.05, variant: "abyssal-range", diameter: 180 },
            { coverage: 0.2, variant: "abyssal-slow", diameter: 160 },
            { coverage: 0.4, variant: "abyssal-rift-birth", diameter: 230 },
            { coverage: 0.4, variant: "abyssal-pull", diameter: 170 },
            { coverage: 0.7, variant: "abyssal-threshold", diameter: 300 },
        ];
    }
    return [
        { coverage: 0.05, variant: "infernal-activation", diameter: 210 },
        { coverage: 0.05, variant: "infernal-fire", diameter: 180 },
        { coverage: 0.2, variant: "infernal-imp-birth", diameter: 160 },
        { coverage: 0.2, variant: "infernal-suppressed", diameter: 150 },
        { coverage: 0.4, variant: "infernal-spikes", diameter: 230 },
        { coverage: 0.7, variant: "infernal-threshold", diameter: 300 },
    ];
}

export class CorruptionActionVfx {
    private readonly transientEffects: Phaser.GameObjects.Image[];
    private readonly persistentEffects: Phaser.GameObjects.Image[];
    private persistentIndex = 0;
    private activeTimeMs = 0;
    private readonly sequences = new Map<Phaser.GameObjects.Image, {
        readonly startMs: number;
        readonly durationMs: number;
        readonly from?: WorldPoint;
        readonly to?: WorldPoint;
    }>();

    public constructor(
        private readonly scene: Phaser.Scene,
        transientEffectLimit: number,
        persistentEffectLimit: number,
    ) {
        const create = () => scene.add.image(0, 0, corruptionActionTextureKeys["crimson-dominion"], 0)
            .setDepth(corruptionVfxDepth)
            .setVisible(false);
        this.transientEffects = Array.from({ length: Math.max(12, transientEffectLimit) }, create);
        this.persistentEffects = Array.from({ length: Math.max(12, persistentEffectLimit) }, create);
    }

    public beginFrame(activeTimeMs = 0): void {
        this.activeTimeMs = activeTimeMs;
        for (const [image, sequence] of this.sequences) {
            const progress = Math.min(1, Math.max(0, (activeTimeMs - sequence.startMs) / sequence.durationMs));
            if (progress >= 1) {
                image.setVisible(false);
                this.sequences.delete(image);
                continue;
            }
            image.setFrame(Math.min(15, Math.floor(progress * 16)))
                .setAlpha(progress > 0.7 ? (1 - progress) / 0.3 : 0.9);
            if (sequence.from !== undefined && sequence.to !== undefined) {
                image.setPosition(sequence.from.x + (sequence.to.x - sequence.from.x) * progress,
                    sequence.from.y + (sequence.to.y - sequence.from.y) * progress);
            }
        }
        this.persistentIndex = 0;
        for (const image of this.persistentEffects) image.setVisible(false);
    }

    public render(variant: CorruptionVfxVariant, point: WorldPoint, diameter: number, alpha = 0.7, phase = 0): void {
        const image = this.persistentEffects[this.persistentIndex++];
        if (image === undefined) return;
        this.configure(image, variant, point, diameter, alpha).setDepth(corruptionVfxDepth).setVisible(true);
        if (variant === "infernal-fire") {
            image.setTexture(corruptionAnimationTextureKeys.fire,
                (Math.floor(this.activeTimeMs / 70) + phase * 3) % 16)
                .setDisplaySize(diameter, diameter).setOrigin(0.5, 0.72);
        }
    }

    public renderOffense(kind: "rift" | "spikes", point: WorldPoint, diameter: number, progress: number): void {
        const image = this.persistentEffects[this.persistentIndex++];
        if (image === undefined) return;
        image.setTexture(corruptionAnimationTextureKeys[kind], Math.min(15, Math.floor(Math.max(0, progress) * 16)))
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter * (kind === "rift" ? 1.2 : 1), diameter * (kind === "rift" ? 0.55 : 1))
            .setOrigin(0.5, kind === "spikes" ? 0.72 : 0.5).setRotation(0).clearTint()
            .setDepth(kind === "rift" ? groundAuraDepth : corruptionVfxDepth)
            .setAlpha(progress > 0.8 ? (1 - progress) * 5 : 1).setVisible(true);
    }

    public playPull(from: WorldPoint, to: WorldPoint): void {
        if (Math.hypot(to.x - from.x, to.y - from.y) < 1) return;
        const image = this.transientEffects.find((candidate) => !candidate.visible);
        if (image === undefined) return;
        this.scene.tweens.killTweensOf(image);
        image.setTexture(corruptionAnimationTextureKeys.rift, 0).setPosition(from.x, from.y)
            .setOrigin(0.5).setDisplaySize(58, 25).setRotation(Math.atan2(to.y - from.y, to.x - from.x))
            .setDepth(groundAuraDepth).clearTint().setAlpha(0.9).setVisible(true);
        this.sequences.set(image, { startMs: this.activeTimeMs, durationMs: 300,
            from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y } });
    }

    public renderUnder(variant: CorruptionVfxVariant, point: WorldPoint, diameter: number, alpha = 0.7): void {
        const image = this.persistentEffects[this.persistentIndex++];
        if (image === undefined) return;
        this.configure(image, variant, point, diameter, alpha).setDepth(groundAuraDepth).setVisible(true);
    }

    public play(variant: CorruptionVfxVariant, point: WorldPoint, diameter: number): void {
        const image = this.transientEffects.find((candidate) => !candidate.visible);
        if (image === undefined) return;
        this.scene.tweens.killTweensOf(image);
        this.configure(image, variant, point, diameter, 0.96).setDepth(corruptionVfxDepth).setVisible(true);
        const texture = variant.startsWith("abyssal-rift") || variant === "abyssal-pull"
            ? corruptionAnimationTextureKeys.rift
            : variant === "infernal-spikes" || variant === "infernal-spikes-impact"
                ? corruptionAnimationTextureKeys.spikes : variant === "infernal-fire"
                    ? corruptionAnimationTextureKeys.fire : undefined;
        if (texture !== undefined) {
            const isRift = texture === corruptionAnimationTextureKeys.rift;
            image.setTexture(texture, 0).setDisplaySize(diameter * (isRift ? 1.2 : 1), diameter * (isRift ? 0.55 : 1))
                .setDepth(isRift ? groundAuraDepth : corruptionVfxDepth)
                .setOrigin(0.5, texture === corruptionAnimationTextureKeys.rift ? 0.5 : 0.72);
            this.sequences.set(image, { startMs: this.activeTimeMs,
                durationMs: variant === "infernal-fire" ? 1120 : 360 });
            return;
        }
        const scaleX = image.scaleX;
        const scaleY = image.scaleY;
        image.setScale(scaleX * 0.7, scaleY * 0.7);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            scaleX: scaleX * 1.28,
            scaleY: scaleY * 1.28,
            duration: variant.includes("threshold") ? 520 : 320,
            onComplete: () => image.setVisible(false).setScale(scaleX, scaleY),
        });
    }

    public setPaused(paused: boolean): void {
        for (const image of this.transientEffects) {
            for (const tween of this.scene.tweens.getTweensOf(image)) {
                if (paused) tween.pause(); else tween.resume();
            }
        }
    }

    public destroy(): void {
        this.sequences.clear();
        for (const image of [...this.transientEffects, ...this.persistentEffects]) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
    }

    private configure(
        image: Phaser.GameObjects.Image,
        variant: CorruptionVfxVariant,
        point: WorldPoint,
        diameter: number,
        alpha: number,
    ): Phaser.GameObjects.Image {
        const definition = getCorruptionVfxFrame(variant);
        return image.setTexture(definition.textureKey, definition.frame)
            .setOrigin(0.5)
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter, diameter)
            .setRotation(0)
            .clearTint()
            .setAlpha(alpha);
    }
}
