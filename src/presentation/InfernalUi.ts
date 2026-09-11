import Phaser from "phaser";

export const infernalUi = {
    panel: 0x21131e,
    iron: 0x987e5e,
    bone: 0xe8d8b7,
    focus: 0xffe3aa,
    text: "#e8dcc8",
    muted: "#b9a990",
    titleFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "system-ui, sans-serif",
};

export function createInfernalFrame(
    scene: Phaser.Scene, x: number, y: number, width: number, height: number,
): Phaser.GameObjects.Graphics {
    const frame = scene.add.graphics().setPosition(x, y).setScrollFactor(0);
    frame.fillStyle(infernalUi.panel, 0.96).fillRoundedRect(0, 0, width, height, 16);
    frame.lineStyle(1, infernalUi.iron).strokeRoundedRect(0, 0, width, height, 16);
    frame.lineStyle(1, infernalUi.iron, 0.25).strokeRoundedRect(5, 5, width - 10, height - 10, 12);
    frame.lineStyle(1, infernalUi.bone, 0.65);
    frame.lineBetween(width * 0.3, 0, width * 0.7, 0);
    frame.fillStyle(infernalUi.iron).fillPoints([
        { x: width / 2, y: -3 }, { x: width / 2 + 3, y: 0 },
        { x: width / 2, y: 3 }, { x: width / 2 - 3, y: 0 },
    ], true);
    return frame;
}
