import type { GateDraftOfferPayload } from "../gameEvents";
import type { GateUpgradeId } from "../progression/GateUpgrades";
import { gateDraftArtPaths } from "./GameArt";
import { getGateDraftCardPresentation, gateDraftSelectionAnimationMs } from "./GateDraftPresentation";

function getPublicAssetUrl(path: string): string {
    return `/${path}`;
}

export class GateDraftOverlay {
    private readonly root: HTMLDivElement;
    private readonly cards: HTMLDivElement;
    private readonly phase: HTMLParagraphElement;
    private readonly runeFlash: HTMLImageElement;
    private buttons: HTMLButtonElement[] = [];
    private upgradeIds: GateUpgradeId[] = [];
    private selectionTimer: number | undefined;
    private selectedIndex = 0;
    private animating = false;

    public constructor(
        parent: HTMLElement,
        private readonly onChoose: (upgradeId: GateUpgradeId) => void,
        private readonly onAnimationComplete: () => void,
        private readonly onSelectionChanged: (index: number) => void,
    ) {
        this.root = document.createElement("div");
        this.root.className = "gate-draft";
        this.root.hidden = true;
        this.root.setAttribute("role", "dialog");
        this.root.setAttribute("aria-modal", "true");
        this.root.setAttribute("aria-labelledby", "gate-draft-title");
        this.root.style.setProperty(
            "--gate-draft-background",
            `url("${getPublicAssetUrl(gateDraftArtPaths.background)}")`,
        );
        this.root.innerHTML = `
            <div class="gate-draft__background" aria-hidden="true"></div>
            <div class="gate-draft__shade"></div>
            <header class="gate-draft__header">
                <p class="gate-draft__eyebrow">FORTYFIKACJA WRÓT</p>
                <h1 id="gate-draft-title">Wzmocnij Wrota</h1>
                <p class="gate-draft__phase"></p>
            </header>
            <div class="gate-draft__cards" role="group" aria-label="Wybór fortyfikacji"></div>
            <p class="gate-draft__hint">1–3 WYBIERA • ← → ZMIENIA • ENTER ZATWIERDZA</p>
            <img class="gate-draft__rune" src="${getPublicAssetUrl(gateDraftArtPaths.selectionRune)}" alt="" />
        `;
        this.phase = this.root.querySelector(".gate-draft__phase")!;
        this.cards = this.root.querySelector(".gate-draft__cards")!;
        this.runeFlash = this.root.querySelector(".gate-draft__rune")!;
        parent.append(this.root);
    }

    public show(payload: GateDraftOfferPayload, previews: Readonly<Record<string, readonly string[]>> = {}): void {
        this.cancelSelection();
        this.phase.textContent = `NADCHODZI: ${payload.phaseName}`;
        this.cards.replaceChildren();
        this.upgradeIds = payload.cards.map((card) => card.id);
        this.buttons = payload.cards.map((card, index) => {
            const presentation = getGateDraftCardPresentation(card);
            const button = document.createElement("button");
            button.className = "gate-draft-card";
            button.type = "button";
            button.setAttribute("aria-label", `${index + 1}. ${card.name}, ${presentation.badge}, ${presentation.rankLabel}`);
            button.innerHTML = `
                <img class="gate-draft-card__icon" src="${getPublicAssetUrl(gateDraftArtPaths.upgradeIcons[card.id])}" alt="" />
                <span class="gate-draft-card__copy">
                    <span class="gate-draft-card__topline">
                        <span class="gate-draft-card__number">${index + 1}</span>
                        <span class="gate-draft-card__badge">${presentation.badge}</span>
                        <span class="gate-draft-card__rank">${presentation.rankLabel}</span>
                    </span>
                    <strong class="gate-draft-card__name">${card.name}</strong>
                    <span class="gate-draft-card__role">${card.role}</span>
                    <span class="gate-draft-card__description">${card.description}</span>
                    <span class="gate-draft-card__changes">${presentation.changes.map((change) => `<span>${change}</span>`).join("")}</span>
                </span>
            `;
            for (const line of previews[card.id] ?? []) {
                const preview = document.createElement("span");
                preview.className = "gate-draft-card__synergy";
                preview.textContent = line;
                button.querySelector(".gate-draft-card__copy")!.append(preview);
            }
            const action = document.createElement("span");
            action.className = "gate-draft-card__action";
            action.textContent = `${index + 1} · WYBIERZ`;
            button.querySelector(".gate-draft-card__copy")!.append(action);
            button.addEventListener("pointerenter", () => this.setSelected(index, false));
            button.addEventListener("focus", () => this.setSelected(index, false));
            button.addEventListener("click", () => this.choose(index));
            this.cards.append(button);
            return button;
        });
        this.root.hidden = false;
        document.body.classList.add("gate-draft-active");
        this.setBlocked(false);
        this.setSelected(0, false);
    }

    public hide(): void {
        if (!this.animating) {
            this.root.hidden = true;
            document.body.classList.remove("gate-draft-active");
        }
    }

    public setSelected(index: number, focus: boolean): void {
        if (this.buttons.length === 0 || this.animating) {
            return;
        }
        this.selectedIndex = Math.max(0, Math.min(index, this.buttons.length - 1));
        this.onSelectionChanged(this.selectedIndex);
        this.buttons.forEach((button, buttonIndex) => button.classList.toggle("is-selected", buttonIndex === this.selectedIndex));
        if (focus) {
            const button = this.buttons[this.selectedIndex];
            button?.focus({ preventScroll: true });
            button?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        }
    }

    public setBlocked(blocked: boolean): void {
        this.buttons.forEach((button) => {
            button.disabled = blocked || this.animating;
        });
    }

    public get isAnimating(): boolean {
        return this.animating;
    }

    public choose(index: number): void {
        const upgradeId = this.upgradeIds[index];
        if (upgradeId === undefined || this.animating || this.buttons[index]?.disabled !== false) {
            return;
        }
        this.animateChoice(index, upgradeId);
    }

    public destroy(): void {
        this.cancelSelection();
        document.body.classList.remove("gate-draft-active");
        this.root.remove();
    }

    private animateChoice(index: number, upgradeId: GateUpgradeId): void {
        this.animating = true;
        this.selectedIndex = index;
        this.root.classList.add("is-resolving");
        this.buttons.forEach((button, buttonIndex) => {
            button.disabled = true;
            button.classList.toggle("is-chosen", buttonIndex === index);
            button.classList.toggle("is-dismissed", buttonIndex !== index);
        });
        this.runeFlash.classList.add("is-visible");
        this.onChoose(upgradeId);
        this.selectionTimer = window.setTimeout(() => {
            this.selectionTimer = undefined;
            this.animating = false;
            this.root.hidden = true;
            document.body.classList.remove("gate-draft-active");
            this.root.classList.remove("is-resolving");
            this.runeFlash.classList.remove("is-visible");
            this.onAnimationComplete();
        }, gateDraftSelectionAnimationMs);
    }

    private cancelSelection(): void {
        if (this.selectionTimer !== undefined) {
            window.clearTimeout(this.selectionTimer);
            this.selectionTimer = undefined;
        }
        this.animating = false;
        this.root.classList.remove("is-resolving");
        this.runeFlash.classList.remove("is-visible");
    }
}
