import type Phaser from "phaser";

const textureKey = "terrain-gate-shield-dome";
const rearTextureKey = "terrain-gate-shield-dome-rear";

export class GateShieldDome {
    public constructor(private readonly front: Phaser.GameObjects.Image, private readonly rear: Phaser.GameObjects.Image) {}

    public setPosition(x: number, y: number): this {
        this.front.setPosition(x, y);
        this.rear.setPosition(x, y);
        return this;
    }

    public setAlpha(alpha: number): this {
        this.front.setAlpha(alpha);
        this.rear.setAlpha(alpha);
        return this;
    }

    public setVisible(visible: boolean): this {
        this.front.setVisible(visible);
        this.rear.setVisible(visible);
        return this;
    }

    public destroy(): void {
        this.front.destroy();
        this.rear.destroy();
    }
}

/** Powłoka jest wyłącznie wizualna; nagroda nadal chroni tylko Wrota. */
export function createGateShieldDome(scene: Phaser.Scene): GateShieldDome {
    if (!scene.textures.exists(textureKey)) {
        const texture = scene.textures.createCanvas(textureKey, 512, 512)!;
        const context = texture.context;
        const silhouette = (): void => {
            context.beginPath();
            context.moveTo(36, 340);
            context.bezierCurveTo(36, 165, 124, 40, 256, 40);
            context.bezierCurveTo(388, 40, 476, 165, 476, 340);
            context.bezierCurveTo(476, 420, 36, 420, 36, 340);
            context.closePath();
        };
        silhouette();
        const membrane = context.createRadialGradient(182, 116, 12, 256, 255, 300);
        membrane.addColorStop(0, "rgba(255,231,179,0.18)");
        membrane.addColorStop(0.32, "rgba(210,164,193,0.06)");
        membrane.addColorStop(0.7, "rgba(112,53,98,0.10)");
        membrane.addColorStop(1, "rgba(230,185,135,0.26)");
        context.fillStyle = membrane;
        context.fill();
        context.save();
        context.clip();
        context.shadowColor = "#efc990";
        context.shadowBlur = 18;
        context.strokeStyle = "rgba(231,195,142,0.48)";
        context.lineWidth = 3;
        context.stroke();
        const sheen = context.createLinearGradient(100, 70, 280, 360);
        sheen.addColorStop(0, "rgba(255,242,202,0.36)");
        sheen.addColorStop(0.5, "rgba(241,208,164,0.08)");
        sheen.addColorStop(1, "rgba(241,208,164,0)");
        context.strokeStyle = sheen;
        context.lineWidth = 9;
        context.beginPath();
        context.moveTo(72, 280);
        context.bezierCurveTo(85, 151, 143, 85, 216, 70);
        context.stroke();
        context.restore();
        context.beginPath();
        context.ellipse(256, 340, 220, 60, 0, 0, Math.PI);
        context.strokeStyle = "rgba(230,191,141,0.48)";
        context.lineWidth = 2;
        context.shadowColor = "#b76b99";
        context.shadowBlur = 12;
        context.stroke();
        texture.refresh();
    }
    if (!scene.textures.exists(rearTextureKey)) {
        const texture = scene.textures.createCanvas(rearTextureKey, 512, 512)!;
        const context = texture.context;
        context.beginPath();
        context.ellipse(256, 340, 220, 60, 0, Math.PI, Math.PI * 2);
        context.strokeStyle = "rgba(230,191,141,0.48)";
        context.lineWidth = 2;
        context.shadowColor = "#b76b99";
        context.shadowBlur = 12;
        context.stroke();
        texture.refresh();
    }
    // Tylna krawędź podstawy musi być poniżej Wrót (1) i Lewiatana również za Wrotami (0.6).
    const rear = scene.add.image(0, 0, rearTextureKey).setOrigin(0.5, 340 / 512).setDepth(0.5).setVisible(false);
    const front = scene.add.image(0, 0, textureKey).setOrigin(0.5, 340 / 512).setDepth(4.5).setVisible(false);
    return new GateShieldDome(front, rear);
}
