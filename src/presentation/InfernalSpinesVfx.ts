import Phaser from "phaser";

import { infernalSpinesTextureKey } from "./GameArt";
import { getInfernalSpineGeometry } from "./InfernalSpinesGeometry";

interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

const thrustAnimation = "vfx-infernal-spines-thrust-v1";
const impactAnimation = "vfx-infernal-spines-impact-v1";

export class InfernalSpinesVfx {
    private readonly slots: Array<{
        readonly spine: Phaser.GameObjects.Sprite;
        readonly impact: Phaser.GameObjects.Sprite;
    }>;

    public constructor(scene: Phaser.Scene) {
        if (!scene.anims.exists(thrustAnimation)) {
            scene.anims.create({
                key: thrustAnimation,
                frames: scene.anims.generateFrameNumbers(infernalSpinesTextureKey, { start: 0, end: 7 }),
                frameRate: 20,
                repeat: 0,
                hideOnComplete: true,
            });
        }
        if (!scene.anims.exists(impactAnimation)) {
            scene.anims.create({
                key: impactAnimation,
                frames: scene.anims.generateFrameNumbers(infernalSpinesTextureKey, { start: 8, end: 11 }),
                frameRate: 16,
                repeat: 0,
                hideOnComplete: true,
            });
        }
        // Osobna pula chroni komplet kolców R3 przed nadpisaniem przez efekty pomiotu.
        this.slots = Array.from({ length: 12 }, () => ({
            spine: scene.add.sprite(0, 0, infernalSpinesTextureKey, 0).setDepth(4.08).setVisible(false),
            impact: scene.add.sprite(0, 0, infernalSpinesTextureKey, 8).setDepth(4.09).setVisible(false),
        }));
    }

    public play(source: WorldPoint, target: WorldPoint, rank: number): void {
        const slot = this.slots.find(({ spine, impact }) => !spine.visible && !impact.visible);
        if (slot === undefined) {
            return;
        }
        const geometry = getInfernalSpineGeometry(source, target, rank);
        for (const sprite of [slot.spine, slot.impact]) {
            sprite.anims.stop();
            sprite.setAlpha(1).clearTint().setScale(1).setRotation(0).setVisible(true);
        }
        slot.spine.setTexture(infernalSpinesTextureKey, 0)
            .setOrigin(40 / 512, 0.5)
            .setPosition(source.x, source.y)
            .setDisplaySize(geometry.width, geometry.height)
            .setRotation(geometry.rotation)
            .play(thrustAnimation);
        slot.impact.setTexture(infernalSpinesTextureKey, 8)
            .setOrigin(0.5)
            .setPosition(target.x, target.y)
            .setDisplaySize(160 + rank * 12, 80 + rank * 6)
            .play(impactAnimation);
    }

    public setPaused(paused: boolean): void {
        for (const { spine, impact } of this.slots) {
            for (const sprite of [spine, impact]) {
                if (paused) sprite.anims.pause();
                else sprite.anims.resume();
            }
        }
    }

    public destroy(): void {
        for (const { spine, impact } of this.slots) {
            spine.destroy();
            impact.destroy();
        }
    }
}
