import Phaser from "phaser";

import type { WorldPoint } from "../combat/Combat";
import type { RunSnapshot } from "../run/RunSession";
import { getAbyssVisualProfile } from "../progression/Abyss";
import { availableUpgrades, type UpgradePath } from "../progression/Upgrades";
import { awakeningTextureKeys, eventHorizonTentacleTextureKey, getUpgradeVisualStates, upgradeArt, worldTextureKeys } from "./GameArt";
import { getLeviathanBehindGateDepth, groundAuraDepth } from "./PresentationDepth";

export class LeviathanPresentation {
    private readonly body: Phaser.GameObjects.Graphics;
    private readonly maw: Phaser.GameObjects.Graphics;
    private readonly wounds: Phaser.GameObjects.Graphics;
    private readonly secondMouth: Phaser.GameObjects.Graphics;
    private readonly aura: Phaser.GameObjects.Graphics;
    private readonly abyssLimbs: Phaser.GameObjects.Graphics;
    private readonly abyssEyes: Phaser.GameObjects.Graphics;
    private readonly broodCocoons: Phaser.GameObjects.Graphics;
    private readonly infernalSpines: Phaser.GameObjects.Graphics;
    private readonly mutationImages = new Map<string, Phaser.GameObjects.Image>();
    private readonly awakeningImages = new Map<UpgradePath, Phaser.GameObjects.Image>();
    private readonly motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    private readonly eventHorizonTentacles: Phaser.GameObjects.Image[] = [];
    private readonly ascendantCrown: Phaser.GameObjects.Image | undefined;
    private lastSignature = "";
    private behindGate = false;
    private readonly bodyDepths: ReadonlyArray<readonly [Phaser.GameObjects.Graphics | Phaser.GameObjects.Image, number]>;

    public constructor(
        scene: Phaser.Scene,
        private readonly anchor: Phaser.GameObjects.Components.Transform,
        private readonly rasterArt = false,
    ) {
        this.body = scene.add.graphics().setDepth(2.8);
        this.maw = scene.add.graphics().setDepth(3.4);
        this.wounds = scene.add.graphics().setDepth(3.5);
        this.secondMouth = scene.add.graphics().setDepth(3.4);
        this.aura = scene.add.graphics().setDepth(groundAuraDepth);
        this.abyssLimbs = scene.add.graphics().setDepth(2.75);
        this.abyssEyes = scene.add.graphics().setDepth(3.55);
        this.broodCocoons = scene.add.graphics().setDepth(3.5);
        this.infernalSpines = scene.add.graphics().setDepth(2.9);
        if (rasterArt) {
            for (const side of [-1, 1]) {
                this.eventHorizonTentacles.push(scene.add.image(0, 0, eventHorizonTentacleTextureKey)
                    .setOrigin(side < 0 ? 0.465 : 0.535, 0.97)
                    .setFlipX(side < 0)
                    .setDisplaySize(112, 168)
                    .setDepth(2.75)
                    .setVisible(false));
            }
            for (const graphics of [this.body, this.maw, this.wounds, this.secondMouth, this.aura, this.abyssLimbs,
                this.abyssEyes, this.broodCocoons, this.infernalSpines]) {
                graphics.setVisible(false);
            }
            availableUpgrades.forEach((upgrade, index) => {
                const image = scene.add.image(0, 0, upgradeArt[upgrade.id]!.mutationKey)
                    .setDepth(2.82 + (index % 3) * 0.04)
                    .setVisible(false);
                this.mutationImages.set(upgrade.id, image);
            });
            for (const path of ["gluttony", "abyss", "hellspawn"] as const) {
                this.awakeningImages.set(path, scene.add.image(0, 0, awakeningTextureKeys[path])
                    .setDepth(2.66)
                    .setAlpha(0.76)
                    .setVisible(false));
            }
            this.ascendantCrown = scene.add.image(0, 0, worldTextureKeys.ascendantCrown)
                .setDepth(2.62)
                .setAlpha(0.78)
                .setVisible(false);
        }
        this.bodyDepths = [this.body, this.maw, this.wounds, this.secondMouth, this.abyssLimbs,
            this.abyssEyes, this.broodCocoons, this.infernalSpines,
            ...this.mutationImages.values(), ...this.awakeningImages.values(), ...this.eventHorizonTentacles,
            ...(this.ascendantCrown ? [this.ascendantCrown] : [])]
            .map(object => [object, object.depth] as const);
    }

