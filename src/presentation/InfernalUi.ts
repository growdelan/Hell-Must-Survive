import Phaser from "phaser";

export const infernalUi = {
    panel: 0x181618,
    iron: 0x82786a,
    bone: 0xeee1c6,
    focus: 0xffe6ac,
    text: "#eee7db",
    muted: "#c1b8aa",
    titleFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "system-ui, sans-serif",
};

export function createInfernalFrame(
    scene: Phaser.Scene, x: number, y: number, width: number, height: number,
): Phaser.GameObjects.Graphics {
    const frame = scene.add.graphics().setPosition(x, y).setScrollFactor(0);
    frame.fillStyle(infernalUi.panel, 0.97).fillRect(0, 0, width, height);
    frame.lineStyle(1, infernalUi.iron).strokeRect(0, 0, width, height);
    frame.lineStyle(1, 0x524c43).strokeRect(4, 4, width - 8, height - 8);
    frame.lineStyle(3, infernalUi.bone);
    frame.beginPath().moveTo(0, 18).lineTo(0, 0).lineTo(18, 0);
    frame.moveTo(width - 18, height).lineTo(width, height).lineTo(width, height - 18).strokePath();
    return frame;
}
