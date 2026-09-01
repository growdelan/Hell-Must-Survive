import Phaser from "phaser";

import type { EnemyRole } from "../combat/Combat";
import { enemyActionTextureKey, enemyAnimationTextureKeys } from "./GameArt";
import { groundAuraDepth } from "./PresentationDepth";

const enemyTelegraphDepth = 3.95;
const enemyImpactDepth = 4.1;

export function getEnemyTelegraphDepth(role: EnemyRole): number {
    return role === "priest" || role === "exorcist" ? groundAuraDepth : enemyTelegraphDepth;
}

export function getEnemyImpactDepth(variant: EnemyImpactVariant): number {
    return variant === "support" || variant === "consecration" || variant === "exorcism"
        ? groundAuraDepth : enemyImpactDepth;
}

interface WorldPoint {
    readonly x: number;
    readonly y: number;
}

interface ProjectileVisual extends WorldPoint {
    readonly velocityX: number;
    readonly velocityY: number;
}

interface ZoneVisual extends WorldPoint {
    readonly kind: "consecration" | "exorcism";
    readonly radius: number;
}

export type EnemyImpactVariant = "arrow" | "melee" | "support" | "consecration" | "exorcism" | "charge" | "siege";

export function getEnemyImpactFrame(variant: EnemyImpactVariant): number {
    if (variant === "support") return 2;
    if (variant === "consecration") return 3;
    if (variant === "exorcism") return 4;
    if (variant === "siege") return 7;
    return 1;
}

export function getEnemyImpactScalePlan(baseScaleX: number, baseScaleY: number): Readonly<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
}> {
    return {
        startX: baseScaleX * 0.7,
        startY: baseScaleY * 0.7,
        endX: baseScaleX * 1.35,
        endY: baseScaleY * 1.35,
    };
}

const roleColors: Readonly<Record<EnemyRole, number>> = {
    penitent: 0xc54a32,
    crusader: 0xe06a45,
    longbowman: 0xe7ba53,
    templar: 0xe8d08b,
    priest: 0xffdf75,
    exorcist: 0xa85bd4,
    paladin: 0xffb338,
    "siege-engine": 0xff6038,
};

export class EnemyActionVfx {
    private readonly telegraphs = new Map<number, Phaser.GameObjects.Image>();
    private readonly projectiles: Phaser.GameObjects.Image[];
    private readonly arrowFlights: Phaser.GameObjects.Image[];
    private readonly zones: Phaser.GameObjects.Image[];
    private readonly impacts: Phaser.GameObjects.Image[];

    public constructor(private readonly scene: Phaser.Scene, projectileLimit: number, zoneLimit: number) {
        this.projectiles = Array.from({ length: projectileLimit }, () => this.scene.add
            .image(0, 0, enemyActionTextureKey, 0)
            .setDisplaySize(42, 18)
            .setDepth(4.05)
            .setVisible(false));
        this.arrowFlights = Array.from({ length: 6 }, () => this.scene.add
            .image(0, 0, enemyActionTextureKey, 0)
            .setDisplaySize(42, 18)
            .setDepth(4.05)
            .setVisible(false));
        this.zones = Array.from({ length: zoneLimit }, () => this.scene.add
            .image(0, 0, enemyActionTextureKey, 3)
            .setDepth(groundAuraDepth)
            .setVisible(false));
        this.impacts = Array.from({ length: 12 }, () => this.scene.add
            .image(0, 0, enemyActionTextureKey, 1)
            .setDepth(enemyImpactDepth)
            .setVisible(false));
    }

    public beginFrame(): void {
        for (const image of this.telegraphs.values()) {
            image.setVisible(false);
        }
    }

    public renderTelegraph(
        enemyId: number,
        role: EnemyRole,
        source: WorldPoint,
        target: WorldPoint,
        progress: number,
    ): void {
        const image = this.telegraphs.get(enemyId) ?? this.createTelegraph(enemyId);
        const color = roleColors[role];
        if (role === "paladin" || role === "siege-engine") {
            const distance = Phaser.Math.Distance.Between(source.x, source.y, target.x, target.y);
            image.setTexture(enemyActionTextureKey, role === "paladin" ? 5 : 6)
                .setPosition((source.x + target.x) / 2, (source.y + target.y) / 2)
                .setDisplaySize(Math.min(distance, 190), 18 + progress * 8)
                .setRotation(Phaser.Math.Angle.Between(source.x, source.y, target.x, target.y));
        } else {
            const frame = role === "longbowman" ? 0 : role === "priest" ? 2 : role === "exorcist" ? 4 : 1;
            image.setTexture(enemyActionTextureKey, frame)
                .setPosition(source.x, source.y)
                .setDisplaySize(42 + progress * 28, 42 + progress * 28)
                .setRotation(0);
        }
        image.setDepth(getEnemyTelegraphDepth(role))
            .setTint(color).setAlpha(0.38 + progress * 0.5).setVisible(true);
    }

