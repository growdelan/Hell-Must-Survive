import { addLocalizedText } from "../i18n/LocalizedText";
import { createGateShieldDome, type GateShieldDome } from "./GateShieldDome";
import { getTerrainAnimationFrame, terrainAnimationTextures } from "./TerrainEventAnimation";
import type Phaser from "phaser";
import { terrainEventBalance, terrainEventCatalog, type TerrainEventState, type TerrainPoint } from "../events/TerrainEvents";

export const terrainArtAssets = [
    { key: terrainAnimationTextures.sinner, path: "assets/events/prisoner-animation-v3.png", frameConfig: { frameWidth: 627, frameHeight: 627 } },
    { key: terrainAnimationTextures.reliquary, path: "assets/events/reliquary-animation-v3.png", frameConfig: { frameWidth: 627, frameHeight: 627 } },
    { key: terrainAnimationTextures.altar, path: "assets/events/altar-animation-v3.png", frameConfig: { frameWidth: 627, frameHeight: 627 } },
    { key: "terrain-seal-v2", path: "assets/events/seal-v2.png" },
] as const;
interface Particle { from: TerrainPoint; to: TerrainPoint; born: number; duration: number; color: number }
export interface TerrainBuffPresentation { shield: number; shieldMs: number; magnetMs: number; frenzyMs: number; frenzy: number; player: TerrainPoint }

