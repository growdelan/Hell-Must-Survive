import type { RunSnapshot } from "../run/RunSession";
import type { PauseReason } from "../run/PauseReasons";
import { availableUpgrades } from "../progression/Upgrades";
import { gateUpgradeIds, getGateUpgradeDefinition } from "../progression/GateUpgrades";
import { getSynergyDiscovery, synergyIngredientIds } from "../progression/SynergyDiscovery";
import { awakeningTextureKeys, gateUpgradeTextureKeys, upgradeArt, corruptionChoiceTextureKeys, gameArtAssets } from "./GameArt";
import { getSynergyPauseEntries } from "./SynergyUi";

type Page = "build" | "synergies";
function element<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className !== undefined) node.className = className;
    return node;
}

export class RunCollectionPanel {
    private readonly root = element("div", undefined, "run-collection");
    private readonly dock = element("nav", undefined, "run-collection__dock");
    private readonly panel = element("section", undefined, "run-collection__panel");
    private readonly content = element("div", undefined, "run-collection__content");
    private readonly title = element("h2");
    private readonly closeButton = element("button", "Zamknij ×");
    private readonly buttons: Record<Page, HTMLButtonElement>;
    private snapshot?: RunSnapshot;
    private page?: Page;
    private blocked = false;
    private previousFocus: HTMLElement | null = null;

    public constructor(private readonly onPause: (open: boolean) => void) {
        this.buttons = { build: element("button", "Build"), synergies: element("button", "Synergie") };
        this.dock.setAttribute("aria-label", "Kolekcja rozgrywki");
        for (const [key, button] of Object.entries(this.buttons)) {
            button.type = "button";
            button.setAttribute("aria-controls", "run-collection-panel");
            button.setAttribute("aria-expanded", "false");
            button.addEventListener("click", () => this.page === key ? this.close() : this.open(key as Page));
            this.dock.append(button);
        }
        this.panel.id = "run-collection-panel";
        this.panel.hidden = true;
        this.panel.setAttribute("role", "dialog");
        this.panel.setAttribute("aria-modal", "true");
        this.title.id = "run-collection-title";
        this.panel.setAttribute("aria-labelledby", this.title.id);
        const header = element("header");
        this.closeButton.type = "button";
        this.closeButton.addEventListener("click", () => this.close());
        header.append(this.title, this.closeButton);
        this.content.tabIndex = 0;
        this.panel.append(header, this.content);
        this.root.append(this.dock, this.panel);
        document.body.append(this.root);
        document.addEventListener("keydown", this.handleKey, true);
    }

    public update(snapshot: RunSnapshot): void {
        this.snapshot = snapshot;
        getSynergyDiscovery().observe({
            upgradeRanks: snapshot.upgradeRanks, gateRanks: snapshot.gateFortifications.upgrades,
            specialization: snapshot.corruption.specialization,
        });
        if (this.page !== undefined) this.render();
    }

    public setPauseReasons(reasons: readonly PauseReason[]): void {
        this.blocked = reasons.some(reason => reason !== "manual" && reason !== "blur" && reason !== "collection");
        this.dock.hidden = this.blocked;
        if (this.blocked && this.page !== undefined) this.close();
    }

    public close(): void {
        if (this.page === undefined) return;
        this.page = undefined;
        this.panel.hidden = true;
        Object.values(this.buttons).forEach(button => button.setAttribute("aria-expanded", "false"));
        this.onPause(false);
        if (this.previousFocus?.isConnected) this.previousFocus.focus();
    }

    public destroy(): void {
        this.page = undefined;
        document.removeEventListener("keydown", this.handleKey, true);
        this.root.remove();
    }

    private open(page: Page): void {
        if (this.blocked || this.snapshot === undefined) return;
        const wasOpen = this.page !== undefined;
        if (!wasOpen) this.previousFocus = document.activeElement as HTMLElement | null;
        this.page = page;
        this.panel.hidden = false;
        for (const [key, button] of Object.entries(this.buttons)) button.setAttribute("aria-expanded", String(key === page));
        this.render();
        this.content.scrollTop = 0;
        if (!wasOpen) this.onPause(true);
        this.closeButton.focus();
    }