    public renderProjectiles(active: readonly ProjectileVisual[]): void {
        this.projectiles.forEach((image, index) => {
            const projectile = active[index];
            if (projectile === undefined) {
                image.setVisible(false);
                return;
            }
            image.setPosition(projectile.x, projectile.y)
                .setRotation(Math.atan2(projectile.velocityY, projectile.velocityX))
                .setTint(roleColors.longbowman)
                .setVisible(true);
        });
    }

    public playArrowStrike(source: WorldPoint, target: WorldPoint): void {
        const image = this.arrowFlights.find((candidate) => !candidate.visible) ?? this.arrowFlights[0]!;
        this.scene.tweens.killTweensOf(image);
        const distance = Phaser.Math.Distance.Between(source.x, source.y, target.x, target.y);
        image.setPosition((source.x + target.x) / 2, (source.y + target.y) / 2)
            .setRotation(Phaser.Math.Angle.Between(source.x, source.y, target.x, target.y))
            .setDisplaySize(Math.min(distance, 190), 18)
            .setTint(roleColors.longbowman)
            .setAlpha(1)
            .setVisible(true);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            duration: 160,
            onComplete: () => image.setVisible(false).setDisplaySize(42, 18),
        });
    }

    public renderZones(active: readonly ZoneVisual[]): void {
        this.zones.forEach((image, index) => {
            const zone = active[index];
            if (zone === undefined) {
                image.setVisible(false);
                return;
            }
            const diameter = zone.radius * 2;
            image.setPosition(zone.x, zone.y)
                .setTexture(enemyActionTextureKey, zone.kind === "exorcism" ? 4 : 3)
                .setDisplaySize(diameter, diameter)
                .setTint(zone.kind === "exorcism" ? roleColors.exorcist : roleColors.priest)
                .setAlpha(0.55)
                .setVisible(true);
        });
    }

    public playImpact(
        role: EnemyRole,
        point: WorldPoint,
        diameter = 92,
        variant: EnemyImpactVariant = "melee",
    ): void {
        const image = this.impacts.find((candidate) => !candidate.visible) ?? this.impacts[0]!;
        this.scene.tweens.killTweensOf(image);
        const frame = getEnemyImpactFrame(variant);
        image.setTexture(enemyActionTextureKey, frame)
            .setPosition(point.x, point.y)
            .setDisplaySize(diameter * 0.65, diameter * 0.65)
            .setDepth(getEnemyImpactDepth(variant))
            .setTint(roleColors[role])
            .setAlpha(0.85);
        const baseScaleX = image.scaleX;
        const baseScaleY = image.scaleY;
        const scale = getEnemyImpactScalePlan(baseScaleX, baseScaleY);
        image.setScale(scale.startX, scale.startY).setVisible(true);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            scaleX: scale.endX,
            scaleY: scale.endY,
            duration: 220,
            onComplete: () => image.setVisible(false).setScale(baseScaleX, baseScaleY),
        });
    }

    public playDeath(role: EnemyRole, point: WorldPoint, displayWidth: number): void {
        const image = this.impacts.find((candidate) => !candidate.visible) ?? this.impacts[0]!;
        this.scene.tweens.killTweensOf(image);
        image.setTexture(enemyAnimationTextureKeys[role], 7)
            .setPosition(point.x, point.y)
            .setDisplaySize(displayWidth, displayWidth * 1.25)
            .setDepth(enemyImpactDepth)
            .clearTint()
            .setAlpha(1)
            .setVisible(true);
        this.scene.tweens.add({
            targets: image,
            alpha: 0,
            duration: 480,
            delay: 180,
            onComplete: () => image.setVisible(false),
        });
    }

    public setPaused(paused: boolean): void {
        for (const image of [...this.telegraphs.values(), ...this.arrowFlights, ...this.impacts]) {
            for (const tween of this.scene.tweens.getTweensOf(image)) {
                if (paused) tween.pause(); else tween.resume();
            }
        }
    }

    public destroy(): void {
        for (const image of [
            ...this.telegraphs.values(), ...this.projectiles, ...this.arrowFlights, ...this.zones, ...this.impacts,
        ]) {
            this.scene.tweens.killTweensOf(image);
            image.destroy();
        }
        this.telegraphs.clear();
    }

    private createTelegraph(enemyId: number): Phaser.GameObjects.Image {
        if (this.telegraphs.size >= 12) {
            const reusable = [...this.telegraphs.entries()].find(([, image]) => !image.visible);
            if (reusable !== undefined) {
                this.telegraphs.delete(reusable[0]);
                this.telegraphs.set(enemyId, reusable[1]);
                return reusable[1];
            }
        }
        const image = this.scene.add.image(0, 0, enemyActionTextureKey, 1)
            .setDepth(enemyTelegraphDepth)
            .setVisible(false);
        this.telegraphs.set(enemyId, image);
        return image;
    }
}
