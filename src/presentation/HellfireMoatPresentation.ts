import Phaser from "phaser";

import type { GateBounds } from "../combat/LateEnemyBehaviors";
import { getHellfireMoatProfile } from "../combat/HellfireMoat";
import type { GateUpgradeRank } from "../progression/GateUpgrades";
import { gateRuntimeTextureKeys } from "./GameArt";
import { getMoatContour } from "./HellfireMoatGeometry";
import { groundAuraDepth } from "./PresentationDepth";

const rowSize = 64;
const sparkCount = 12;

export class HellfireMoatPresentation {
    private readonly ground: Phaser.GameObjects.Graphics;
    private readonly sparks: Phaser.GameObjects.Graphics;
    private readonly flames: Phaser.GameObjects.Image[];
    private sparkOrigins: readonly { x: number; y: number }[] = [];
    private rank = 0;
    private ascended = false;

    public constructor(scene: Phaser.Scene, private readonly bounds: GateBounds) {
        this.ground = scene.add.graphics().setDepth(0.53).setVisible(false);
        this.sparks = scene.add.graphics().setDepth(groundAuraDepth).setVisible(false);
        this.flames = Array.from({ length: rowSize * 2 }, () => scene.add
            .image(0, 0, gateRuntimeTextureKeys.hellfireMoat, 0)
            .setOrigin(0.5, 0.94).setDepth(groundAuraDepth).setVisible(false));
    }

    public update(rank: 0 | GateUpgradeRank, ascended: boolean, activeTimeMs: number): void {
        if (rank !== this.rank || ascended !== this.ascended) {
            this.rank = rank;
            this.ascended = ascended;
            this.ground.setVisible(rank > 0);
            this.sparks.setVisible(rank > 0);
            for (const flame of this.flames) flame.setVisible(rank > 0);
            if (rank !== 0) this.layout(rank, ascended);
        }
        if (rank === 0) return;
        for (let index = 0; index < this.flames.length; index += 1) {
            // Czas aktywnego runu zapobiega przeskokom klatek po wznowieniu pauzy.
            this.flames[index]!.setFrame((Math.floor(activeTimeMs / 70) + index * 7) % 16);
        }
        this.sparks.clear();
        for (let index = 0; index < this.sparkOrigins.length; index += 1) {
            const origin = this.sparkOrigins[index]!;
            const age = (activeTimeMs / (1_100 + index * 41) + index * 0.618) % 1;
            this.sparks.fillStyle(ascended ? 0xffed9a : 0xffa43a, (1 - age) * 0.65)
                .fillRect(Math.round(origin.x + Math.sin(age * 5 + index) * 9),
                    Math.round(origin.y - age * (28 + rank * 5)), 2, 2);
        }
    }

    public destroy(): void {
        this.ground.destroy();
        this.sparks.destroy();
        for (const flame of this.flames) flame.destroy();
    }

    private layout(rank: GateUpgradeRank, ascended: boolean): void {
        const radius = getHellfireMoatProfile(rank, ascended).radius;
        const { x, y, width, height } = this.bounds;
        this.ground.clear();
        // Gruby obrys wypełnia wyłącznie fosę, pozostawiając przezroczysty środek Wrót.
        this.ground.lineStyle(radius, 0x250a08, 0.62).strokeRoundedRect(
            x - width / 2 - radius / 2, y - height / 2 - radius / 2,
            width + radius, height + radius, radius / 2,
        );
        for (const fraction of [0.22, 0.5, 0.8]) {
            const embers = getMoatContour(this.bounds, radius * fraction, rowSize * 2);
            for (const [thickness, color, alpha] of [[9, 0x9a230b, 0.25], [3, 0xff641b, 0.3]] as const) {
                this.ground.lineStyle(thickness, color, alpha).beginPath();
                for (let index = 0; index < embers.length; index += 1) {
                    const point = embers[index]!;
                    const emberX = point.x + Math.sin(index * 2.4) * 3;
                    const emberY = point.y + Math.cos(index * 1.7) * 3;
                    if (index === 0) this.ground.moveTo(emberX, emberY);
                    else this.ground.lineTo(emberX, emberY);
                }
                this.ground.closePath().strokePath();
            }
        }
        for (let row = 0; row < 2; row += 1) {
            const offset = radius * (row === 0 ? 0.3 : 0.72);
            const points = getMoatContour(this.bounds, offset, rowSize);
            for (let index = 0; index < rowSize; index += 1) {
                const point = points[index]!;
                const variation = (index * 13 % 17) / 17;
                const dx = point.x - Phaser.Math.Clamp(point.x, x - width / 2, x + width / 2);
                const dy = point.y - Phaser.Math.Clamp(point.y, y - height / 2, y + height / 2);
                const jitter = (variation - 0.5) * radius * 0.4 / offset;
                const flameX = point.x + dx * jitter;
                const flameY = point.y + dy * jitter;
                const flame = this.flames[row * rowSize + index]!;
                flame.setPosition(flameX, flameY)
                    .setDisplaySize(32 + variation * 15, 24 + rank * 4 + variation * 22)
                    .setAlpha(row === 0 ? 0.72 : 0.88)
                    .setTint(ascended ? 0xffedbe : 0xffffff)
                    .setFlipX(index % 3 === 0);
                this.ground.fillStyle(0x8d210c, 0.32)
                    .fillRect(Math.round(flameX) - 11, Math.round(flameY) - 3, 22, 7)
                    .lineStyle(2, 0xea581a, 0.35).beginPath()
                    .moveTo(flameX - 9, flameY + 2).lineTo(flameX - 3, flameY - 1)
                    .lineTo(flameX + 6, flameY + 3).strokePath();
            }
        }
        this.sparkOrigins = getMoatContour(this.bounds, radius * 0.78, sparkCount);
    }
}
