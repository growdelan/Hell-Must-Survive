import { addLocalizedText } from "../i18n/LocalizedText";
import type { HungerOfRuinRuntime } from "../progression/HungerOfRuin";
import type { LivingArtilleryRuntime } from "../progression/LivingArtillery";
import type Phaser from "phaser";
import type { WorldPoint } from "../combat/Combat";
import type { GateBounds } from "../combat/LateEnemyBehaviors";
import { synergyNames, type BastionFeastRuntime, type DoomSporesRuntime, type ScorchedChainsRuntime, type SynergyState, type SynergyTarget } from "../progression/Synergies";
import { selectSynergyGuide } from "./SynergyUi";

export const synergySheets = [
    ["next-atlas", 313, 313],
    ["icons", 96, 96], ["chains-ember", 64, 32], ["chains-ignite", 96, 96], ["chains-trail", 96, 96],
    ["feast-charge", 96, 96], ["feast-nodes", 32, 32], ["feast-pulse", 384, 384], ["feast-ward", 256, 256],
    ["spores-cocoon", 64, 64], ["spores-dissolve", 64, 64], ["spores-larva", 64, 64], ["spores-burst", 128, 128],
] as const;
export const synergyArtAssets = synergySheets.map(([name, frameWidth, frameHeight]) => ({
    key: `synergy-${name}`, path: `assets/synergies/${name}.png`, frameConfig: { frameWidth, frameHeight },
}));
function setSynergyIcon(image: Phaser.GameObjects.Image, id: keyof typeof synergyNames): void {
    image.setTexture((id === "abyssal-maw" || id === "living-artillery" || id === "hunger-of-ruin")
        ? "synergy-next-atlas" : "synergy-icons", id === "abyssal-maw" ? 0 : id === "living-artillery" ? 4
            : id === "hunger-of-ruin" ? 13 : ["scorched-chains", "bastion-feast", "doom-spores"].indexOf(id));
}
interface Transient {
    image: Phaser.GameObjects.Image;
    start: number;
    duration: number;
    frames: number;
    from: WorldPoint;
    frameOffset?: number;
    to?: WorldPoint;
}
export class SynergyPresentation {
    private readonly marks: Phaser.GameObjects.Image[];
    private readonly hungerStreams: Transient[];
    private readonly defenders: Phaser.GameObjects.Image[];
    private readonly defenderBursts: Transient[];
    private readonly mawStreams: Transient[];
    private readonly burns: Phaser.GameObjects.Image[];
    private readonly trails: Phaser.GameObjects.Image[];
    private readonly spores: Phaser.GameObjects.Image[];
    private readonly nodes: Phaser.GameObjects.Image[];
    private readonly bursts: Transient[];
    private readonly streams: Transient[];
    private readonly pulse: Phaser.GameObjects.Image;
    private readonly preparationOutline: Phaser.GameObjects.Graphics;
    private readonly ward: Transient;
    private readonly notification: Phaser.GameObjects.Text;
    private readonly icon: Phaser.GameObjects.Image;
    private readonly guide: Phaser.GameObjects.Text;
    private readonly guideIcon: Phaser.GameObjects.Image;
    private notificationUntil = 0;
    private pulseAt = Number.NEGATIVE_INFINITY;
    private readonly ignitionTimes = new Map<number, number>();
    private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    public constructor(private readonly scene: Phaser.Scene, private readonly gate: GateBounds) {
        const pool = (name: string, count: number, depth: number): Phaser.GameObjects.Image[] => Array.from({ length: count }, () =>
            scene.add.image(0, 0, `synergy-${name}`).setDepth(depth).setVisible(false));
        this.burns = pool("chains-ignite", 16, 2.9);
        this.trails = pool("chains-trail", 12, 0.56);
        this.spores = pool("spores-cocoon", 8, 2.7);
        this.nodes = pool("feast-nodes", 4, 1.1);
        const transients = (name: string, count: number, depth: number): Transient[] => pool(name, count, depth).map((image) => ({ image, start: -Infinity, duration: 0, frames: 1, from: { x: 0, y: 0 } }));
        this.marks = pool("next-atlas", 16, 2.95);
        this.hungerStreams = transients("next-atlas", 6, 2.95);
        this.defenders = pool("next-atlas", 6, 2.7);
        this.defenderBursts = transients("next-atlas", 6, 2.8);
        this.mawStreams = transients("next-atlas", 8, 1.15);
        this.bursts = transients("spores-burst", 8, 2.8);
        this.streams = transients("feast-charge", 4, 1.15);
        this.ward = transients("feast-ward", 1, 1.12)[0]!;
        this.pulse = pool("feast-pulse", 1, 0.57)[0]!;
        this.preparationOutline = scene.add.graphics().setDepth(0.57).setVisible(false);
        this.preparationOutline.lineStyle(1.5, 0xdf756b, 0.3).strokeCircle(gate.x, gate.y, 180);
        this.notification = addLocalizedText(scene, 0, 0, "", { fontFamily: "Georgia, serif", fontSize: "18px", color: "#ffe3b0", stroke: "#160707", strokeThickness: 5 })
            .setOrigin(0.5).setScrollFactor(0).setDepth(40).setVisible(false);
        this.icon = scene.add.image(0, 0, "synergy-icons").setDisplaySize(28, 28).setScrollFactor(0).setDepth(40).setVisible(false);
        this.guide = addLocalizedText(scene, 0, 0, "", { fontFamily: "Georgia, serif", fontSize: "14px",
            color: "#ffe3b0", align: "center", backgroundColor: "#160707cc", stroke: "#160707", strokeThickness: 3,
            wordWrap: { width: 238 } }).setOrigin(0.5).setDepth(39).setPadding(9, 6).setVisible(false);
        this.guideIcon = scene.add.image(0, 0, "synergy-icons").setDisplaySize(24, 24).setDepth(40).setVisible(false);
    }
    public hungerTransfer(from: WorldPoint, targets: readonly WorldPoint[], now: number): void {
        for (const target of targets) this.play(this.hungerStreams, "next-atlas", this.reducedMotion ? target : from, now, 300, 4, 32, this.reducedMotion ? undefined : target, 12);
    }
    public artilleryEvents(result: { hatched: WorldPoint[]; dissolved: WorldPoint[] }, now: number): void {
        for (const point of result.dissolved) this.play(this.defenderBursts, "next-atlas", point, now, 200, 1, 38, undefined, 7);
        for (const point of result.hatched) this.play(this.defenderBursts, "next-atlas", point, now, 200, 2, 44, undefined, 6);
    }
    public abyssalPull(from: WorldPoint, to: WorldPoint, now: number): void {
        this.play(this.mawStreams, "next-atlas", this.reducedMotion ? to : from, now, 300, 4, 52, this.reducedMotion ? undefined : { x: to.x, y: to.y });
    }
    public ignite(id: number, now: number): void { this.ignitionTimes.set(id, now); }
    public charge(point: WorldPoint, now: number): void {
        if (this.reducedMotion) return;
        this.play(this.streams, "feast-charge", point, now, 300, 8, 52, this.gate);
    }
    public feastPulse(now: number, wardAdded: number): void {
        this.pulseAt = now;
        if (wardAdded > 0) this.play([this.ward], "feast-ward", this.gate, now, 400, 8, 230);
    }
    public sporeEvents(result: { dissolved: WorldPoint[]; bursts: WorldPoint[] }, now: number): void {
        for (const point of result.dissolved) this.play(this.bursts, "spores-dissolve", point, now, this.reducedMotion ? 100 : 250, 6, 40);
        for (const point of result.bursts) this.play(this.bursts, "spores-burst", point, now, 320, 8, 100);
    }
    public update(now: number, state: SynergyState, chains: ScorchedChainsRuntime, feast: BastionFeastRuntime, doom: DoomSporesRuntime, targets: readonly SynergyTarget[], allowNotification = true, artillery?: LivingArtilleryRuntime, hunger?: HungerOfRuinRuntime, leviathan?: WorldPoint,
        organAnchors?: { readonly maw?: WorldPoint; readonly artillery?: WorldPoint }): void {
        const marked = targets.filter(target => target.hp > 0 && hunger?.has(target.id, now));
        this.marks.forEach((image, i) => {
            const target = marked[i]; image.setVisible(target !== undefined);
            if (target !== undefined) image.setFrame(13).setPosition(target.x, target.y - 20).setDisplaySize(28, 28)
                .setAlpha(Math.min(0.85, ((hunger!.marks.get(target.id) ?? now) - now) / 300));
        });
        this.defenders.forEach((image, i) => {
            const unit = artillery?.units[i];
            image.setVisible(unit !== undefined);
            if (unit === undefined) return;
            const frame = unit.state === "egg" ? 4 + Math.min(3, Math.floor((now - unit.bornAt) / 200))
                : now - unit.lastAttackAt < 180 ? 11 : this.reducedMotion ? 8 : 8 + Math.floor(now / 120) % 3;
            image.setFrame(frame).setPosition(unit.x, unit.y).setDisplaySize(44, 44).setRotation(unit.state === "egg" ? 0 : unit.angle)
                .setDepth(unit.y < this.gate.y + this.gate.height / 2 && Math.abs(unit.x - this.gate.x) < this.gate.width / 2 + 18 ? 0.73 : 2.7);
        });
        this.burns.forEach((image) => image.setVisible(false));
        let index = 0;
        for (const [id] of chains.burns) {
            const target = targets.find((candidate) => candidate.id === id && candidate.hp > 0);
            if (target === undefined) continue;
            const age = now - (this.ignitionTimes.get(id) ?? now);
            this.burns[index++]!.setPosition(target.x, target.y).setFrame(this.reducedMotion ? 5 : age < 320 ? Math.min(7, Math.floor(age / 40)) : 5)
                .setDisplaySize(age < 320 ? 48 : 30, age < 320 ? 48 : 30).setAlpha(age < 320 ? 0.85 : 0.65).setVisible(true);
        }
        for (const id of this.ignitionTimes.keys()) if (!chains.burns.has(id)) this.ignitionTimes.delete(id);
        this.trails.forEach((image, i) => {
            const trail = chains.trails[i];
            image.setVisible(trail !== undefined);
            if (trail === undefined) return;
            const age = now - trail.bornAt;
            const frame = this.reducedMotion ? 4 : age < 200 ? Math.floor(age / 100) : age < 1400 ? 2 + Math.floor(age / 150) % 8 : 10 + Math.min(1, Math.floor((age - 1400) / 100));
            image.setPosition(trail.x, trail.y).setFrame(frame).setDisplaySize(54, 54).setAlpha(age > 1400 ? Math.max(0.1, (1600 - age) / 200) : 0.85);
        });
        this.spores.forEach((image, i) => {
            const spore = doom.spores[i];
            image.setVisible(spore !== undefined);
            if (spore === undefined) return;
            const frame = spore.state === "cocoon" ? this.reducedMotion ? (now - spore.bornAt < 750 ? 4 : 10) : Math.min(11, Math.floor((now - spore.bornAt) / 75)) : Math.floor(now / 80) % 8;
            image.setTexture(`synergy-spores-${spore.state}`, frame).setPosition(spore.x, spore.y).setDisplaySize(40, 40)
                .setRotation(spore.state === "larva" ? spore.angle : 0).setDepth(spore.y < this.gate.y + this.gate.height / 2 && Math.abs(spore.x - this.gate.x) < this.gate.width / 2 + 18 ? 0.73 : 2.7);
        });
        this.nodes.forEach((image, i) => image.setVisible(state.has("bastion-feast")).setPosition(this.gate.x + (i < 2 ? -1 : 1) * this.gate.width * 0.43, this.gate.y + (i % 2 === 0 ? -20 : 20))
            .setDisplaySize(16, 16).setFrame(feast.preparingAt !== undefined ? 3 : now < feast.cooldownUntil ? 4 : i < feast.charges ? 2 : 0));
        const preparing = feast.preparingAt !== undefined;
        const pulseAge = now - this.pulseAt;
        this.pulse.setVisible(preparing || pulseAge < 300).setPosition(this.gate.x, this.gate.y).setDisplaySize(400, 400);
        this.preparationOutline.setVisible(preparing);
        if (preparing) this.pulse.setFrame(this.reducedMotion ? 7 : Math.max(0, 7 - Math.floor((now - feast.preparingAt!) / 450 * 8))).setAlpha(0.25);
        else if (pulseAge < 300) this.pulse.setFrame(8 + Math.min(3, Math.floor(pulseAge / 75))).setAlpha(0.35 * (1 - pulseAge / 300));
        for (const transient of [...this.bursts, ...this.streams, ...this.mawStreams, ...this.defenderBursts, ...this.hungerStreams, this.ward]) this.advanceTransient(transient, now);
        if (now >= this.notificationUntil) {
            const id = allowNotification ? state.notifications.shift() : undefined;
            this.notification.setVisible(id !== undefined);
            this.icon.setVisible(id !== undefined);
            if (id !== undefined) {
                this.notificationUntil = now + 2200;
                this.notification.setText(synergyNames[id]);
                setSynergyIcon(this.icon, id);
                this.icon.setDisplaySize(28, 28);
                this.scene.game.events.emit("audio-cue", "synergy-activation");
            }
        }
        const camera = this.scene.cameras.main;
        this.notification.setPosition(camera.width / 2, camera.height * 0.23);
        this.icon.setPosition(camera.width / 2 - this.notification.width / 2 - 22, camera.height * 0.23);
        const activeCounters = [...state.counters]
            .filter(([id]) => state.has(id)).map(([id, counter]) => ({ id, ...counter }));
        const guide = allowNotification && now >= this.notificationUntil ? selectSynergyGuide(activeCounters, now) : undefined;
        this.guide.setVisible(guide !== undefined);
        this.guideIcon.setVisible(guide !== undefined);
        if (guide !== undefined) {
            const organ = guide.id === "abyssal-maw" ? organAnchors?.maw : guide.id === "living-artillery" ? organAnchors?.artillery : undefined;
            const anchor = organ ?? (guide.anchor === "leviathan" && leviathan !== undefined ? leviathan : this.gate);
            const y = anchor.y - (anchor === this.gate ? this.gate.height / 2 + 46 : 84);
            this.guide.setText(`${guide.name}\n${guide.text}`).setPosition(anchor.x + 14, y)
                .setAlpha(this.reducedMotion ? 0.9 : 0.82 + Math.sin(now / 420) * 0.08);
            setSynergyIcon(this.guideIcon, guide.id);
            this.guideIcon.setPosition(anchor.x - this.guide.width / 2 - 5, y).setAlpha(this.guide.alpha);
        }
    }
    public get isNotificationVisible(): boolean { return this.notification.visible; }
    public hideGuide(): void {
        this.guide.setVisible(false);
        this.guideIcon.setVisible(false);
    }
    public destroy(): void {
        for (const image of [...this.marks, ...this.hungerStreams.map(entry => entry.image), ...this.defenders, ...this.defenderBursts.map(entry => entry.image), ...this.burns, ...this.trails, ...this.spores, ...this.nodes, ...this.mawStreams.map((entry) => entry.image), ...this.bursts.map((entry) => entry.image), ...this.streams.map((entry) => entry.image), this.pulse, this.ward.image, this.icon, this.guideIcon]) image.destroy();
        this.notification.destroy();
        this.guide.destroy();
        this.preparationOutline.destroy();
    }
    private play(pool: Transient[], name: string, point: WorldPoint, now: number, duration: number, frames: number, size: number, to?: WorldPoint, frameOffset = 0): void {
        const slot = pool.find((entry) => now >= entry.start + entry.duration);
        if (slot === undefined) return;
        Object.assign(slot, { start: now, duration, frames, frameOffset, from: { ...point }, to });
        slot.image.setTexture(`synergy-${name}`, frameOffset).setPosition(point.x, point.y).setDisplaySize(size, size).setAlpha(0.8).setVisible(true);
    }
    private advanceTransient(slot: Transient, now: number): void {
        const progress = (now - slot.start) / slot.duration;
        slot.image.setVisible(progress >= 0 && progress < 1);
        if (!slot.image.visible) return;
        slot.image.setFrame((slot.frameOffset ?? 0) + Math.min(slot.frames - 1, Math.floor(progress * slot.frames))).setAlpha(0.8 * (1 - progress * 0.5));
        if (slot.to !== undefined) slot.image.setPosition(slot.from.x + (slot.to.x - slot.from.x) * progress, slot.from.y + (slot.to.y - slot.from.y) * progress);
    }
}