/** Visuals follow active time only; no animation callback changes combat or rewards. */
export class TerrainEventPresentation {
    private notice = "";
    private noticeUntil = 0;
    private particles: Particle[] = [];
    private broken = new Set<number>();
    private instance?: number;
    private previous?: TerrainEventState;
    private fade?: { state: TerrainEventState; at: number };
    private readonly images: Phaser.GameObjects.Image[];
    private readonly shieldDome: GateShieldDome;
    private readonly ground: Phaser.GameObjects.Graphics;
    private readonly graphics: Phaser.GameObjects.Graphics;
    private readonly text: Phaser.GameObjects.Text;
    private readonly buffs: Phaser.GameObjects.Text;
    private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    public constructor(private readonly scene: Phaser.Scene) {
        this.images = Array.from({ length: 5 }, () => scene.add.image(0, 0, "art-world-soul").setDepth(3).setVisible(false));
        this.shieldDome = createGateShieldDome(scene);
        this.ground = scene.add.graphics().setDepth(0.85);
        this.graphics = scene.add.graphics().setDepth(4);
        const style = { fontFamily: "Georgia, serif", fontSize: "20px", color: "#ffe4ac", stroke: "#180e0a", strokeThickness: 5, align: "center" };
        this.text = addLocalizedText(scene, 640, 158, "", style).setOrigin(0.5, 1).setDepth(50).setScrollFactor(0);
        this.buffs = addLocalizedText(scene, 640, 190, "", { ...style, fontSize: "17px", color: "#eab77d" }).setOrigin(0.5, 1).setDepth(50).setScrollFactor(0);
    }
    public feed(from: TerrainPoint, to: TerrainPoint, now: number): void {
        if (this.particles.length < 24) this.particles.push({ from: { ...from }, to: { ...to }, born: now, duration: 650, color: 0xc52a21 });
    }
    public complete(message: string, now: number): void {
        this.notice = message; this.noticeUntil = now + 4500;
        if (this.previous) this.fade = { state: this.previous, at: now };
    }
    private sprite(index: number, texture: string, x: number, y: number, width: number, height: number): Phaser.GameObjects.Image {
        return this.images[index]!.setTexture(texture).setPosition(x, y).setDisplaySize(width, height).setRotation(0).setAlpha(1).clearTint().setVisible(true);
    }
    public update(state: TerrainEventState | undefined, now: number, gate: TerrainPoint, reward?: TerrainBuffPresentation): void {
        this.shieldDome.setVisible(false);
        this.ground.clear(); this.graphics.clear(); this.images.forEach(image => image.setVisible(false));
        const camera = this.scene.cameras.main;
        this.text.setPosition(camera.width / 2, 158).setWordWrapWidth(660);
        this.buffs.setPosition(camera.width / 2, 192);
        const active: string[] = [];
        if (reward) {
            if (reward.shield > 0 && reward.shieldMs > 0) {
                active.push(`OSŁONA WRÓT ${Math.ceil(reward.shield)} • ${Math.ceil(reward.shieldMs / 1000)}s`);
                const fade = Math.min(1, reward.shieldMs / 1000);
                const breath = this.reduced.matches ? 1 : 0.94 + Math.sin(now / 1100) * 0.06;
                this.shieldDome.setPosition(gate.x, gate.y + 110).setAlpha(fade * breath).setVisible(true);
            }
            if (reward.magnetMs > 0) active.push(`ŻNIWA DUSZ • ${Math.ceil(reward.magnetMs / 1000)}s`);
            if (reward.frenzyMs > 0) {
                active.push(`SZAŁ +${Math.round((reward.frenzy - 1) * 100)}% • ${Math.ceil(reward.frenzyMs / 1000)}s`);
                const t = this.reduced.matches ? 0 : now / 450;
                for (let i = 0; i < 3; i++) this.graphics.fillStyle(0xd63c19, 0.7).fillCircle(reward.player.x + Math.cos(t + i * 2.1) * 48, reward.player.y + Math.sin(t + i * 2.1) * 25, 3);
            }
        }
        this.buffs.setText(active.join("   ·   ")).setVisible(active.length > 0);
        this.text.setVisible(!!state || now < this.noticeUntil);
        if (!state) {
            this.text.setText(this.notice);
            if (this.fade && now - this.fade.at < 900) {
                const t = (now - this.fade.at) / 900;
                const old = this.fade.state;
                this.sprite(0, terrainAnimationTextures[old.kind], old.position.x, old.position.y - 25, old.kind === "sinner" ? 240 : 210, old.kind === "sinner" ? 240 : 210)
                    .setFrame(getTerrainAnimationFrame(old.kind, this.fade.at, old.activeAt, true, this.reduced.matches)).setAlpha(1 - t).setTint(old.kind === "altar" ? 0xff7433 : 0x7a6550);
                this.ground.lineStyle(5, old.kind === "sinner" ? 0x8accda : 0xdb5f26, 1 - t)
                    .strokeEllipse(old.position.x, old.position.y, this.reduced.matches ? 260 : 100 + 350 * t, this.reduced.matches ? 100 : 40 + 180 * t);
            }
            this.drawParticles(now); return;
        }
        if (this.instance !== state.id) { this.instance = state.id; this.broken.clear(); this.fade = undefined; }
        this.previous = { ...state, position: { ...state.position }, objects: state.objects.map(object => ({ ...object })) };
        const { x, y } = state.position;
        const seconds = Math.ceil(Math.max(0, (state.stage === "announcement" ? state.activeAt : state.stage === "delivery" ? state.rewardAt! : state.deadline) - now) / 1000);
        const onScreen = camera.worldView.contains(x, y);
        const dx = x - camera.midPoint.x, dy = y - camera.midPoint.y;
        const direction = onScreen ? "" : (Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "→ " : "← " : dy > 0 ? "↓ " : "↑ ");
        const progress = state.kind === "altar" ? `PRÓG ${state.tier}/3 • ${state.progress}/15` : state.kind === "sinner" ? `ŁAŃCUCHY ${state.objects.filter(object => object.hp > 0).length}/3` : "PRZECHWYĆ TRANSPORT";
        const instruction = state.stage === "delivery" ? "Dusza wraca do Wrót — naprawa i osłona" : state.kind === "altar" && state.tier > 0
            ? `Wyjdź na 2 s: odbierz +${[0, 15, 25, 40][state.tier]}% ataków • zostań po wyższy próg${state.exitSince ? " • ODBIERANIE…" : ""}` : terrainEventCatalog[state.kind].instruction;
        this.text.setText(`${direction}${terrainEventCatalog[state.kind].name.toUpperCase()}   ${seconds}s   ${progress}\n${state.stage === "announcement" ? "Za chwilę • " : ""}${instruction}`);
        this.ground.fillStyle(0x100a08, 0.65).fillEllipse(x, y + 35, state.kind === "sinner" ? 105 : 180, 65);
        const frame = getTerrainAnimationFrame(state.kind, now, state.activeAt,
            state.stage !== "announcement", this.reduced.matches);
        if (state.kind === "sinner") {
            const released = state.stage === "delivery";
            this.sprite(0, terrainAnimationTextures.sinner, x, y - 40, 240, 240).setFrame(frame).setAlpha(released ? Math.max(0, (state.rewardAt! - now) / 2000) : 1);
            for (const [index, object] of state.objects.entries()) {
                if (object.hp <= 0) {
                    if (!this.broken.has(object.id)) {
                        this.broken.add(object.id);
                        for (let i = 0; i < 5; i++) this.particles.push({ from: object, to: { x: object.x + Math.cos(i * 1.3) * 60, y: object.y + Math.sin(i * 1.3) * 40 }, born: now, duration: 550, color: 0xe0ae67 });
                    }
                    this.sprite(index + 1, "terrain-seal-v2", object.x, object.y + 10, 70, 42).setTint(0x594439).setRotation(0.35); continue;
                }
                const count = 12;
                for (let j = 0; j < count; j++) {
                    const t = j / count, px = x + (object.x - x) * t, py = y - 15 + (object.y - y + 15) * t + Math.sin(t * Math.PI) * 12;
                    this.graphics.lineStyle(3, j % 2 ? 0x887765 : 0x39312c).strokeEllipse(px, py, 11, 7);
                }
                this.ground.fillStyle(0x3f3630).fillEllipse(object.x, object.y + 7, 62, 35);
                this.sprite(index + 1, "terrain-seal-v2", object.x, object.y - 8, 85, 85);
                this.health(object.x, object.y - 40, object.hp / object.maxHp, 50);
            }
            if (released) {
                const t = 1 - (state.rewardAt! - now) / 2000;
                this.sprite(4, "art-world-soul", x + (gate.x - x) * t, y + (gate.y - y) * t - Math.sin(t * Math.PI) * 75, 60, 60);
            }
        } else if (state.kind === "reliquary") {
            const ratio = state.objects[0]!.hp / state.objects[0]!.maxHp;
            this.sprite(0, terrainAnimationTextures.reliquary, x, y - 32, 210, 225).setFrame(frame)
                .setTint(ratio < 0.34 ? 0xa58b7b : ratio < 0.67 ? 0xd1bba0 : 0xffffff);
            this.health(x, y - 150, ratio, 130);
            for (let j = 0; j < 6; j++) {
                const py = y + (state.destination.y > y ? 1 : -1) * (130 + j * 32);
                this.ground.lineStyle(2, 0xbba775, 0.4).lineBetween(x - 6, py, x, py + 7).lineBetween(x, py + 7, x + 6, py);
            }
            if (ratio < 0.67) {
                this.graphics.lineStyle(3, 0x251411).lineBetween(x - 35, y - 90, x - 8, y - 48).lineBetween(x - 8, y - 48, x - 20, y - 5);
                if (ratio < 0.34) this.graphics.lineBetween(x + 35, y - 90, x + 5, y - 30).lineBetween(x + 5, y - 30, x + 22, y + 25);
                for (let i = 0; i < 4; i++) this.graphics.fillStyle(0xe28b36, 0.7).fillCircle(x + Math.sin(i * 2 + now / 200) * 34, y - 40 - (now / 30 + i * 13) % 65, 2);
            }
        } else {
            this.sprite(0, terrainAnimationTextures.altar, x, y - 20, 230, 215).setFrame(frame);
            const r = terrainEventBalance.ritualRadius;
            this.ground.lineStyle(2, 0x783528, 0.65).strokeCircle(x, y, r);
            for (let i = 0; i < 18; i++) {
                const a = i * Math.PI / 9;
                this.ground.lineStyle(3, i < state.progress ? 0xe76a34 : 0x4c2c27, 0.85).lineBetween(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9), x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
            }
            for (let i = 0; i < 3; i++) this.graphics.fillStyle(i < state.tier ? 0xffa14b : 0x45201b, 0.95).fillTriangle(x - 24 + i * 24, y - 128, x - 31 + i * 24, y - 114, x - 17 + i * 24, y - 114);
        }
        if (state.stage === "announcement") this.images.filter(image => image.visible).forEach(image => image.setAlpha(0.6));
        this.drawParticles(now);
    }
    private health(x: number, y: number, ratio: number, width: number): void {
        this.graphics.fillStyle(0x180b09).fillRoundedRect(x - width / 2 - 2, y - 2, width + 4, 9, 2)
            .fillStyle(0xb96c43).fillRect(x - width / 2, y, width * ratio, 5);
    }
    private drawParticles(now: number): void {
        this.particles = this.particles.filter(particle => now - particle.born < particle.duration).slice(-24);
        for (const particle of this.particles) {
            const t = this.reduced.matches ? 1 : (now - particle.born) / particle.duration;
            const x = particle.from.x + (particle.to.x - particle.from.x) * t, y = particle.from.y + (particle.to.y - particle.from.y) * t;
            this.graphics.lineStyle(3, particle.color, 1 - t * 0.7).lineBetween(x, y, x + (particle.to.x - particle.from.x) * 0.1, y + (particle.to.y - particle.from.y) * 0.1)
                .fillStyle(particle.color, 0.85).fillCircle(x, y, 4);
        }
    }
    public destroy(): void { this.images.forEach(image => image.destroy()); this.shieldDome.destroy(); this.ground.destroy(); this.graphics.destroy(); this.text.destroy(); this.buffs.destroy(); }
}
