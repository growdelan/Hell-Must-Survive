import Phaser from "phaser";
import { gateUpgradeTextureKeys } from "./GameArt";
import { gateUpgrades, type GateUpgradeId } from "../progression/GateUpgrades";
import { translateText } from "../i18n/Language";
import { visibleGateCooldowns, type GateCooldownSnapshot } from "../run/GateCooldowns";

export class GateCooldownHud extends Phaser.GameObjects.Container {
    private readonly slots = new Map<GateUpgradeId, {
        container: Phaser.GameObjects.Container; shade: Phaser.GameObjects.Graphics;
        border: Phaser.GameObjects.Graphics; button: HTMLButtonElement; activation: number; flashUntil: number;
    }>();
    private readonly tooltip: Phaser.GameObjects.Text;
    private tooltipUntil = 0;
    private now = 0;
    private readonly accessible = document.createElement("div");
    private focusTargets: HTMLButtonElement[] = [];

    private readonly handleKey = (event: KeyboardEvent): void => {
        if (event.code !== "Tab" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
            || this.focusTargets.length === 0) return;
        event.preventDefault();
        if (event.repeat) return;
        const index = this.focusTargets.indexOf(document.activeElement as HTMLButtonElement);
        const next = (index + 1) % this.focusTargets.length;
        this.focusTargets[next]!.focus({ preventScroll: true });
    };

    public constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y);
        scene.add.existing(this);
        this.setScrollFactor(0);
        this.tooltip = scene.add.text(0, 48, "", { fontFamily: "system-ui, sans-serif", fontSize: "16px",
            color: "#ffe4ac", backgroundColor: "#181015", padding: { x: 6, y: 4 } }).setVisible(false);
        this.add(this.tooltip);
        this.accessible.setAttribute("aria-label", "Gate cooldowns");
        document.getElementById("game")?.append(this.accessible);
        document.addEventListener("keydown", this.handleKey, true);
        this.once(Phaser.GameObjects.Events.DESTROY, () => {
            document.removeEventListener("keydown", this.handleKey, true);
            this.accessible.remove();
            this.focusTargets = [];
        });
    }

    public render(snapshots: readonly GateCooldownSnapshot[], now: number, hidden: boolean): void {
        this.now = now;
        this.setVisible(!hidden);
        const items = visibleGateCooldowns(snapshots);
        this.focusTargets = [];
        const columns = this.scene.scale.displaySize.width < 1100 ? 2 : 4;
        const iconScale = columns === 2 ? 1.4 : 1;
        const step = 40 * iconScale;
        for (const [id, slot] of this.slots) {
            if (!items.some(item => item.id === id)) {
                slot.container.setVisible(false);
                slot.button.hidden = true;
            }
        }
        items.forEach((item, index) => {
            let slot = this.slots.get(item.id);
            const name = translateText(gateUpgrades.find(upgrade => upgrade.id === item.id)!.name);
            if (!slot) {
                const container = this.scene.add.container(0, 0);
                const key = gateUpgradeTextureKeys[item.id];
                if (this.scene.textures.exists(key)) container.add(this.scene.add.image(0, 0, key).setDisplaySize(34, 34));
                else container.add(this.scene.add.text(0, 0, "◆", { color: "#dfba8b", fontSize: "28px" }).setOrigin(0.5));
                const shade = this.scene.add.graphics();
                const border = this.scene.add.graphics();
                container.add([shade, border]);
                this.add(container);
                const button = document.createElement("button");
                button.type = "button";
                Object.assign(button.style, { position: "fixed", opacity: "0", border: "0", padding: "0",
                    background: "transparent", zIndex: "9", touchAction: "none" });
                const show = () => { this.tooltip.setText(translateText(gateUpgrades.find(upgrade => upgrade.id === item.id)!.name)); this.tooltipUntil = this.now + 2000; };
                button.addEventListener("pointerenter", show);
                button.addEventListener("focus", show);
                button.addEventListener("click", show);
                button.addEventListener("pointerdown", event => { event.stopPropagation(); show(); });
                button.addEventListener("pointerleave", () => { this.tooltipUntil = 0; });
                button.addEventListener("blur", () => { this.tooltipUntil = 0; });
                this.accessible.append(button);
                slot = { container, shade, border, button, activation: 0, flashUntil: 0 };
                this.slots.set(item.id, slot);
            }
            slot.container.setPosition((index % columns) * step, Math.floor(index / columns) * step).setScale(iconScale).setVisible(true);
            if (slot.activation !== item.activation) { slot.activation = item.activation; slot.flashUntil = now + 250; }
            const ratio = Phaser.Math.Clamp(item.remainingMs / item.durationMs, 0, 1);
            slot.shade.clear().fillStyle(0x08080d, 0.7).beginPath().moveTo(0, 0);
            for (let segment = 0; segment <= 64; segment += 1) {
                const angle = -Math.PI / 2 + ratio * Math.PI * 2 * segment / 64;
                const radius = 17 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
                slot.shade.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
            }
            slot.shade.closePath().fillPath();
            const highlighted = now < slot.flashUntil || document.activeElement === slot.button;
            slot.border.clear().lineStyle(highlighted ? 3 : 1, highlighted ? 0xffe6a0 : 0x967953)
                .strokeRect(-18, -18, 36, 36);
            slot.button.hidden = hidden;
            if (!hidden) this.focusTargets.push(slot.button);
            slot.button.setAttribute("aria-keyshortcuts", "Tab");
            slot.button.setAttribute("aria-label", name);
            const matrix = slot.container.getWorldTransformMatrix();
            const bounds = this.scene.game.canvas.getBoundingClientRect();
            const sx = bounds.width / this.scene.scale.width, sy = bounds.height / this.scene.scale.height;
            Object.assign(slot.button.style, { left: `${bounds.left + (matrix.tx - 18 * matrix.scaleX) * sx}px`,
                top: `${bounds.top + (matrix.ty - 18 * matrix.scaleY) * sy}px`,
                width: `${36 * matrix.scaleX * sx}px`, height: `${36 * matrix.scaleY * sy}px` });
        });
        this.tooltip.setFontSize(columns === 2 ? 24 : 18).setPosition(-18, Math.ceil(items.length / columns) * step - 18)
            .setVisible(!hidden && items.length > 0 && now < this.tooltipUntil);
        this.bringToTop(this.tooltip);
    }
}
