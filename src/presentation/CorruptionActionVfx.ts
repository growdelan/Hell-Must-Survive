import Phaser from "phaser";

import type { CorruptionSpecialization } from "../corruption/CorruptionProgression";
import { corruptionActionTextureKeys } from "./GameArt";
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

export function getRiftLifecycleVariant(remainingMs: number, durationMs: number): CorruptionVfxVariant {
    const progress = durationMs <= 0 ? 1 : 1 - Math.max(0, Math.min(durationMs, remainingMs)) / durationMs;
    return progress < 0.2 ? "abyssal-rift-birth"
        : progress < 0.8 ? "abyssal-rift-active" : "abyssal-rift-collapse";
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
            { coverage: 0.4, variant: "abyssal-rift-active", diameter: 250 },
            { coverage: 0.4, variant: "abyssal-pull", diameter: 170 },
            { coverage: 0.4, variant: "abyssal-rift-collapse", diameter: 230 },
            { coverage: 0.7, variant: "abyssal-threshold", diameter: 300 },
        ];
    }
    return [
        { coverage: 0.05, variant: "infernal-activation", diameter: 210 },
        { coverage: 0.05, variant: "infernal-fire", diameter: 180 },
        { coverage: 0.2, variant: "infernal-imp-birth", diameter: 160 },
        { coverage: 0.2, variant: "infernal-suppressed", diameter: 150 },
        { coverage: 0.4, variant: "infernal-spikes", diameter: 230 },
        { coverage: 0.4, variant: "infernal-spikes-impact", diameter: 180 },
        { coverage: 0.7, variant: "infernal-threshold", diameter: 300 },
    ];
}

export class CorruptionActionVfx {
    private readonly transientEffects: Phaser.GameObjects.Image[];
    private readonly persistentEffects: Phaser.GameObjects.Image[];
    private persistentIndex = 0;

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

    public beginFrame(): void {
        this.persistentIndex = 0;
        for (const image of this.persistentEffects) image.setVisible(false);
    }

    public render(variant: CorruptionVfxVariant, point: WorldPoint, diameter: number, alpha = 0.7): void {
        const image = this.persistentEffects[this.persistentIndex++];
        if (image === undefined) return;
        this.configure(image, variant, point, diameter, alpha).setDepth(corruptionVfxDepth).setVisible(true);
    }

    public renderUnder(variant: CorruptionVfxVariant, point: WorldPoint, diameter: number, alpha = 0.7): void {
        const image = this.persistentEffects[this.persistentIndex++];
        if (image === undefined) return;
        this.configure(image, variant, point, diameter, alpha).setDepth(groundAuraDepth).setVisible(true);
    }

    public play(variant: CorruptionVfxVariant, point: WorldPoint, diameter: number): void {
        const image = this.transientEffects.find((candidate) => !candidate.visible) ?? this.transientEffects[0]!;
        this.scene.tweens.killTweensOf(image);
        this.configure(image, variant, point, diameter, 0.96).setDepth(corruptionVfxDepth).setVisible(true);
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
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter, diameter)
            .setRotation(0)
            .clearTint()
            .setAlpha(alpha);
    }
}