    public setBehindGate(behindGate: boolean): void {
        if (this.behindGate === behindGate) return;
        this.behindGate = behindGate;
        for (const [object, frontDepth] of this.bodyDepths) {
            object.setDepth(behindGate ? getLeviathanBehindGateDepth(frontDepth) : frontDepth);
        }
    }

    public update(snapshot: RunSnapshot, facing: WorldPoint, activeTimeMs: number, infernalSpinesExtension = 0): void {
        const objects = [this.body, this.maw, this.wounds, this.secondMouth, this.aura, this.abyssLimbs, this.abyssEyes,
            this.broodCocoons, this.infernalSpines];
        for (const object of objects) {
            object.setPosition(this.anchor.x, this.anchor.y);
        }
        for (const object of this.awakeningImages.values()) {
            object.setPosition(this.anchor.x, this.anchor.y);
        }
        this.ascendantCrown?.setPosition(this.anchor.x, this.anchor.y);
        const rotation = Math.atan2(facing.y, facing.x) + Math.PI / 2;
        this.maw.setRotation(rotation);
        this.secondMouth.setRotation(rotation);
        const signature = JSON.stringify({
            ranks: snapshot.upgradeRanks,
            awakened: snapshot.gluttonyAwakened,
            abyssAwakened: snapshot.abyssAwakened,
            hellspawnAwakened: snapshot.hellspawnAwakened,
            ascendant: snapshot.ascendantPath,
            variant: snapshot.activeAwakensVariant,
        });
        if (this.rasterArt) {
            this.redrawRaster(snapshot, activeTimeMs);
            const tentaclesVisible = snapshot.activeAwakensVariant === "event-horizon";
            const reducedMotion = this.motionPreference.matches;
            this.eventHorizonTentacles.forEach((image, index) => {
                const side = index === 0 ? -1 : 1;
                const sway = reducedMotion ? 0 : Math.sin(activeTimeMs / 520) * 0.045;
                image.setVisible(tentaclesVisible)
                    .setPosition(this.anchor.x + side * 28, this.anchor.y + 38)
                    .setRotation(side * (0.42 + sway));
            });
        } else if (signature !== this.lastSignature) {
            this.lastSignature = signature;
            this.redraw(snapshot);
        }
        if (this.rasterArt) {
            const rasterPulse = 1 + Math.sin(activeTimeMs / 260) * 0.025;
            for (const image of this.awakeningImages.values()) {
                image.setDisplaySize(156 * rasterPulse, 156 * rasterPulse);
            }
            if (this.ascendantCrown?.visible) {
                const ascendantPulse = 1 + Math.sin(activeTimeMs / 220) * 0.035;
                this.ascendantCrown.setRotation(activeTimeMs / 5200)
                    .setDisplaySize(196 * ascendantPulse, 196 * ascendantPulse);
            }
            return;
        }
        const pulse = 1 + Math.sin(activeTimeMs / 180) * 0.035;
        this.wounds.setScale(pulse);
        this.aura.setRotation(activeTimeMs / 1600);
        this.abyssLimbs.setRotation(Math.sin(activeTimeMs / 520) * 0.08);
        this.abyssEyes.setScale(1, 0.82 + Math.abs(Math.sin(activeTimeMs / 430)) * 0.18);
        this.broodCocoons.setScale(1 + Math.sin(activeTimeMs / 240) * 0.055);
        this.infernalSpines.setScale(1, 0.72 + infernalSpinesExtension * 0.48);
    }

    public destroy(): void {
        this.body.destroy();
        this.maw.destroy();
        this.wounds.destroy();
        this.secondMouth.destroy();
        this.aura.destroy();
        this.abyssLimbs.destroy();
        this.abyssEyes.destroy();
        this.broodCocoons.destroy();
        this.infernalSpines.destroy();
        for (const image of this.mutationImages.values()) {
            image.destroy();
        }
        for (const image of this.awakeningImages.values()) {
            image.destroy();
        }
        this.ascendantCrown?.destroy();
        for (const image of this.eventHorizonTentacles) image.destroy();
    }

