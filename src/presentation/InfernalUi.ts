import Phaser from "phaser";

export const infernalUi = {
    panel: 0x14110f,
    raised: 0x261a15,
    action: 0x65241f,
    iron: 0x9d7251,
    bone: 0xeee1c6,
    focus: 0xffe0aa,
    text: "#eee1c6",
    muted: "#b9aa96",
    titleFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "system-ui, sans-serif",
};

export function createInfernalFrame(
    scene: Phaser.Scene, x: number, y: number, width: number, height: number,
): Phaser.GameObjects.Graphics {
    const frame = scene.add.graphics().setPosition(x, y).setScrollFactor(0);
    frame.fillStyle(infernalUi.panel, 0.97).fillRect(0, 0, width, height);
    frame.lineStyle(1, infernalUi.iron, 0.7).strokeRect(0, 0, width, height);
    frame.lineStyle(1, infernalUi.iron, 0.2).lineBetween(8, height - 5, width - 8, height - 5);
    frame.lineStyle(2, infernalUi.iron);
    for (const [cornerX, cornerY, directionX, directionY] of [
        [0, 0, 1, 1], [width, 0, -1, 1], [0, height, 1, -1], [width, height, -1, -1],
    ] as const) {
        frame.lineBetween(cornerX, cornerY + directionY * 7, cornerX + directionX * 7, cornerY);
    }
    return frame;
}
