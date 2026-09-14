import Phaser from "phaser";
import { gameEvents } from "../gameEvents";
import { gateRuntimeTextureKeys, worldTextureKeys } from "./GameArt";
import { hellRootsOrganTexture } from "./HellRootsArt";
import type { HellRootsConnection } from "../hellRoots/HellRootsConnectivity";
import type { HellRootsSnapshot } from "../hellRoots/HellRootsRuntime";
import type { WorldPoint } from "../combat/Combat";
import { addLocalizedText } from "../i18n/LocalizedText";
import { translateText } from "../i18n/Language";

const stateText = { hidden: "Uśpiony", disconnected: "Brak drogi", suppressed: "Tłumiony", connected: "Połączony", selected: "Wybrany" };
export class HellRootsPresentation {
    private readonly organImage?: Phaser.GameObjects.Image;
    private readonly selectionImage?: Phaser.GameObjects.Image;
    private readonly routeImage?: Phaser.GameObjects.Image;
    private readonly routeTexture?: Phaser.Textures.CanvasTexture;
    private previousConnection?: HellRootsConnection;
    private previousState = "";
    private readonly reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        || import.meta.env.DEV && new URLSearchParams(window.location.search).get("hellRootsReducedMotion") === "1";
    private readonly marker = document.createElement("span");
    private currentHintId?: string;
    private readonly graphics: Phaser.GameObjects.Graphics;
    private readonly label: Phaser.GameObjects.Text;
    private readonly hud = document.createElement("aside");
    private readonly status = document.createElement("div");
    private readonly hint = document.createElement("p");
    private readonly shown = new Set<string>();
    private hintUntil = 0;
    private currentHint = "";
    public readonly hints: Array<{ id: string; activeTimeMs: number }> = [];

    public constructor(private readonly scene: Phaser.Scene, private readonly experiment = false) {
        if (!experiment) {
            this.organImage = scene.add.image(0, 0, hellRootsOrganTexture).setDisplaySize(96, 96).setDepth(0.8);
            this.selectionImage = scene.add.image(0, 0, gateRuntimeTextureKeys.infernalPulseRing).setDisplaySize(144, 144).setDepth(0.65);
            this.routeTexture = scene.textures.createCanvas("hell-roots-route", 512, 512) ?? undefined;
            if (this.routeTexture) this.routeImage = scene.add.image(0, 0, "hell-roots-route").setOrigin(0).setDepth(0.6);
        }
        this.graphics = scene.add.graphics().setDepth(0.7);
        this.label = addLocalizedText(scene, 0, 0, "", { fontSize: "16px", color: "#fff0cd", backgroundColor: "#21151ccc" })
            .setOrigin(0.5).setDepth(2);
        this.hud.className = "hell-roots-hud";
        this.hud.setAttribute("aria-label", "Żywe Piekło");
        this.hud.append(this.status, this.marker, this.hint);
        document.body.append(this.hud);
    }

