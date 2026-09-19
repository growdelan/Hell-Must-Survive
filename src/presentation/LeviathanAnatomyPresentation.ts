import Phaser from "phaser";
import { anatomyEyeRegistration, anatomyAnimationFrame, anatomyCoreTextureKeys, anatomyPartTextureKeys, resolveLeviathanAnatomy,
    type LeviathanAnatomyPresentationSnapshot, type LeviathanAnatomyState } from "./LeviathanAnatomy";
import { leviathanAnimationTextureKey } from "./GameArt";
import { getLeviathanBehindGateDepth } from "./PresentationDepth";

export class LeviathanAnatomyPresentation {
    private readonly core: Phaser.GameObjects.Image;
    private readonly oldCore: Phaser.GameObjects.Image;
    private readonly organs: Phaser.GameObjects.Image[];
    private readonly motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    private readonly sync: () => void;
    private snapshot?: LeviathanAnatomyPresentationSnapshot;
    private behindGate = false;
    private state?: LeviathanAnatomyState;
    private previousState?: LeviathanAnatomyState;
    private signature = "";
    private changedAtMs = -Infinity;
    private transitionMs = 0;
    private spinesExtension = 0;
    private readonly reactions = new Map<string, number>();
    private destroyed = false;
    private readonly bounds = new Phaser.Geom.Rectangle();
    private readonly partBounds = new Phaser.Geom.Rectangle();

    public get scale(): number { return this.state?.scale ?? 1; }

    public getDisplayObjects(): readonly Phaser.GameObjects.Image[] {
        return [this.core, this.oldCore, ...this.organs];
    }

    public getBounds(): Phaser.Geom.Rectangle {
        this.core.getBounds(this.bounds);
        for (const image of this.organs) if (image.visible) {
            image.getBounds(this.partBounds);
            Phaser.Geom.Rectangle.Union(this.bounds, this.partBounds, this.bounds);
        }
        return this.bounds;
    }

    public react(action: "devour" | "rupture" | "heal" | "second-mouth" | "birth", activeTimeMs: number): void {
        this.reactions.set(action, activeTimeMs);
    }

