import Phaser from "phaser";
import { addLocalizedText } from "../i18n/LocalizedText";
import { translateText } from "../i18n/Language";
import { corruptionAnimationTextureKeys, leviathanVfxTextureKeys } from "./GameArt";
import { anatomyPartTextureKeys } from "./LeviathanAnatomy";
import { getLeviathanBehindGateDepth, groundAuraDepth } from "./PresentationDepth";
import { mergeTransformationCue, transformationFrame, type TransformationCue } from "./TransformationTimeline";

const paths = {
    gluttony: { frame: 0, texture: corruptionAnimationTextureKeys.spikes },
    abyss: { frame: 1, texture: corruptionAnimationTextureKeys.rift },
    hellspawn: { frame: 2, texture: corruptionAnimationTextureKeys.fire },
};
const clamp = (value: number) => Phaser.Math.Clamp(value, 0, 1);
const easeOut = (value: number) => 1 - Math.pow(1 - clamp(value), 3);

export class TransformationPresentation {
    private readonly body: Phaser.GameObjects.Image;
    private readonly fragments: Phaser.GameObjects.Image[];
    private readonly bindings: Phaser.GameObjects.Image[];
    private readonly motes: Phaser.GameObjects.Image[];
    private readonly label: Phaser.GameObjects.Text;
    private readonly images: Phaser.GameObjects.Image[];
    private cue?: TransformationCue;

    public constructor(private readonly scene: Phaser.Scene) {
        this.body = this.makeImage(3.65);
        this.fragments = Array.from({ length: 8 }, () => this.makeImage(groundAuraDepth));
        this.bindings = [this.makeImage(groundAuraDepth), this.makeImage(groundAuraDepth)];
        this.motes = Array.from({ length: 6 }, () => this.makeImage(3.7));
        this.images = [this.body, ...this.fragments, ...this.motes, ...this.bindings];
        this.label = addLocalizedText(scene, 0, 0, "", {
            fontFamily: "Georgia, serif", fontSize: "18px", color: "#f4dfc0",
            stroke: "#17101b", strokeThickness: 5, align: "center",
        }).setOrigin(0.5, 1).setDepth(6).setVisible(false);
    }

    public play(cue: TransformationCue): void {
        this.cue = mergeTransformationCue(this.cue, cue);
    }

    public update(activeTimeMs: number, anchor: Readonly<{ x: number; y: number }>, behindGate: boolean): void {
        this.images.forEach(image => image.setVisible(false));
        this.label.setVisible(false);
        const cue = this.cue;
        if (!cue) return;
        const frame = transformationFrame(cue, activeTimeMs);
        if (!frame.visible) { this.cue = undefined; return; }
        const style = paths[cue.path];
        const ascendant = cue.kind === "ascendant";
        const { elapsed } = frame;
        const depth = (value: number) => behindGate ? getLeviathanBehindGateDepth(value) : value;

        // Trwałą przemianę animuje ciało; tu zostają wyłącznie sygnały rzeczywistego recovery.
        if (cue.recovery && frame.burst > 0 && this.scene.textures.exists(style.texture)) {
            const travel = easeOut(1 - frame.burst);
            this.fragments.forEach((fragment, index) => {
                const angle = index * Math.PI / 4 + 0.22;
                const radius = 35 + travel * Math.max(0, cue.radius - 35);
                fragment.setTexture(style.texture, Math.min(15, 4 + Math.floor(travel * 11)))
                    .setPosition(cue.origin.x + Math.cos(angle) * radius, cue.origin.y + Math.sin(angle) * radius * 0.65)
                    .setRotation(angle + Math.PI / 2).setDisplaySize(35 + travel * 30, 68 + travel * 35)
                    .setAlpha(frame.burst * 0.7).setVisible(true);
            });
        }
        if (frame.healing > 0 && this.scene.textures.exists(leviathanVfxTextureKeys.gluttony)) {
            this.motes.forEach((mote, index) => {
                const angle = index * Math.PI / 3 + (1 - frame.healing) * 0.8;
                const radius = 12 + frame.healing * 65;
                mote.setTexture(leviathanVfxTextureKeys.gluttony, 8 + Math.min(3, Math.floor((1 - frame.healing) * 4)))
                    .setPosition(anchor.x + Math.cos(angle) * radius, anchor.y + Math.sin(angle) * radius * 0.65)
                    .setDisplaySize(25, 25).setAlpha(frame.healing * 0.75).setDepth(depth(3.7)).setVisible(true);
            });
        }
        if (cue.clearedSlow && elapsed < 260 && this.scene.textures.exists(corruptionAnimationTextureKeys.rift)) {
            this.bindings.forEach((binding, index) => {
                const side = index === 0 ? -1 : 1;
                binding.setTexture(corruptionAnimationTextureKeys.rift, 12 + Math.min(3, Math.floor(elapsed / 65)))
                    .setPosition(anchor.x + side * (18 + elapsed / 9), anchor.y + 36)
                    .setDisplaySize(40, 22).setRotation(side * elapsed / 300)
                    .setAlpha(1 - elapsed / 260).setVisible(true);
            });
        }
        if (frame.protected) {
            const fade = Math.min(1, (cue.protectionUntilMs - activeTimeMs) / 180);
            this.body.setTexture(anatomyPartTextureKeys.hellspawn, 11).setBlendMode(Phaser.BlendModes.NORMAL)
                .setPosition(anchor.x, anchor.y - 5).setDisplaySize(83, 72)
                .setAlpha(fade * 0.28).setDepth(depth(3.65)).setVisible(true);
        }
        const title = cue.combined ? "AWAKENS + ASCENDANT" : cue.kind.toUpperCase();
        const pathNames = cue.paths.map(path => path[0]!.toUpperCase() + path.slice(1)).join(" / ");
        const details = [cue.variantName ? translateText(cue.variantName) : "", cue.healed > 0 ? `+${Number(cue.healed.toFixed(1))} HP` : ""]
            .filter(Boolean).join(" · ");
        this.label.setText(`${title} · ${pathNames}${details ? `\n${details}` : ""}`)
            .setPosition(anchor.x, anchor.y - (ascendant ? 153 : 110) - Math.min(12, elapsed / 90))
            .setAlpha(Math.min(clamp(elapsed / 100), Math.max(0, (1800 - elapsed) / 300))).setVisible(elapsed < 1800);
    }

    public reset(): void {
        this.cue = undefined;
        this.images.forEach(image => image.setVisible(false));
        this.label.setVisible(false);
    }

    public destroy(): void {
        this.images.forEach(image => image.destroy());
        this.label.destroy();
        this.cue = undefined;
    }

    private makeImage(depth: number): Phaser.GameObjects.Image {
        return this.scene.add.image(0, 0, "__WHITE").setDepth(depth).setVisible(false);
    }
}
