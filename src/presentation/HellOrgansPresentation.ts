import Phaser from "phaser";
import { hellOrganTypes, type HellOrgans } from "../hellRoots/HellOrgans";
import type { LungPreparation } from "../hellRoots/SiegeLung";
import type { HellRootsConnection } from "../hellRoots/HellRootsConnectivity";
import { siegeLungTexture, forefieldMawTexture } from "./HellRootsArt";
import type { MawBeneathGateTar, MawBeneathGateTelegraph } from "../combat/MawBeneathGate";
import { gateAnimationTextureKeys, gateRuntimeTextureKeys, worldTextureKeys } from "./GameArt";
import { addLocalizedText } from "../i18n/LocalizedText";
import { translateText } from "../i18n/Language";

export class HellOrgansPresentation {
    private readonly lung: Phaser.GameObjects.Image;
    private readonly nozzle: Phaser.GameObjects.Image;
    private readonly maw: Phaser.GameObjects.Image;
    private readonly muzzleFlash: Phaser.GameObjects.Image;
    private readonly tar: Phaser.GameObjects.Image;
    private readonly suction: Phaser.GameObjects.Image[];
    private mawClosedUntil = 0;
    private hintPosition = { x: 0, y: 0 };
    private readonly hint: Phaser.GameObjects.Text;
    private readonly route: Phaser.GameObjects.Image;
    private readonly texture: Phaser.Textures.CanvasTexture;
    private readonly shown = new Set<string>();
    private hintUntil = 0;
    private hintText = "";
    private previousConnections: Array<HellRootsConnection | undefined> = [];
    private lungAttackUntil = 0;
    private angle = 0;
    private readonly reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        || import.meta.env.DEV && new URLSearchParams(window.location.search).get("hellRootsReducedMotion") === "1";

    public constructor(private readonly scene: Phaser.Scene) {
        const texture = scene.textures.get(siegeLungTexture);
        const source = texture.getSourceImage();
        const half = Math.floor(source.width / 2);
        if (!texture.has("body")) {
            texture.add("body", 0, 0, 0, half, source.height);
            texture.add("nozzle", 0, half, 0, half, source.height);
        }
        this.lung = scene.add.image(0, 0, siegeLungTexture, "body").setDepth(0.82).setVisible(false);
        this.nozzle = scene.add.image(0, 0, siegeLungTexture, "nozzle").setOrigin(0.12, 0.5).setDepth(0.84).setVisible(false);
        const mawTexture = scene.textures.get(forefieldMawTexture);
        const mawSource = mawTexture.getSourceImage();
        const third = Math.floor(mawSource.width / 2);
        if (!mawTexture.has("rest")) for (const [index, name] of ["rest", "open", "closed"].entries())
            mawTexture.add(name, 0, (index % 2) * third, Math.floor(index / 2) * third, third, third);
        this.maw = scene.add.image(0, 0, forefieldMawTexture, "rest").setDepth(0.81).setVisible(false);
        this.hint = addLocalizedText(scene, 0, 0, "", { fontSize: "14px", color: "#f4dec0", backgroundColor: "#201314cc",
            wordWrap: { width: 230 }, align: "center" }).setOrigin(0.5).setDepth(9).setVisible(false);
        this.texture = scene.textures.createCanvas("hell-organs-routes", 512, 512)!;
        this.route = scene.add.image(0, 0, this.texture.key).setOrigin(0).setDepth(0.6);
        this.muzzleFlash = scene.add.image(0, 0, gateAnimationTextureKeys.explosions, 8).setDepth(3.6).setVisible(false);
        this.tar = scene.add.image(0, 0, gateRuntimeTextureKeys.mawTelegraph).setDepth(0.7).setAlpha(0.34).setVisible(false);
        this.suction = Array.from({ length: 6 }, () => scene.add.image(0, 0, gateAnimationTextureKeys.explosions, 11)
            .setDepth(0.85).setTint(0xe4a09a).setVisible(false));
    }

