import Phaser from "phaser";

import { gateAnimationTextureKeys, gateRuntimeTextureKeys } from "./GameArt";
import { getGateVfxPlan, type GateVfxVariant } from "./GatePresentation";

interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

export type GateReaction = "hit" | "ascension" | "destroyed";

export class GateActionVfx {
    private readonly effects: Phaser.GameObjects.Image[];
    private readonly gateBaseScale = new WeakMap<Phaser.GameObjects.Image, Readonly<{ x: number; y: number }>>();
    private readonly gates = new Set<Phaser.GameObjects.Image>();
    private readonly sequences = new Map<Phaser.GameObjects.Image, {
        elapsedMs: number;
        readonly durationMs: number;
        readonly firstFrame: number;
        readonly frameCount: number;
    }>();
    private mawPreparation: Phaser.GameObjects.Image | undefined;
    private paused = false;
    private showcaseMaw: { point: WorldPoint; diameter: number; rank: number; ascended: boolean; elapsedMs: number }
        | undefined;

    public previewMaw(point: WorldPoint, diameter: number, rank: number, ascended: boolean): void {
        this.showcaseMaw = { point: { x: point.x, y: point.y }, diameter, rank, ascended, elapsedMs: 0 };
    }

    public beginFrame(deltaMs: number): void {
        if (this.paused) return;
        this.mawPreparation?.setVisible(false);
        if (this.showcaseMaw !== undefined) {
            const preview = this.showcaseMaw;
            preview.elapsedMs += deltaMs;
            if (preview.elapsedMs < 650) {
                this.renderMawPreparation(preview.point, preview.diameter / 3, preview.elapsedMs / 650);
            } else {
                this.play("maw-closure", preview.point, preview.diameter, preview.rank, preview.ascended);
                this.showcaseMaw = undefined;
            }
        }
        for (const [image, sequence] of this.sequences) {
            sequence.elapsedMs += deltaMs;
            const progress = Math.min(1, sequence.elapsedMs / sequence.durationMs);
            if (progress >= 1) {
                image.setVisible(false);
                this.sequences.delete(image);
            } else {
                image.setFrame(sequence.firstFrame + Math.min(sequence.frameCount - 1,
                    Math.floor(progress * sequence.frameCount)))
                    .setAlpha(progress > 0.75 ? (1 - progress) * 4 : 1);
            }
        }
    }

    public renderMawPreparation(point: WorldPoint, radius: number, progress: number): void {
        this.mawPreparation ??= this.scene.add.image(0, 0, gateAnimationTextureKeys.maw, 0).setDepth(3.7);
        this.mawPreparation.setPosition(point.x, point.y).setDisplaySize(radius * 3, radius * 3)
            .setFrame(Math.min(6, Math.floor(Math.max(0, progress) * 7)))
            .setAlpha(Math.min(1, progress * 4)).setVisible(true);
    }

    public constructor(private readonly scene: Phaser.Scene, poolSize: number) {
        this.effects = Array.from({ length: Math.max(8, poolSize) }, () => scene.add
            .image(0, 0, gateRuntimeTextureKeys.retaliationBurst)
            .setVisible(false));
    }

    public play(
        variant: GateVfxVariant,
        point: WorldPoint,
        diameter: number,
        rank: number,
        ascended: boolean,
        rotation = 0,
    ): void {
        const animated = variant === "maw-closure" || variant === "flames-of-retaliation"
            || variant === "infernal-artillery";
        const image = this.effects.find((candidate) => !candidate.visible)
            ?? (animated ? undefined : this.effects.find((candidate) => !this.sequences.has(candidate)));
        if (image === undefined) return;
        const plan = getGateVfxPlan(variant, rank, ascended);
        this.scene.tweens.killTweensOf(image);
        image.setTexture(plan.textureKey, variant === "hellfire-moat" ? 0 : undefined)
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter, diameter)
            .setRotation(rotation)
            .setDepth(plan.depth)
            .setAlpha(plan.alpha)
            .setTint(plan.tint ?? 0xffffff)
            .setVisible(true);
        if (animated) {
            const firstFrame = variant === "maw-closure" ? 7 : variant === "infernal-artillery" ? 8 : 0;
            image.setTexture(variant === "maw-closure" ? gateAnimationTextureKeys.maw
                : gateAnimationTextureKeys.explosions, firstFrame).setDisplaySize(diameter, diameter).setAlpha(1);
            if (variant === "maw-closure") this.mawPreparation?.setVisible(false);
            this.sequences.set(image, { elapsedMs: 0, durationMs: variant === "maw-closure" ? 500 : 480,
                firstFrame, frameCount: variant === "maw-closure" ? 9 : 8 });
            return;
        }
        const scaleX = image.scaleX;
        const scaleY = image.scaleY;
        image.setScale(scaleX * plan.startScale, scaleY * plan.startScale);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            scaleX: scaleX * plan.endScale,
            scaleY: scaleY * plan.endScale,
            angle: variant === "soul-furnace" || variant === "brand-mark" ? 22 : 0,
            duration: plan.durationMs,
            ease: "Sine.easeOut",
            onComplete: () => image.setVisible(false).setScale(scaleX, scaleY).clearTint().setAngle(0),
        });
    }

    public react(gate: Phaser.GameObjects.Image, reaction: GateReaction): void {
        const baseScale = this.gateBaseScale.get(gate) ?? { x: gate.scaleX, y: gate.scaleY };
        this.gateBaseScale.set(gate, baseScale);
        this.gates.add(gate);
        this.scene.tweens.killTweensOf(gate);
        gate.setAlpha(1).setAngle(0).setScale(baseScale.x, baseScale.y).clearTint();
        if (reaction === "destroyed") {
            gate.setTint(0x6b2018);
            this.scene.tweens.add({
                targets: gate,
                alpha: 0.32,
                angle: 7,
                duration: 620,
                ease: "Cubic.easeIn",
            });
            return;
        }
        const scaleX = baseScale.x;
        const scaleY = baseScale.y;
        if (reaction === "hit") gate.setTint(0xffd0a0);
        this.scene.tweens.add({
            targets: gate,
            scaleX: scaleX * (reaction === "ascension" ? 1.08 : 0.96),
            scaleY: scaleY * (reaction === "ascension" ? 1.08 : 0.96),
            alpha: reaction === "ascension" ? 0.82 : 0.68,
            duration: reaction === "ascension" ? 240 : 100,
            yoyo: true,
            ease: "Sine.easeInOut",
            onComplete: () => gate.setScale(scaleX, scaleY).setAlpha(1).clearTint(),
        });
    }

    public resetGate(gate: Phaser.GameObjects.Image): void {
        const baseScale = this.gateBaseScale.get(gate) ?? { x: gate.scaleX, y: gate.scaleY };
        this.gateBaseScale.set(gate, baseScale);
        this.gates.add(gate);
        this.scene.tweens.killTweensOf(gate);
        gate.setScale(baseScale.x, baseScale.y).setAlpha(1).setAngle(0).clearTint();
    }

    public setPaused(paused: boolean): void {
        this.paused = paused;
        for (const image of this.effects) {
            for (const tween of this.scene.tweens.getTweensOf(image)) {
                if (paused) tween.pause(); else tween.resume();
            }
        }
        for (const gate of this.gates) {
            for (const tween of this.scene.tweens.getTweensOf(gate)) {
                if (paused) tween.pause(); else tween.resume();
            }
        }
    }

    public destroy(): void {
        this.sequences.clear();
        this.showcaseMaw = undefined;
        this.mawPreparation?.destroy();
        for (const image of this.effects) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
    }
}
