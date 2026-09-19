import Phaser from "phaser";
import type { HellOrganSnapshot, NewHellOrganType } from "../hellRoots/HellOrgans";
import type { OrganVisualState } from "../hellRoots/OrganEffects";

export class OrganAnatomyPresentation {
    private readonly body: Phaser.GameObjects.Image;
    private readonly effects: Phaser.GameObjects.Graphics;
    private readonly filling?: Phaser.GameObjects.Image;
    private readonly frameWidth: number;
    private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        || import.meta.env.DEV && new URLSearchParams(window.location.search).get("hellRootsReducedMotion") === "1";

    public constructor(scene: Phaser.Scene, private readonly type: NewHellOrganType, key: string, strike?: () => void) {
        const texture = scene.textures.get(key); const source = texture.getSourceImage();
        const width = Math.floor(source.width / 2); const height = Math.floor(source.height / 2);
        this.frameWidth = width;
        if (!texture.has("rest")) for (const [index, frame] of ["rest", "ready", "attack", "recovery"].entries()) {
            // Wyciągnięty jęzor zajmuje pusty margines sąsiedniej komórki, bez obcinania końcówki.
            const extension = type === "tongue" && index >= 2 ? Math.floor(width * 0.2) : 0;
            texture.add(frame, 0, index % 2 * width + (index === 3 ? extension : 0), Math.floor(index / 2) * height,
                width + (index === 2 ? extension : -extension), height);
        }
        this.body = scene.add.image(0, 0, key, "rest").setDepth(0.83).setVisible(false);
        if (type === "vessel") this.filling = scene.add.image(0, 0, key, "ready").setDepth(0.831).setVisible(false);
        this.effects = scene.add.graphics().setDepth(2.2);
        if (strike) {
            this.body.setInteractive(new Phaser.Geom.Circle(width / 2, height / 2, Math.min(width, height) * 0.44), Phaser.Geom.Circle.Contains);
            this.body.on("pointerdown", (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
                event.stopPropagation(); strike();
            });
        }
    }

    public render(organ: HellOrganSnapshot, state: OrganVisualState, now: number, visible: boolean): void {
        this.effects.clear(); this.body.setVisible(visible && !!organ.position);
        this.filling?.setVisible(false);
        if (!visible || !organ.position) return;
        const p = organ.position;
        const attacking = state.flashMs > 0;
        const ready = organ.available && (this.type === "vessel" ? (state.fullness ?? 0) > 0 : state.preparing || state.cooldownMs <= 0);
        const breath = this.reduced || !organ.available ? 1 : 1 + Math.sin(now / 550) * 0.018;
        const squash = attacking && !this.reduced ? 0.93 : 1;
        const frame = attacking ? "attack" : state.preparing ? "ready" : !organ.available || this.type === "vessel" ? "rest" : ready ? "ready" : "recovery";
        const extension = this.type === "tongue" && (frame === "attack" || frame === "recovery") ? Math.floor(this.frameWidth * 0.2) : 0;
        const width = this.frameWidth + (frame === "attack" ? extension : -extension);
        const anchor = this.frameWidth / 2 - (frame === "recovery" ? extension : 0);
        this.body.setFrame(frame).setOrigin(anchor / width, 0.5).setPosition(p.x, p.y)
            .setDisplaySize(150 * breath * width / this.frameWidth, 150 * breath * squash)
            .setAlpha(organ.available || attacking || state.preparing ? 1 : 0.42)
            .setTint(organ.connection?.organSuppressed ? 0x999999 : 0xffffff);
        if (this.type === "tongue" && this.body.input) (this.body.input.hitArea as Phaser.Geom.Circle)
            .setTo(anchor, this.frameWidth / 2, this.frameWidth * 0.44);
        if (this.filling && !attacking) this.filling.setVisible(true).setPosition(p.x, p.y)
            .setDisplaySize(150 * breath, 150 * breath).setAlpha((state.fullness ?? 0) * (organ.available ? 1 : 0.42));
        if (state.preparing && this.type !== "eye") this.effects.lineStyle(2, 0xbc654f, 0.5)
            .strokeCircle(p.x, p.y, state.radius);
        if (state.preparing && this.type === "eye") for (const target of state.targets) this.effects.lineStyle(1.5, 0xe0a95b, 0.65)
            .lineBetween(p.x, p.y, target.x, target.y).strokeCircle(target.x, target.y, 12);
        if (this.type === "tongue") for (const target of state.targets) this.effects.lineStyle(2, 0xc775a4, 0.9)
            .strokeTriangle(target.x - 6, target.y - 24, target.x + 6, target.y - 24, target.x, target.y - 12);
        if (attacking && this.type === "nerve") this.effects.lineStyle(4, 0xf98534, Math.min(0.8, state.flashMs / 550))
            .strokeCircle(p.x, p.y, state.radius * (this.reduced ? 1 : 1 - state.flashMs / 700));
        if (attacking && this.type !== "nerve") for (const target of state.targets.slice(0, 8)) {
            this.effects.lineStyle(3, 0xcb9a70, Math.min(1, state.flashMs / 250))
                .lineBetween(p.x, p.y, target.x, target.y);
            this.effects.fillStyle(0xffd79a, 0.8).fillCircle(target.x, target.y, 5);
        }
    }

    public destroy(): void { this.body.destroy(); this.filling?.destroy(); this.effects.destroy(); }
}