    public render(organs: HellOrgans, preparation: LungPreparation | undefined, now: number, visible: boolean,
        pulse?: HellRootsConnection, hintsAllowed = true,
        telegraph?: MawBeneathGateTelegraph, biteRadius = 60, lungCooldownMs = 0, mawCooldownMs = 0,
        tar?: MawBeneathGateTar): void {
        const lung = organs.snapshot("artillery");
        const position = lung.position;
        this.lung.setVisible(visible && !!position); this.nozzle.setVisible(visible && !!position);
        this.route.setVisible(visible);
        const maw = organs.snapshot("maw");
        this.maw.setVisible(visible && !!maw.position);
        this.hint.setVisible(false);
        this.muzzleFlash.setVisible(false);
        this.suction.forEach(image => image.setVisible(false));
        this.tar.setVisible(visible && tar !== undefined);
        if (tar) this.tar.setPosition(tar.x, tar.y).setDisplaySize(tar.radius * 2.1, tar.radius * 2.1);
        if (!visible) { this.hintUntil = 0; return; }
        if (preparation) this.angle = Math.atan2(preparation.direction.y, preparation.direction.x);
        if (position) {
            const attackProgress = 1 - Math.max(0, this.lungAttackUntil - now) / (this.reduced ? 240 : 450);
            const attacking = now < this.lungAttackUntil;
            const recoil = attacking && !this.reduced ? (1 - attackProgress) : 0;
            const alpha = !lung.available ? 0.5 : lungCooldownMs > 0 ? 0.72 : 1;
            const breathing = this.reduced || !lung.available ? 1 : 1 + Math.sin(now / 550) * 0.025;
            const scale = (preparation ? 1.12 : lung.available ? 1 : 0.9)
                * (1 - recoil * 0.22);
            this.lung.setPosition(position.x, position.y).setDisplaySize(112 * breathing * scale, 112 * breathing * scale)
                .setAlpha(alpha).setTint(lung.connection?.organSuppressed ? 0xaaaaaa : 0xffffff);
            this.nozzle.setPosition(position.x + Math.cos(this.angle) * (12 - recoil * 10), position.y + Math.sin(this.angle) * (12 - recoil * 10))
                .setRotation(this.angle).setDisplaySize(74 * scale, 74 * scale).setAlpha(alpha)
                .setTint(preparation ? 0xffe3a0 : 0xffffff);
            if (attacking) this.muzzleFlash.setVisible(true)
                .setPosition(position.x + Math.cos(this.angle) * 72, position.y + Math.sin(this.angle) * 72)
                .setRotation(this.angle).setFrame(this.reduced ? 11 : 8 + Math.min(7, Math.floor(attackProgress * 8)))
                .setDisplaySize(this.reduced ? 86 : 90 + attackProgress * 35, this.reduced ? 64 : 70 + attackProgress * 25)
                .setAlpha(this.reduced ? 0.85 : Math.min(1, (1 - attackProgress) * 3));
            if (hintsAllowed && lung.available && this.scene.cameras.main.worldView.contains(position.x, position.y)
                && !this.shown.has("artillery") && now >= this.hintUntil) {
                this.shown.add("artillery"); this.hintUntil = now + 4000;
                this.hintText = "Przebiegnij przez Płuco w stronę natarcia";
                this.hintPosition = { x: position.x, y: position.y - 84 };
            }
        }
        if (maw.position) {
            const preparing = telegraph?.emitterId === "organ";
            const progress = preparing ? 1 - telegraph.remainingMs / telegraph.durationMs : 0;
            const closed = now < this.mawClosedUntil;
            const size = (preparing ? telegraph.radius : biteRadius) * 2.25;
            this.maw.setFrame(preparing ? "open" : closed ? "closed" : "rest")
                .setPosition(maw.position.x, maw.position.y).setDisplaySize(size, size * (preparing && !this.reduced ? 0.92 + progress * 0.08 : 1))
                .setAlpha(preparing || closed ? 1 : !maw.available ? 0.5 : mawCooldownMs > 0 ? 0.72 : 1)
                .setTint(preparing ? 0xffddbb : maw.connection?.organSuppressed ? 0xaaaaaa : 0xffffff);
            if (preparing && !this.reduced) this.suction.forEach((image, i) => {
                const phase = (progress * 2 + i / 6) % 1;
                const angle = i * Math.PI / 3 + progress * 0.35;
                const radius = telegraph.radius * (1 - phase);
                image.setVisible(true).setPosition(telegraph.x + Math.cos(angle) * radius, telegraph.y + Math.sin(angle) * radius)
                    .setRotation(angle).setDisplaySize(22 * (1 - phase) + 6, 9)
                    .setAlpha(Math.sin(phase * Math.PI) * 0.8);
            });
            if (hintsAllowed && maw.available && this.scene.cameras.main.worldView.contains(maw.position.x, maw.position.y)
                && !this.shown.has("maw") && now >= this.hintUntil) {
                this.shown.add("maw"); this.hintUntil = now + 4000;
                this.hintText = "Zwab wrogów nad Gardziel";
                this.hintPosition = { x: maw.position.x, y: maw.position.y - size / 2 - 18 };
            }
        }
        const bile = organs.snapshot("bile");
        if (hintsAllowed && bile.available && bile.position && this.scene.cameras.main.worldView.contains(bile.position.x, bile.position.y)
            && !this.shown.has("bile") && now >= this.hintUntil) {
            this.shown.add("bile"); this.hintUntil = now + 5000;
            this.hintText = "Pęcherz: poczekaj aż napęcznieje. Z bliska F / X pada lub dotknij organu.";
            this.hintPosition = { x: bile.position.x, y: bile.position.y - 100 };
        }
        for (const [type, text] of [
            ["sinew", "Ścięgno Kajdan: zwab przynajmniej dwóch wrogów albo elitę."],
            ["vessel", "Komora Dusz: nakarm ją pobliskimi zabójstwami i podejdź, by uleczyć Wrota."],
            ["nerve", "Nerw Odwetu: odpowiada ogniem na zranienie Lewiatana w pobliżu."],
            ["eye", "Oko Czatujące: utrzymaj połączenie podczas namierzania celu."],
            ["tongue", "Język Piętna: z bliska F / X pada lub dotknij organu, gdy wrogowie są w pobliżu."],
        ] as const) {
            const organ = organs.snapshot(type);
            if (hintsAllowed && organ.available && organ.position && !this.shown.has(type) && now >= this.hintUntil
                && this.scene.cameras.main.worldView.contains(organ.position.x, organ.position.y)) {
                this.shown.add(type); this.hintUntil = now + 5000; this.hintText = text;
                this.hintPosition = { x: organ.position.x, y: organ.position.y - 100 };
            }
        }
        if (hintsAllowed && now < this.hintUntil) this.hint.setText(translateText(this.hintText))
            .setPosition(this.hintPosition.x, this.hintPosition.y).setVisible(true);
        this.drawRoutes([pulse, ...hellOrganTypes.map(type => organs.snapshot(type).connection)]);
    }