    private readonly handleKey = (event: KeyboardEvent): void => {
        if (this.page === undefined) return;
        if (event.key === "Escape" || event.key.toLowerCase() === "p") {
            event.preventDefault();
            event.stopImmediatePropagation();
            this.close();
        } else if (event.key === "Tab") {
            const focusable = [...this.panel.querySelectorAll<HTMLElement>("button, [tabindex='0']")];
            const index = focusable.indexOf(document.activeElement as HTMLElement);
            event.preventDefault();
            focusable[(index + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length]?.focus();
        } else {
            event.stopPropagation();
        }
    };

    private addCard(parent: HTMLElement, name: string, detail: string, texture?: string, owned = true): void {
        const card = element("article", undefined, "run-collection__card");
        card.classList.toggle("is-missing", !owned);
        const asset = gameArtAssets.find(asset => asset.key === texture);
        if (asset !== undefined) {
            const image = element("img");
            image.src = `${import.meta.env.BASE_URL}${asset.path}`;
            image.alt = name;
            card.append(image);
        } else {
            card.append(element("span", "?", "run-collection__unknown"));
        }
        const copy = element("div");
        copy.append(element("h3", name), element("p", detail));
        card.append(copy);
        parent.append(card);
    }

    private render(): void {
        const snapshot = this.snapshot!;
        this.title.textContent = this.page === "build" ? "Twój build" : "Odkryte synergie";
        this.content.replaceChildren();
        if (this.page === "synergies") {
            const discovery = getSynergyDiscovery();
            this.content.append(element("p", "Odkrycia zostają między rozgrywkami. Aktywność dotyczy obecnego runu.", "run-collection__hint"));
            for (const entry of getSynergyPauseEntries(snapshot)) {
                const section = element("section", undefined, "run-collection__recipe");
                const known = discovery.knowsRecipe(entry.id);
                section.append(element("h3", known ? entry.title : "Nieodkryta synergia"));
                entry.ingredients.forEach((ingredient, index) => {
                    const discovered = discovery.has(synergyIngredientIds[entry.id][index]!);
                    this.addCard(section, discovered ? ingredient.name : "Nieodkryty składnik",
                        discovered ? ingredient.owned ? "✓ W tym runie" : "Odkryte • Brak w tym runie" : "Zdobądź ulepszenie, aby odkryć",
                        discovered ? ingredient.texture : undefined, ingredient.owned);
                });
                if (known) section.append(element("p", entry.trigger));
                this.content.append(section);
            }
            if (!discovery.persistent) this.content.append(element("p", "Odkrycia są dostępne w tej sesji; zapis w przeglądarce jest niedostępny."));
            return;
        }
        const paths = [
            { id: "gluttony" as const, awakened: snapshot.gluttonyAwakened, final: "The Endless Maw" },
            { id: "abyss" as const, awakened: snapshot.abyssAwakened, final: "Beneath All Things" },
            { id: "hellspawn" as const, awakened: snapshot.hellspawnAwakened, final: "Father of Vermin" },
        ];
        this.content.append(element("h3", "Ścieżki i przemiany"));
        const leadingPoints = Math.max(...Object.values(snapshot.pathPoints));
        for (const path of paths) {
            const leading = leadingPoints > 0 && snapshot.pathPoints[path.id] === leadingPoints;
            const final = snapshot.ascendantPath === path.id;
            this.addCard(this.content, path.id.toUpperCase() + (leading ? " • Wiodąca" : ""),
                final ? `ASCENDANT • ${path.final} • forma końcowa`
                    : path.awakened ? `AWAKENS • ${snapshot.pathPoints[path.id]} pkt`
                        : `${snapshot.pathPoints[path.id]}/10 do AWAKENS`,
                awakeningTextureKeys[path.id], path.awakened || snapshot.pathPoints[path.id] > 0);
        }
        this.content.append(element("h3", "Umiejętności"));
        const upgrades = availableUpgrades.filter(upgrade => (snapshot.upgradeRanks[upgrade.id] ?? 0) > 0);
        if (upgrades.length === 0) this.content.append(element("p", "Nie zebrano jeszcze ulepszeń."));
        for (const upgrade of upgrades) {
            const rank = snapshot.upgradeRanks[upgrade.id]!;
            this.addCard(this.content, upgrade.name,
                `Poziom ${rank}/${upgrade.maxRank}${rank >= upgrade.maxRank ? " • MAX" : ""} • ${upgrade.path.toUpperCase()}`
                + (upgrade.id === "bottomless-stomach" ? ` • Pożarcia ${snapshot.bottomlessDevoursTowardNext}/6 • HP +${snapshot.bottomlessBonusMaxHp}/${snapshot.bottomlessBonusCap}` : ""),
                upgradeArt[upgrade.id]?.cardKey);
        }
        this.content.append(element("h3", snapshot.gateFortifications.ascended ? "Fortyfikacje • HELL REIGNS SUPREME" : "Fortyfikacje"));
        const gates = gateUpgradeIds.filter(id => (snapshot.gateFortifications.upgrades[id] ?? 0) > 0);
        if (gates.length === 0) this.content.append(element("p", "Nie zebrano jeszcze fortyfikacji."));
        for (const id of gates) this.addCard(this.content, getGateUpgradeDefinition(id).name,
            `Poziom ${snapshot.gateFortifications.upgrades[id]}/3${snapshot.gateFortifications.upgrades[id] === 3 ? " • MAX" : ""}`, gateUpgradeTextureKeys[id]);
        const specialization = snapshot.corruption.specialization;
        if (specialization !== undefined) {
            this.content.append(element("h3", "Specjalizacja Corruption"));
            this.addCard(this.content, specialization.split("-").map(word => word[0]!.toUpperCase() + word.slice(1)).join(" "), "Wybrana w tym runie", corruptionChoiceTextureKeys[specialization]);
        }
    }
}