    private redrawRaster(snapshot: RunSnapshot, activeTimeMs: number): void {
        const states = new Map(getUpgradeVisualStates(snapshot.upgradeRanks).map((state) => [state.id, state]));
        for (const [index, upgrade] of availableUpgrades.entries()) {
            const image = this.mutationImages.get(upgrade.id)!;
            const state = states.get(upgrade.id);
            if (state === undefined) {
                image.setVisible(false);
                continue;
            }
            const phase = activeTimeMs / 620 + index * 0.73;
            const angle = state.angle + Math.sin(phase) * 0.045;
            const distance = state.distance * (1 + Math.sin(phase * 0.84) * 0.035);
            const pulse = 1 + Math.sin(phase * 1.17) * 0.035;
            image
                .setPosition(
                    this.anchor.x + Math.cos(angle) * distance,
                    this.anchor.y + Math.sin(angle) * distance,
                )
                .setDisplaySize(state.size * pulse, state.size * pulse)
                .setRotation(angle + Math.PI / 2)
                .setAlpha(0.72 + state.rank * 0.08)
                .setVisible(true);
        }

        const awakened: Readonly<Record<UpgradePath, boolean>> = {
            gluttony: snapshot.gluttonyAwakened,
            abyss: snapshot.abyssAwakened,
            hellspawn: snapshot.hellspawnAwakened,
        };
        for (const path of ["gluttony", "abyss", "hellspawn"] as const) {
            const image = this.awakeningImages.get(path)!;
            image.setVisible(awakened[path]).setDisplaySize(156, 156);
        }
        this.ascendantCrown?.setVisible(snapshot.ascendantPath !== undefined).setDisplaySize(196, 196);
    }