    private drawRoutes(connections: Array<HellRootsConnection | undefined>): void {
        if (connections.every((connection, index) => connection === this.previousConnections[index])) return;
        this.previousConnections = connections;
        const bounds = this.scene.physics.world.bounds;
        this.route.setPosition(bounds.x, bounds.y).setDisplaySize(bounds.width, bounds.height);
        const ctx = this.texture.context;
        ctx.clearRect(0, 0, 512, 512);
        const source = this.scene.textures.get(worldTextureKeys.corruption).getSourceImage() as HTMLImageElement;
        const seen = new Set<string>();
        ctx.save(); ctx.scale(512 / bounds.width, 512 / bounds.height);
        for (const connection of [...connections].sort((a, b) => Number(b?.operationalConnected) - Number(a?.operationalConnected))) {
            ctx.globalAlpha = connection?.operationalConnected ? 0.7 : 0.28;
            const path = connection?.path ?? [];
            for (let i = 1; i < path.length; i++) {
                const a = path[i - 1]!; const b = path[i]!;
                const key = [`${a.column}:${a.row}`, `${b.column}:${b.row}`].sort().join("/");
                if (seen.has(key)) continue;
                seen.add(key);
                const ax = a.x + a.width / 2; const ay = a.y + a.height / 2;
                const bx = b.x + b.width / 2; const by = b.y + b.height / 2;
                ctx.save(); ctx.translate((ax + bx) / 2 - bounds.x, (ay + by) / 2 - bounds.y); ctx.rotate(Math.atan2(by - ay, bx - ax));
                ctx.drawImage(source, -Math.hypot(bx - ax, by - ay) / 2 - 4, -9, Math.hypot(bx - ax, by - ay) + 8, 18); ctx.restore();
            }
        }
        ctx.restore(); this.texture.refresh();
    }

    public get isHintVisible(): boolean { return this.hint.visible; }
    public fired(now: number, direction: LungPreparation["direction"]): void {
        this.angle = Math.atan2(direction.y, direction.x);
        this.lungAttackUntil = now + (this.reduced ? 240 : 450);
    }
    public closed(now: number): void { this.mawClosedUntil = now + 350; }
    public destroy(): void {
        this.lung.destroy(); this.nozzle.destroy(); this.maw.destroy(); this.hint.destroy(); this.route.destroy();
        this.muzzleFlash.destroy(); this.tar.destroy();
        this.suction.forEach(image => image.destroy());
        this.scene.textures.remove(this.texture.key);
    }
}
