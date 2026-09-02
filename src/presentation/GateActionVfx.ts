import Phaser from "phaser";

import { gateRuntimeTextureKeys } from "./GameArt";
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
        const image = this.effects.find((candidate) => !candidate.visible) ?? this.effects[0]!;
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
        for (const image of this.effects) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
    }
}
