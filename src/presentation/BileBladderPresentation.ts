import Phaser from "phaser";
import { bileCooldownMs, type BileSnapshot } from "../hellRoots/BileBladder";
import type { HellOrganSnapshot } from "../hellRoots/HellOrgans";
import { bileBladderTexture } from "./HellRootsArt";

export class BileBladderPresentation {
    private readonly body: Phaser.GameObjects.Image;
    private readonly filling: Phaser.GameObjects.Image;
    private readonly puddle: Phaser.GameObjects.Image;
    private readonly bubbles: Phaser.GameObjects.Graphics;
    private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        || import.meta.env.DEV && new URLSearchParams(window.location.search).get("hellRootsReducedMotion") === "1";

    public constructor(scene: Phaser.Scene, strike: () => void) {
        const texture = scene.textures.get(bileBladderTexture);
        const source = texture.getSourceImage();
        const size = Math.floor(source.width / 2);
        if (!texture.has("empty")) for (const [index, name] of ["empty", "full", "burst", "puddle"].entries())
            texture.add(name, 0, index % 2 * size, Math.floor(index / 2) * size, size, size);
        this.puddle = scene.add.image(0, 0, bileBladderTexture, "puddle").setDepth(0.72).setVisible(false);
        this.body = scene.add.image(0, 0, bileBladderTexture, "empty").setDepth(0.83).setVisible(false);
        this.filling = scene.add.image(0, 0, bileBladderTexture, "full").setDepth(0.831).setVisible(false);
        this.bubbles = scene.add.graphics().setDepth(0.84);
        this.body.setInteractive(new Phaser.Geom.Circle(size / 2, size / 2, size * 0.45), Phaser.Geom.Circle.Contains);
        this.body.on("pointerdown", (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
            event.stopPropagation(); strike();
        });
    }

    public render(organ: HellOrganSnapshot, state: BileSnapshot, now: number, visible: boolean): void {
        const position = organ.position;
        this.body.setVisible(visible && !!position);
        this.filling.setVisible(false);
        this.puddle.setVisible(visible && !!state.puddle);
        this.bubbles.clear();
        if (!visible || !position) return;
        const elapsed = bileCooldownMs - state.cooldownMs;
        const attack = state.activation > 0 && elapsed < 600;
        const indentation = attack && elapsed < 110;
        const fill = 1 - state.cooldownMs / bileCooldownMs;
        const breath = this.reduced || !organ.available ? 1 : 1 + Math.sin(now / 450) * 0.018 * fill;
        const size = 160 * breath;
        const alpha = organ.available ? 1 : 0.45;
        this.body.setPosition(position.x, position.y).setFrame(attack ? indentation ? "full" : "burst" : "empty")
            .setDisplaySize(size * (indentation && !this.reduced ? 1.08 : 1), size * (indentation && !this.reduced ? 0.85 : 1))
            .setAlpha(alpha).setTint(organ.connection?.organSuppressed ? 0x999999 : 0xffffff);
        if (!attack) this.filling.setVisible(true).setPosition(position.x, position.y)
            .setDisplaySize(size, size).setAlpha(fill * alpha).setTint(organ.connection?.organSuppressed ? 0x999999 : 0xffffff);
        const pool = state.puddle;
        if (pool) {
            const fade = Math.min(1, pool.remainingMs / 1000);
            // Atlas puddle occupies roughly 80% of its cell; align its centre and readable edge with the domain circle.
            this.puddle.setPosition(pool.x - pool.radius * 0.025, pool.y - pool.radius * 0.06)
                .setDisplaySize(pool.radius * 2.5, pool.radius * 2.5).setAlpha(0.7 * fade);
            if (!this.reduced) for (let i = 0; i < 8; i++) {
                const phase = (now / 1100 + i * 0.17) % 1;
                const angle = i * Math.PI * 0.764;
                const radius = pool.radius * (0.4 + (i % 3) * 0.19);
                this.bubbles.lineStyle(1.4, 0xe8db70, Math.sin(phase * Math.PI) * 0.65 * fade)
                    .strokeCircle(pool.x + Math.cos(angle) * radius, pool.y + Math.sin(angle) * radius, 2 + phase * 5);
            }
        }
        if (attack && !this.reduced && elapsed >= 110) for (let i = 0; i < 10; i++) {
            const progress = (elapsed - 110) / 490;
            const angle = i * Math.PI / 5;
            const radius = 30 + progress * (state.puddle?.radius ?? 140) * 0.75;
            this.bubbles.fillStyle(0xc8bb36, 0.9 * (1 - progress)).fillCircle(
                position.x + Math.cos(angle) * radius, position.y + Math.sin(angle) * radius - Math.sin(progress * Math.PI) * 25,
                5 * (1 - progress) + 1);
        }
    }

    public destroy(): void { this.body.destroy(); this.filling.destroy(); this.puddle.destroy(); this.bubbles.destroy(); }
}
