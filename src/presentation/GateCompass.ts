import Phaser from "phaser";
import type { GateWarningPayload } from "../gameEvents";

/** Kierunek do wrót w układzie ekranu; żar oznacza aktywne zagrożenie. */
export class GateCompass extends Phaser.GameObjects.Container {
    private readonly needle: Phaser.GameObjects.Graphics;
    private readonly ember: Phaser.GameObjects.Graphics;

    public constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.setScrollFactor(0);
        this.setSize(88, 88);
        const face = scene.add.graphics();
        face.fillStyle(0x09090b, 0.95).fillCircle(0, 0, 38);
        face.lineStyle(3, 0x292326).strokeCircle(0, 0, 36);
        face.lineStyle(1, 0x998064).strokeCircle(0, 0, 34);
        face.lineStyle(1, 0x554637).strokeCircle(0, 0, 29);
        for (let index = 0; index < 16; index += 1) {
            const angle = index * Math.PI / 8;
            const radius = index % 2 === 0 ? 25 : 29;
            face.lineStyle(1, index % 2 === 0 ? 0xb39a75 : 0x5a4d40);
            face.lineBetween(Math.sin(angle) * radius, Math.cos(angle) * radius,
                Math.sin(angle) * 32, Math.cos(angle) * 32);
        }
        this.add(face);
        for (let index = 0; index < 8; index += 1) {
            const ray = scene.add.graphics().setRotation(index * Math.PI / 4);
            const length = index % 2 === 0 ? 44 : 38;
            ray.fillStyle(0x3e3530).fillTriangle(-4, -31, 0, -length, 4, -31);
            ray.lineStyle(1, 0xb19a78).lineBetween(0, -length, 4, -31);
            ray.fillStyle(0x493e32).fillTriangle(-4, -7, 0, -23, 0, 0);
            ray.fillStyle(0x766047).fillTriangle(0, -23, 4, -7, 0, 0);
            this.add(ray);
        }
        this.ember = scene.add.graphics().setVisible(false);
        this.ember.lineStyle(3, 0xeb6734, 0.85).strokeCircle(0, 0, 35);
        this.ember.lineStyle(7, 0xb73520, 0.18).strokeCircle(0, 0, 36);
        this.needle = scene.add.graphics();
        this.needle.fillStyle(0x675444).fillTriangle(-5, 0, 0, 22, 5, 0);
        this.needle.fillStyle(0xe8ce91).fillTriangle(-7, 3, 0, -28, 0, 0);
        this.needle.fillStyle(0x927347).fillTriangle(0, -28, 7, 3, 0, 0);
        const hub = scene.add.graphics();
        hub.fillStyle(0x151114).fillCircle(0, 0, 5);
        hub.lineStyle(1, 0xc7a16b).strokeCircle(0, 0, 5);
        hub.fillStyle(0xb64d2b).fillCircle(0, 0, 2);
        this.add([this.ember, this.needle, hub]);
    }

    public updateWarning(direction: GateWarningPayload["direction"], underAttack: boolean, offscreen: boolean): void {
        this.needle.setRotation(({ góra: 0, prawo: Math.PI / 2, dół: Math.PI, lewo: -Math.PI / 2 })[direction]);
        this.needle.setAlpha(underAttack || offscreen ? 1 : 0.4);
        this.ember.setVisible(underAttack);
    }
}
