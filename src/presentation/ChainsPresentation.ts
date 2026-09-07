import type Phaser from "phaser";
import type { WorldPoint } from "../combat/Combat";
import type { ChainsOfDamnationEffect } from "../combat/ChainsOfDamnation";
import { gateRuntimeTextureKeys } from "./GameArt";

interface ChainVisual {
    readonly links: Phaser.GameObjects.Image[];
    readonly outline: Phaser.GameObjects.Graphics;
    readonly hook: Phaser.GameObjects.Image;
    readonly victim: Phaser.GameObjects.Image;
    effect?: ChainsOfDamnationEffect;
    start: WorldPoint;
    lastPoint: WorldPoint;
    elapsed: number;
    ignited: boolean;
    originalAlpha: number;
    hiddenTarget?: Phaser.Physics.Arcade.Sprite;
}

const duration = 460;
const catchTime = 90;
const pullEnd = 290;

export class ChainsPresentation {
    private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    private readonly visuals: ChainVisual[];

    public constructor(
        scene: Phaser.Scene,
        private readonly findTarget: (id: number) => Phaser.Physics.Arcade.Sprite | undefined,
    ) {
        this.visuals = Array.from({ length: 3 }, () => ({
            links: Array.from({ length: 24 }, () => scene.add.image(0, 0, gateRuntimeTextureKeys.chainSegment)
                .setDepth(3.55).setVisible(false)),
            outline: scene.add.graphics().setDepth(3.54),
            hook: scene.add.image(0, 0, gateRuntimeTextureKeys.chainHook)
                .setDisplaySize(30, 30).setDepth(3.6).setVisible(false),
            victim: scene.add.image(0, 0, gateRuntimeTextureKeys.chainHook).setVisible(false),
            start: { x: 0, y: 0 }, lastPoint: { x: 0, y: 0 }, elapsed: duration, ignited: false, originalAlpha: 1,
        }));
    }

    public play(effect: ChainsOfDamnationEffect, start: WorldPoint, ignited: boolean): void {
        const visual = this.visuals.find(candidate => candidate.elapsed >= duration);
        if (visual === undefined) return;
        visual.effect = effect;
        visual.start = start;
        visual.lastPoint = { ...start };
        visual.elapsed = 0;
        visual.ignited = ignited;
        visual.originalAlpha = this.findTarget(effect.targetId)?.alpha ?? 1;
        this.render(visual);
    }

    public update(deltaMs: number): void {
        for (const visual of this.visuals) {
            if (visual.elapsed >= duration) continue;
            visual.elapsed = Math.min(duration, visual.elapsed + deltaMs);
            this.render(visual);
        }
    }

    public getTargetPosition(id: number): WorldPoint | undefined {
        const visual = this.visuals.find(candidate => candidate.effect?.targetId === id && candidate.victim.visible);
        return visual === undefined ? undefined : { x: visual.victim.x, y: visual.victim.y };
    }

    public destroy(): void {
        for (const visual of this.visuals) {
            this.restoreTarget(visual);
            visual.links.forEach(link => link.destroy());
            visual.outline.destroy();
            visual.hook.destroy();
            visual.victim.destroy();
        }
    }

    private restoreTarget(visual: ChainVisual): void {
        if (visual.hiddenTarget?.scene !== undefined) {
            visual.hiddenTarget.setAlpha(visual.originalAlpha);
        }
        visual.hiddenTarget = undefined;
        visual.victim.setVisible(false);
    }

    private render(visual: ChainVisual): void {
        visual.links.forEach(link => link.setVisible(false));
        visual.outline.clear();
        const effect = visual.effect!;
        const target = this.findTarget(effect.targetId);
        if (visual.elapsed >= duration) {
            this.restoreTarget(visual);
            visual.hook.setVisible(false);
            visual.elapsed = duration;
            return;
        }
        const pullProgress = this.reducedMotion ? 1 : Math.max(0, Math.min(1, (visual.elapsed - catchTime) / (pullEnd - catchTime)));
        const eased = 1 - (1 - pullProgress) ** 3;
        const destination = target ?? effect.to;
        const targetDied = target === undefined && effect.targetId !== 0;
        // A lethal hit still completes its chain VFX, without resurrecting or following a pooled sprite.
        const victimPoint = targetDied ? visual.lastPoint : {
            x: visual.start.x + (destination.x - visual.start.x) * eased,
            y: visual.start.y + (destination.y - visual.start.y) * eased,
        };
        visual.lastPoint = { ...victimPoint };
        // Only the raster is interpolated; combat positions and damage keep their existing timing.
        if (target !== undefined && effect.pullDistance > 0 && pullProgress < 1) {
            visual.victim.setTexture(target.texture.key, target.frame.name)
                .setOrigin(target.originX, target.originY).setScale(target.scaleX, target.scaleY)
                .setFlip(target.flipX, target.flipY).setRotation(target.rotation)
                .setDepth(target.depth).setTint(target.tintTopLeft).setAlpha(visual.originalAlpha)
                .setPosition(victimPoint.x, victimPoint.y).setVisible(true);
            visual.hiddenTarget = target;
            target.setAlpha(0);
        } else {
            this.restoreTarget(visual);
        }
        const reach = this.reducedMotion ? 1 : Math.min(1, visual.elapsed / catchTime);
        const tip = {
            x: effect.from.x + (victimPoint.x - effect.from.x) * reach,
            y: effect.from.y + (victimPoint.y - effect.from.y) * reach,
        };
        const dx = tip.x - effect.from.x;
        const dy = tip.y - effect.from.y;
        const distance = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const alpha = visual.elapsed < pullEnd ? 1 : (duration - visual.elapsed) / (duration - pullEnd);
        const hot = visual.ignited && visual.elapsed >= catchTime;
        visual.outline.lineStyle(9, 0x170d12, alpha * 0.85)
            .lineBetween(effect.from.x, effect.from.y, tip.x, tip.y);
        if (hot) {
            visual.outline.lineStyle(1.5, 0xffc978, alpha * 0.85)
                .lineBetween(effect.from.x, effect.from.y, tip.x, tip.y);
        }
        const count = Math.min(visual.links.length, Math.max(1, Math.ceil(distance / 28)));
        for (let index = 0; index < count; index += 1) {
            const fraction = (index + 0.5) / count;
            visual.links[index]!.setTexture(hot ? "synergy-chains-ember" : gateRuntimeTextureKeys.chainSegment,
                hot ? Math.min(5, Math.floor((visual.elapsed - catchTime) / 55)) : 0)
                .setDisplaySize(distance / count + 3, (distance / count + 3) / (hot ? 2 : 8 / 3))
                .setPosition(effect.from.x + dx * fraction, effect.from.y + dy * fraction)
                .setRotation(angle).setAlpha(alpha).setVisible(distance > 1);
        }
        visual.hook.setPosition(tip.x, tip.y).setRotation(angle)
            .setTint(hot ? 0xffdd9c : 0xffffff).setAlpha(alpha).setVisible(true);
        if ((hot || targetDied) && visual.elapsed >= catchTime && visual.elapsed < catchTime + 140) {
            visual.outline.lineStyle(2, 0xffe4ae, alpha * 0.9)
                .strokeCircle(tip.x, tip.y, 12 + (visual.elapsed - catchTime) * 0.08);
        }
    }
}