    private redraw(snapshot: RunSnapshot): void {
        const mawRank = snapshot.upgradeRanks["devouring-maw"] ?? 0;
        const feastRank = snapshot.upgradeRanks["feast-of-flesh"] ?? 0;
        const stomachRank = snapshot.upgradeRanks["bottomless-stomach"] ?? 0;
        const ruptureRank = snapshot.upgradeRanks["ruptured-belly"] ?? 0;
        const secondMouthRank = snapshot.upgradeRanks["second-mouth"] ?? 0;
        const graspRank = snapshot.upgradeRanks["grasp-of-the-abyss"] ?? 0;
        const armsRank = snapshot.upgradeRanks["many-armed-horror"] ?? 0;
        const reachRank = snapshot.upgradeRanks["abyssal-reach"] ?? 0;
        const eyesRank = snapshot.upgradeRanks["eyes-of-the-deep"] ?? 0;
        const broodRank = snapshot.upgradeRanks["brood-within"] ?? 0;
        const spinesRank = snapshot.upgradeRanks["infernal-spines"] ?? 0;
        const motherRank = snapshot.upgradeRanks["broodmother"] ?? 0;
        const abyssVisual = getAbyssVisualProfile({
            graspRank,
            armsRank,
            reachRank,
            eyesRank,
            awakened: snapshot.abyssAwakened,
            ascendant: snapshot.ascendantPath === "abyss",
        });
        const awakenedScale = snapshot.gluttonyAwakened ? 1.18 : 1;
        const ascendantScale = snapshot.ascendantPath === "gluttony" ? 1.38 : 1;

        this.body.clear();
        if (stomachRank > 0 || snapshot.gluttonyAwakened) {
            const radius = (49 + stomachRank * 6) * awakenedScale * ascendantScale;
            this.body.fillStyle(0x8a2430, 0.36).fillEllipse(0, 7, radius * 2.15, radius * 1.8);
        }

        this.maw.clear();
        if (mawRank > 0) {
            const width = (48 + mawRank * 13) * awakenedScale * ascendantScale;
            this.maw.fillStyle(0x18070b, 0.92).fillEllipse(0, -47, width, 22 + mawRank * 5);
            this.maw.lineStyle(2 + mawRank, 0xffd08a, 0.95).strokeEllipse(0, -47, width, 22 + mawRank * 5);
            for (let row = 0; row < mawRank; row += 1) {
                this.maw.fillStyle(0xffe2ad, 0.9).fillTriangle(-16 + row * 10, -58, -10 + row * 10, -47, -4 + row * 10, -58);
            }
        }

        this.wounds.clear();
        if (ruptureRank > 0) {
            this.wounds.lineStyle(2 + ruptureRank, 0xff5a55, 0.86);
            for (let index = 0; index < ruptureRank + 1; index += 1) {
                const y = -22 + index * 17;
                this.wounds.lineBetween(-40, y, -18, y + 8).lineBetween(-18, y + 8, -2, y - 4);
            }
        }

        this.secondMouth.clear();
        if (secondMouthRank > 0) {
            const count = secondMouthRank === 3 ? 2 : 1;
            for (let index = 0; index < count; index += 1) {
                const x = count === 1 ? 0 : index === 0 ? -28 : 28;
                this.secondMouth.fillStyle(0x21070c, 0.95).fillEllipse(x, 50, 30 + secondMouthRank * 5, 15);
                this.secondMouth.lineStyle(3, 0xffbd78, 0.9).strokeEllipse(x, 50, 30 + secondMouthRank * 5, 15);
            }
        }

        this.aura.clear();
        if (feastRank > 0) {
            for (let index = 0; index < feastRank; index += 1) {
                this.aura.fillStyle(0xd92f45, 0.5).fillCircle(-58 + index * 58, 0, 5 + feastRank);
            }
        }
        if (snapshot.gluttonyAwakened) {
            this.aura.lineStyle(snapshot.ascendantPath === "gluttony" ? 7 : 4, 0xf04b43, 0.48)
                .strokeCircle(0, 0, snapshot.ascendantPath === "gluttony" ? 93 : 72);
        }

        this.abyssLimbs.clear();
        for (let index = 0; index < abyssVisual.limbCount + (snapshot.activeAwakensVariant === "event-horizon" ? 2 : 0); index += 1) {
            const angle = (Math.PI * 2 * index) / Math.max(1, abyssVisual.limbCount + (snapshot.activeAwakensVariant === "event-horizon" ? 2 : 0)) - Math.PI / 2;
            const bend = angle + (index % 2 === 0 ? 0.38 : -0.38);
            const startX = Math.cos(angle) * 35;
            const startY = Math.sin(angle) * 35;
            const middleX = Math.cos(bend) * abyssVisual.limbLength * 0.62;
            const middleY = Math.sin(bend) * abyssVisual.limbLength * 0.62;
            const endX = Math.cos(angle) * abyssVisual.limbLength;
            const endY = Math.sin(angle) * abyssVisual.limbLength;
            this.abyssLimbs.lineStyle(Math.max(3, 9 - reachRank), 0x623b91, 0.88)
                .beginPath().moveTo(startX, startY).lineTo(middleX, middleY).lineTo(endX, endY).strokePath();
            this.abyssLimbs.fillStyle(0xb37cff, 0.9).fillCircle(endX, endY, 3 + graspRank);
        }

        this.abyssEyes.clear();
        for (let index = 0; index < abyssVisual.eyeCount; index += 1) {
            const column = index % 4;
            const row = Math.floor(index / 4);
            const x = -30 + column * 20 + (row % 2) * 8;
            const y = -28 + row * 18;
            this.abyssEyes.fillStyle(0xe5d8ff, 0.95).fillEllipse(x, y, 13, 8);
            this.abyssEyes.fillStyle(0x26133f, 1).fillCircle(x, y, 3);
        }
        if (snapshot.abyssAwakened) {
            this.aura.lineStyle(snapshot.ascendantPath === "abyss" ? 7 : 4, 0x8d5bd1, 0.52)
                .strokeCircle(0, 0, snapshot.ascendantPath === "abyss" ? 101 : 76);
        }

        const broodTransformed = snapshot.hellspawnAwakened || snapshot.ascendantPath === "hellspawn";
        this.broodCocoons.clear();
        const cocoonCount = broodRank + motherRank + (broodTransformed ? 3 : 0);
        for (let index = 0; index < cocoonCount; index += 1) {
            const angle = index * 2.39996;
            const radius = 24 + (index % 2) * 17;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            this.broodCocoons.fillStyle(0xa65536, 0.95).fillEllipse(x, y, 12 + motherRank * 2, 18 + broodRank * 2);
            this.broodCocoons.lineStyle(2, 0xffb451, 0.75).strokeEllipse(x, y, 12 + motherRank * 2, 18 + broodRank * 2);
        }

        this.infernalSpines.clear();
        const spineCount = spinesRank * 2 + (broodTransformed ? 3 : 0);
        for (let index = 0; index < spineCount; index += 1) {
            const x = -42 + index * (84 / Math.max(1, spineCount - 1));
            const height = 18 + spinesRank * 6 + (snapshot.ascendantPath === "hellspawn" ? 10 : 0);
            this.infernalSpines.fillStyle(0xe87b3c, 0.9).fillTriangle(x - 6, -38, x + 6, -38, x, -38 - height);
        }
        if (broodTransformed) {
            this.aura.lineStyle(snapshot.ascendantPath === "hellspawn" ? 7 : 4, 0xd96b2b, 0.5)
                .strokeCircle(0, 0, snapshot.ascendantPath === "hellspawn" ? 105 : 78);
        }
    }
}