    public constructor(private readonly scene: Phaser.Scene, private readonly actor: Phaser.GameObjects.Sprite) {
        this.core = scene.add.image(actor.x, actor.y, leviathanAnimationTextureKey, 0).setDisplaySize(112, 149).setDepth(3);
        this.oldCore = scene.add.image(actor.x, actor.y, leviathanAnimationTextureKey, 0).setVisible(false);
        this.organs = Array.from({ length: 23 }, () => scene.add.image(0, 0, anatomyPartTextureKeys.gluttony, 0).setVisible(false));
        this.actor.setVisible(false);
        // POST_UPDATE śledzi także animację śmierci, gdy RunScene kończy już swój update.
        this.sync = () => this.render();
        scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.sync);
        scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    }

    public update(snapshot: LeviathanAnatomyPresentationSnapshot, spinesExtension = 0): void {
        if (this.snapshot && snapshot.leviathanHp > this.snapshot.leviathanHp) this.react("heal", snapshot.activeTimeMs);
        const signature = JSON.stringify([snapshot.upgradeRanks, snapshot.firstAwakenedPath, snapshot.ascendantPath,
            snapshot.activeAwakensVariant, snapshot.gluttonyAwakened, snapshot.abyssAwakened, snapshot.hellspawnAwakened]);
        if (signature !== this.signature) {
            const next = resolveLeviathanAnatomy(snapshot);
            this.previousState = this.state;
            this.transitionMs = this.state ? next.core !== this.state.core || next.ascendant !== this.state.ascendant
                ? next.ascendant ? 800 : 550 : 240 : 0;
            this.changedAtMs = snapshot.activeTimeMs;
            this.state = next;
            this.signature = signature;
        }
        this.spinesExtension = spinesExtension;
        this.snapshot = snapshot;
        this.render();
    }

    public setBehindGate(behindGate: boolean): void {
        this.behindGate = behindGate;
        this.render();
    }

    public destroy(): void {
        if (this.destroyed) return;
        this.destroyed = true;
        this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.sync);
        this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
        this.core.destroy();
        this.oldCore.destroy();
        this.organs.forEach(organ => organ.destroy());
    }

    private render(): void {
        if (!this.snapshot || !this.state) return;
        const state = this.state;
        const frame = anatomyAnimationFrame(this.actor.frame.name);
        const reduced = this.motionPreference.matches;
        const elapsed = this.snapshot.activeTimeMs - this.changedAtMs;
        const duration = reduced ? Math.min(100, this.transitionMs) : this.transitionMs;
        const progress = duration > 0 ? Phaser.Math.Clamp(elapsed / duration, 0, 1) : 1;
        const expansion = frame === 7 || reduced ? 1 : 1 + Math.sin(progress * Math.PI) * (state.ascendant ? 0.09 : 0.05);
        const depth = (value: number) => this.behindGate ? getLeviathanBehindGateDepth(value) : value;
        const previous = this.previousState;
        const registeredFrame = frame + (state.ascendant ? 8 : 0);
        const [eyeX, eyeY] = anatomyEyeRegistration[state.core][registeredFrame]!;
        this.oldCore.setVisible(progress < 1 && frame !== 7 && previous !== undefined
            && (previous.core !== state.core || previous.ascendant !== state.ascendant));
        if (this.oldCore.visible && previous) {
            const [oldX, oldY] = anatomyEyeRegistration[previous.core][frame + (previous.ascendant ? 8 : 0)]!;
            this.oldCore.setOrigin(oldX / 256, oldY / 320 + 26 / 149);
            this.oldCore.setTexture(previous.core === "base" ? leviathanAnimationTextureKey : anatomyCoreTextureKeys[previous.core],
                frame + (previous.ascendant ? 8 : 0)).setPosition(this.actor.x, this.actor.y)
                .setDisplaySize(112 * previous.scale * (1 - progress * 0.08), 149 * previous.scale)
                .setRotation(this.actor.rotation).setFlip(this.actor.flipX, this.actor.flipY)
                .setAlpha((1 - progress) * this.actor.alpha).setDepth(depth(3.01));
        }
        this.core.setTexture(state.core === "base" ? leviathanAnimationTextureKey : anatomyCoreTextureKeys[state.core],
            frame + (state.ascendant ? 8 : 0));
        this.core.setOrigin(frame === 7 ? 0.5 : eyeX / 256, frame === 7 ? 0.5 : eyeY / 320 + 26 / 149);
        this.core.setPosition(this.actor.x, this.actor.y).setDisplaySize(112 * state.scale * expansion, 149 * state.scale / expansion)
            .setRotation(this.actor.rotation).setFlip(this.actor.flipX, this.actor.flipY).setAlpha(this.actor.alpha)
            .setDepth(depth(3));
        this.core.setTint(this.actor.tintTopLeft);
        const breath = frame === 1 ? 1.025 : 1;
        const posture = frame === 2 ? -0.045 : frame === 3 ? 0.045 : frame === 6 ? -0.07 : 0;
        const cos = Math.cos(this.actor.rotation), sin = Math.sin(this.actor.rotation);
        this.organs.forEach((image, index) => {
            const part = state.parts[index];
            image.setVisible(part !== undefined);
            if (!part) return;
            const death = frame === 7;
            const action = part.id === "devouring-maw" ? "devour" : part.id === "second-mouth" ? "second-mouth"
                : part.id === "ruptured-belly" ? "rupture" : part.id === "broodmother" ? "birth" : "heal";
            const sinceAction = this.snapshot!.activeTimeMs - (this.reactions.get(action) ?? -Infinity);
            const reaction = !reduced && !death && sinceAction >= 0 && sinceAction < 240 ? Math.sin(sinceAction / 240 * Math.PI) : 0;
            const jaw = part.role === "jaw" ? 1 + reaction * 0.35 : 1;
            const arm = part.role === "arm";
            const sway = reduced || death ? 0 : Math.sin(this.snapshot!.activeTimeMs / 360 + index * 0.3) * 0.055;
            const growth = !reduced && !death ? 0.94 + progress * 0.06 : 1;
            const flipX = this.actor.flipX ? -1 : 1, flipY = this.actor.flipY ? -1 : 1;
            const opening = !reduced && !death ? Math.sin(progress * Math.PI) : 0;
            const spread = state.core === "abyss" && arm ? part.side * opening * 7 : 0;
            const emergence = state.core === "hellspawn" && part.role === "spines" ? -opening * 10
                : state.core === "gluttony" && part.role === "jaw" ? opening * 5 : 0;
            const localY = part.y + 26;
            const x = (part.x * Math.cos(posture) - localY * Math.sin(posture) + spread) * state.scale * flipX;
            const y = (death ? 51 + part.y * 0.12 : part.x * Math.sin(posture)
                + localY * Math.cos(posture) - 26 + emergence) * state.scale * flipY;
            image.setTexture(anatomyPartTextureKeys[part.path], part.frame)
                .setOrigin(0.5, arm ? 0.12 : 0.5)
                .setPosition(this.actor.x + x * cos - y * sin, this.actor.y + x * sin + y * cos)
                .setDisplaySize(part.width * state.scale * breath * growth
                    * (part.role === "belly" || part.id === "feast-of-flesh" ? 1 + reaction * 0.06 : 1),
                    part.height * state.scale * (death ? 0.18 : jaw * breath * growth
                        * (part.role === "spines" ? 1 + this.spinesExtension * 0.15 : 1)))
                .setRotation(this.actor.rotation + posture + (arm ? part.side * (-0.24 - sway - (frame === 5 ? 0.14 : 0)) : 0))
                .setFlip((part.side < 0) !== this.actor.flipX, this.actor.flipY)
                .setAlpha(this.actor.alpha * (death ? 0.6 : 1)).setTint(this.actor.tintTopLeft)
                .setDepth(depth(part.depth));
        });
    }
}