    public render(snapshot: HellRootsSnapshot, gap?: WorldPoint, visible = true, criticalGate = false): void {
        const organ = snapshot.organ;
        this.graphics.clear();
        this.organImage?.setVisible(visible && organ !== undefined);
        this.selectionImage?.setVisible(visible && organ !== undefined && snapshot.projectionAvailable);
        this.routeImage?.setVisible(visible && organ !== undefined);
        if (!visible) this.hintUntil = 0;
        this.label.setVisible(visible && organ !== undefined);
        this.hud.hidden = !visible || criticalGate || organ === undefined || snapshot.mode === "control" || snapshot.mode === "off";
        if (!visible || organ === undefined) return;
        const active = snapshot.projectionAvailable;
        if (this.experiment) {
            this.graphics.fillStyle(0x692c42, 0.85).fillEllipse(organ.x, organ.y, 62, 44);
            this.graphics.lineStyle(snapshot.emitter === "organ" ? 5 : 2, 0xf4d5b5, active ? 0.9 : 0.4)
                .strokeEllipse(organ.x, organ.y, 62, 44);
        } else {
            const breathing = this.reducedMotion || !active ? 1 : 1 + Math.sin(snapshot.activeTimeMs / 600) * 0.018;
            this.organImage?.setPosition(organ.x, organ.y).setDisplaySize(96 * breathing, 96 * breathing)
                .setAlpha(active ? 1 : 0.58).setTint(snapshot.state === "suppressed" ? 0xa8a8a8 : 0xffffff);
            this.selectionImage?.setPosition(organ.x, organ.y).setAlpha(snapshot.emitter === "organ" ? 0.75 : 0.28);
            this.drawRoute(snapshot.mode === "network" ? snapshot.connection : undefined);
            const state = `${snapshot.state}:${snapshot.emitter}`;
            if (snapshot.mode !== "control" && state !== this.previousState) {
                this.scene.game.events.emit(gameEvents.audioCue, snapshot.emitter === "organ" ? "abyss-pull"
                    : active ? "corruption-activation" : "gate-impact");
                this.previousState = state;
            }
        }
        if (snapshot.mode === "control") { this.label.setVisible(false); return; }
        this.label.setPosition(organ.x, organ.y + 52).setText(`${snapshot.state === "suppressed" ? "× " : snapshot.emitter === "organ" ? "◆ " : ""}${translateText(stateText[snapshot.state])}`);
        if (active) this.graphics.lineStyle(snapshot.emitter === "organ" ? 3 : 2, 0xe5d3a6, 0.55).strokeCircle(organ.x, organ.y, 72);
        if (snapshot.state === "suppressed" && this.experiment) {
            this.graphics.lineStyle(4, 0xf6eddf, 0.9).lineBetween(organ.x-20,organ.y-20,organ.x+20,organ.y+20)
                .lineBetween(organ.x-20,organ.y+20,organ.x+20,organ.y-20);
        }
        if (snapshot.mode === "network" && this.experiment) {
            const path = snapshot.connection?.path ?? [];
            this.graphics.lineStyle(7, 0xc7635e, snapshot.connection?.operationalConnected ? 0.55 : 0.2);
            for (let i = 1; i < path.length; i++) {
                const a = path[i-1]!; const b = path[i]!;
                this.graphics.lineBetween(a.x+a.width/2,a.y+a.height/2,b.x+b.width/2,b.y+b.height/2);
            }
            if (!snapshot.connection?.topologicalConnected && gap !== undefined) {
                this.graphics.lineStyle(2, 0xd4b8a0, 0.5).strokeRoundedRect(gap.x-110,gap.y-48,220,96,14);
            }
        }
        const emitter = snapshot.emitter === "organ" ? "Organ" : "Wrota";
        this.status.textContent = `${translateText(emitter)} • ${translateText(stateText[snapshot.state])} • ${snapshot.cooldownRemainingMs > 0
            ? `${(snapshot.cooldownRemainingMs / 1000).toFixed(1)} s` : translateText("Gotowy — czeka na cel")}`;
        const view = this.scene.cameras.main.worldView;
        const offscreen = organ.x < view.left + 72 || organ.x > view.right - 72 || organ.y < view.top + 110 || organ.y > view.bottom - 140;
        const angle = Math.atan2(organ.y - view.centerY, organ.x - view.centerX);
        const arrow = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"][(Math.round(angle / (Math.PI / 4)) + 8) % 8];
        this.marker.textContent = !this.experiment && offscreen && !criticalGate ? `${arrow} ${translateText("Organ")}` : "";
        const id = snapshot.state === "disconnected" && snapshot.mode === "network" ? "connect"
            : snapshot.state === "connected" ? "approach" : snapshot.state === "selected" ? "return" : undefined;
        if (this.currentHintId !== id) this.hintUntil = 0;
        if (!criticalGate && snapshot.activeTimeMs >= this.hintUntil && id !== undefined && !this.shown.has(id) && this.shown.size < 3) {
            this.currentHintId = id;
            this.shown.add(id); this.hintUntil = snapshot.activeTimeMs + 4000;
            this.currentHint = id === "connect" ? "Zabijaj w luce, aby połączyć skażenie."
                : id === "approach" ? "Podejdź do organu, aby przenieść Pulse." : "Odejdź od organu, aby wrócić do Wrót.";
            this.hints.push({ id, activeTimeMs: snapshot.activeTimeMs });
        }
        this.hint.textContent = snapshot.activeTimeMs < this.hintUntil ? translateText(this.currentHint) : "";
    }

    private drawRoute(connection?: HellRootsConnection): void {
        if (!this.routeTexture || !this.routeImage || connection === this.previousConnection) return;
        this.previousConnection = connection;
        const bounds = this.scene.physics.world.bounds;
        this.routeImage.setPosition(bounds.x, bounds.y).setDisplaySize(bounds.width, bounds.height);
        const ctx = this.routeTexture.context;
        ctx.clearRect(0, 0, 512, 512);
        const source = this.scene.textures.get(worldTextureKeys.corruption).getSourceImage() as HTMLImageElement;
        ctx.save(); ctx.scale(512 / bounds.width, 512 / bounds.height);
        ctx.globalAlpha = connection?.operationalConnected ? 0.7 : 0.28;
        const path = connection?.path ?? [];
        for (let i = 1; i < path.length; i++) {
            const a = path[i-1]!; const b = path[i]!;
            const ax = a.x + a.width / 2; const ay = a.y + a.height / 2;
            const bx = b.x + b.width / 2; const by = b.y + b.height / 2;
            ctx.save(); ctx.translate((ax+bx)/2-bounds.x,(ay+by)/2-bounds.y); ctx.rotate(Math.atan2(by-ay,bx-ax));
            ctx.drawImage(source, -Math.hypot(bx-ax,by-ay)/2-4, -9, Math.hypot(bx-ax,by-ay)+8, 18); ctx.restore();
        }
        ctx.restore(); this.routeTexture.refresh();
    }

    public destroy(): void {
        this.graphics.destroy(); this.label.destroy(); this.hud.remove();
        this.organImage?.destroy(); this.selectionImage?.destroy(); this.routeImage?.destroy();
        if (this.routeTexture) this.scene.textures.remove(this.routeTexture.key);
    }
}
