import Phaser from "phaser";
import type { AuraCosmeticId } from "../meta/Mastery";
import { getLeviathanBehindGateDepth } from "./PresentationDepth";
import { createTrophyCanvas, getTrophyPose, leviathanTrophies, trophyHeight, trophyOriginY, trophyTextureKey, trophyWidth } from "./LeviathanTrophy";

export class LeviathanTrophyPresentation {
    private readonly image: Phaser.GameObjects.Image;

    public constructor(scene: Phaser.Scene, id: AuraCosmeticId) {
        const tint = leviathanTrophies[id].tint;
        const textureKey = tint === 0xffffff ? trophyTextureKey : `${trophyTextureKey}-${id}`;
        // Canvas ignoruje setTint; gotowe piksele zachowują kolor także w tym rendererze.
        if (!scene.textures.exists(textureKey)) {
            const source = scene.textures.get(trophyTextureKey).getSourceImage() as HTMLImageElement;
            scene.textures.addCanvas(textureKey, createTrophyCanvas(source, tint));
        }
        this.image = scene.add.image(0, 0, textureKey)
            .setVisible(false).setOrigin(0.5, trophyOriginY);
    }

    public update(sprite: Phaser.Physics.Arcade.Sprite, behindGate: boolean, procedural: boolean, anatomyScale?: number): void {
        const pose = getTrophyPose(procedural ? 0 : Number(sprite.frame.name));
        const scaleX = (procedural ? 112 / 256 : sprite.scaleX) * (anatomyScale ?? 1);
        const scaleY = (procedural ? 149 / 320 : sprite.scaleY) * (anatomyScale ?? 1);
        const x = anatomyScale === undefined ? pose.x * scaleX * (sprite.flipX ? -1 : 1) : 0;
        const y = anatomyScale === undefined ? pose.y * scaleY : -47 * anatomyScale;
        const rotation = sprite.rotation;
        this.image.setPosition(sprite.x + x * Math.cos(rotation) - y * Math.sin(rotation),
            sprite.y + x * Math.sin(rotation) + y * Math.cos(rotation))
            .setDisplaySize(trophyWidth * scaleX, trophyHeight * scaleY)
            .setRotation(rotation + pose.angle * (sprite.flipX ? -1 : 1))
            .setFlipX(sprite.flipX).setAlpha(sprite.alpha).setVisible((sprite.visible || anatomyScale !== undefined) && pose.visible)
            .setDepth(behindGate ? getLeviathanBehindGateDepth(3.9) : 3.9);
    }

    public destroy(): void {
        this.image.destroy();
    }
}
