import { pactIds, type AwakensVariantId, type PactId } from "../meta/MetaIdentifiers";
import type { MetaProfileControllerState } from "../meta/MetaProfileController";
import {
    awakensVariantCatalog,
    isVariantRequirementMet,
    type AwakensVariantDefinition,
} from "../meta/VariantCatalog";
import type { UpgradePath } from "../progression/Upgrades";
import { createPactRunProfile } from "../meta/PactRules";
import { createMetaPactView } from "./MetaPactPresentation";
import { isAuraCosmeticId, type AuraCosmeticId, type MasteryBadgeId } from "../meta/Mastery";

const pathLabels: Readonly<Record<UpgradePath, string>> = {
    gluttony: "Obżarstwo",
    abyss: "Otchłań",
    hellspawn: "Piekielny Pomiot",
};

export interface MetaOverlayActions {
    readonly purchase: (id: AwakensVariantId) => void;
    readonly equip: (path: UpgradePath, id: AwakensVariantId) => void;
    readonly setPactRank: (id: PactId, rank: number) => void;
    readonly setCosmetic: (id?: AuraCosmeticId) => void;
    readonly start: () => void;
    readonly back: () => void;
    readonly requestReset: () => void;
    readonly cancelReset: () => void;
    readonly confirmReset: () => void;
}

export class MetaOverlay {
    private readonly root: HTMLDivElement;

    public constructor(parent: HTMLElement, private readonly actions: MetaOverlayActions) {
        this.root = document.createElement("div");
        this.root.className = "meta-screen";
        parent.append(this.root);
        document.body.classList.add("meta-screen-active");
    }

    public render(state: MetaProfileControllerState, message = "", confirmingReset = false): void {
        const profile = state.profile;
        const selection = profile.lastRunSelection;
        const demon = profile.demons[selection.demonId]!;
        const demonLabel = this.contentLabel(selection.demonId);
        const circleLabel = this.contentLabel(selection.circleId);
        const pactProfile = createPactRunProfile(profile.lastRunSelection.pactRanks);
        this.root.innerHTML = `
            <main class="meta-screen__shell" aria-labelledby="meta-title">
                <header class="meta-screen__header">
                    <div><p>PRZYGOTOWANIE RUNU</p><h1 id="meta-title">KUŹNIA ${demonLabel}</h1></div>
                    <strong class="meta-screen__ember">ŻAR: ${profile.ember.balance}</strong>
                </header>
                <section class="meta-screen__prep" aria-label="Konfiguracja następnego runu">
                    <div><span>DEMON</span><strong>${demonLabel}</strong></div>
                    <div><span>KRĄG</span><strong>${circleLabel}</strong></div>
                    <div><span>POTĘPIENIE</span><strong>${pactProfile.condemnation} / 9 · ŻAR ×${pactProfile.estimatedEmberMultiplier.toFixed(2)}</strong></div>
                </section>
                <section class="meta-pacts" aria-labelledby="meta-pacts-title">
                    <header><h2 id="meta-pacts-title">PAKTY</h2><p>Dobrowolne utrudnienia. Nie dają przewagi bojowej.</p></header>
                    <div>${pactIds.map((id) => this.pactMarkup(id, state)).join("")}</div>
                </section>
                <section class="meta-mastery" aria-labelledby="meta-mastery-title">
                    <header><h2 id="meta-mastery-title">MISTRZOSTWO ${demonLabel}</h2>
                        <p>Ukończenia ${demon.record.completions} · Zwycięstwa ${demon.record.victories} · Rekord Potępienia ${demon.record.highestWinningCondemnation}</p></header>
                    <div class="meta-mastery__paths">${(["gluttony", "abyss", "hellspawn"] as const).map((path) => `
                        <span><strong>${pathLabels[path]}</strong>Awakens ${demon.paths[path].awakensActivations} · Ascendant ${demon.paths[path].ascendantActivations}</span>
                    `).join("")}</div>
                    <div class="meta-mastery__badges" aria-label="Odznaki mistrzostwa">
                        ${demon.masteryMarkers.length === 0 ? "<span>Brak odznak</span>"
                            : demon.masteryMarkers.map((id) => this.masteryBadgeMarkup(id)).join("")}
                    </div>
                    <div class="meta-mastery__cosmetics" role="group" aria-label="Aura profilowa">
                        <button type="button" data-cosmetic-id="none" class="${demon.equippedCosmeticId === undefined ? "is-selected" : ""}">BEZ AURY</button>
                        ${demon.unlockedCosmetics.map((id) => `<button type="button" data-cosmetic-id="${id}"
                            class="${demon.equippedCosmeticId === id ? "is-selected" : ""}">${this.cosmeticLabel(id)}</button>`).join("")}
                    </div>
                </section>
                <section class="meta-screen__paths" aria-label="Warianty Awakens">
                    ${(["gluttony", "abyss", "hellspawn"] as const).map((path) => `
                        <article class="meta-path">
                            <h2>${pathLabels[path]}</h2>
                            <button type="button" class="meta-variant meta-variant--default ${demon.loadout[path] === "infernal-rebirth" ? "is-equipped" : ""}"
                                data-equip-path="${path}" data-equip-id="infernal-rebirth">
                                <strong>Infernal Rebirth</strong><span>Bazowe Awakens · darmowe i zawsze dostępne</span>
                                <b>${demon.loadout[path] === "infernal-rebirth" ? "WYPOSAŻONO" : "WYPOSAŻ"}</b>
                            </button>
                            ${awakensVariantCatalog.filter((variant) => variant.path === path)
                                .map((variant) => this.variantMarkup(variant, state, selection.demonId)).join("")}
                        </article>
                    `).join("")}
                </section>
                <p class="meta-screen__status" role="status" aria-live="polite">${message || (!state.persistent ? "Profil działa tymczasowo — zapis jest niedostępny." : "Wybór zostanie użyty w następnym nowym runie.")}</p>
                <nav class="meta-screen__actions" aria-label="Akcje Kuźni">
                    <button type="button" data-meta-action="back">POWRÓT</button>
                    <button type="button" data-meta-action="requestReset" class="meta-screen__danger">RESET PROFILU</button>
                    <button type="button" data-meta-action="start" class="meta-screen__primary">ROZPOCZNIJ RUN</button>
                </nav>
            </main>
            <div class="meta-reset" role="dialog" aria-modal="true" aria-labelledby="meta-reset-title" ${confirmingReset ? "" : "hidden"}>
                <section>
                    <h2 id="meta-reset-title">ZRESETOWAĆ PROFIL META?</h2>
                    <p>Zakupy, Żar i postęp zostaną utracone. Ustawienia audio pozostaną bez zmian.</p>
                    <nav><button type="button" data-meta-action="cancelReset">ANULUJ</button>
                    <button type="button" data-meta-action="confirmReset" class="meta-screen__danger">POTWIERDŹ RESET</button></nav>
                </section>
            </div>
        `;
        const shell = this.root.querySelector<HTMLElement>(".meta-screen__shell")!;
        shell.inert = confirmingReset;
        this.bindActions();
    }

    public moveFocus(direction: -1 | 1): void {
        const buttons = [...this.root.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")]
            .filter((button) => !button.hidden && button.closest("[inert]") === null && button.getClientRects().length > 0);
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = index < 0 ? (direction > 0 ? 0 : buttons.length - 1)
            : (index + direction + buttons.length) % buttons.length;
        buttons[next]?.focus({ preventScroll: false });
    }

    public activateFocused(): void {
        const focused = document.activeElement;
        if (focused instanceof HTMLButtonElement && this.root.contains(focused)) focused.click();
        else this.moveFocus(1);
    }

    public focusResetCancel(): void {
        this.root.querySelector<HTMLButtonElement>('[data-meta-action="cancelReset"]')?.focus({ preventScroll: true });
    }

    public cycleResetFocus(direction: -1 | 1): void {
        const buttons = [...this.root.querySelectorAll<HTMLButtonElement>(".meta-reset button")];
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
        buttons[(index + direction + buttons.length) % buttons.length]?.focus({ preventScroll: true });
    }

    public destroy(): void {
        document.body.classList.remove("meta-screen-active");
        this.root.remove();
    }

    private variantMarkup(variant: AwakensVariantDefinition, state: MetaProfileControllerState, demonId: string): string {
        const demon = state.profile.demons[demonId]!;
        const purchased = demon.purchasedVariants.includes(variant.id);
        const equipped = demon.loadout[variant.path] === variant.id;
        const requirementMet = isVariantRequirementMet(state.profile, demonId, variant);
        const requirement = variant.tier === 1 ? "Pierwsze Awakens tej ścieżki" : "Pierwsze Ascendant tej ścieżki";
        const action = purchased
            ? `<button type="button" data-equip-path="${variant.path}" data-equip-id="${variant.id}" ${equipped ? "disabled" : ""}>${equipped ? "WYPOSAŻONO" : "WYPOSAŻ"}</button>`
            : `<button type="button" data-purchase-id="${variant.id}" ${!requirementMet || state.profile.ember.balance < variant.cost ? "disabled" : ""}>KUP · ${variant.cost}</button>`;
        return `<section class="meta-variant ${equipped ? "is-equipped" : ""}">
            <div><strong>${variant.name}</strong><span>Poziom ${variant.tier} · ${variant.mechanic}</span></div>
            <small>Cena: ${variant.cost} Żaru · ${requirement}${requirementMet ? " ✓" : " · zablokowane"}${purchased ? " · KUPIONO" : ""}</small>${action}
        </section>`;
    }

    private pactMarkup(id: PactId, state: MetaProfileControllerState): string {
        const names: Readonly<Record<PactId, string>> = {
            "broken-bastion": "Broken Bastion",
            "blood-price": "Blood Price",
            "unbroken-champion": "Unbroken Champion",
        };
        const unlocked = state.profile.unlockedPactRanks[id];
        const selected = state.profile.lastRunSelection.pactRanks[id];
        const view = createMetaPactView(id, unlocked, selected);
        return `<article class="meta-pact">
            <strong>${names[id]}</strong>
            <span>${view.effect}<small>${view.progress}</small></span>
            <div role="group" aria-label="Ranga ${names[id]}">
                ${Array.from({ length: unlocked + 1 }, (_, rank) => `<button type="button"
                    data-pact-id="${id}" data-pact-rank="${rank}" class="${selected === rank ? "is-selected" : ""}">${rank}</button>`).join("")}
            </div>
        </article>`;
    }

    private cosmeticLabel(id: AuraCosmeticId): string {
        if (id === "aura-gluttony") return "AURA SZKARŁATNA";
        if (id === "aura-abyss") return "AURA OTCHŁANI";
        if (id === "aura-hellspawn") return "AURA PIEKIELNA";
        return "AURA";
    }

    private contentLabel(id: string): string {
        return id.replaceAll("-", " ").toLocaleUpperCase("pl-PL");
    }

    private masteryBadgeMarkup(id: MasteryBadgeId): string {
        const threshold = id === "condemnation-3" ? 3 : id === "condemnation-6" ? 6 : 9;
        const icon = threshold === 3 ? "icon_hellfire_moat.png"
            : threshold === 6 ? "icon_infernal_pulse.png" : "icon_brand_of_ruin.png";
        return `<span class="meta-mastery__badge" aria-label="Odznaka Potępienia ${threshold}">
            <img src="/assets/ui/gate-upgrades/pixel-v1/${icon}" alt="" aria-hidden="true">
            <strong>POTĘPIENIE ${threshold}</strong></span>`;
    }

    private bindActions(): void {
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-purchase-id]")) {
            button.addEventListener("click", () => this.actions.purchase(button.dataset.purchaseId as AwakensVariantId));
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-equip-id]")) {
            button.addEventListener("click", () => this.actions.equip(
                button.dataset.equipPath as UpgradePath,
                button.dataset.equipId as AwakensVariantId,
            ));
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-pact-id]")) {
            button.addEventListener("click", () => this.actions.setPactRank(
                button.dataset.pactId as PactId,
                Number(button.dataset.pactRank),
            ));
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-cosmetic-id]")) {
            button.addEventListener("click", () => {
                const id = button.dataset.cosmeticId;
                this.actions.setCosmetic(id === "none" || !isAuraCosmeticId(id) ? undefined : id);
            });
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-meta-action]")) {
            const action = button.dataset.metaAction as "start" | "back" | "requestReset" | "cancelReset" | "confirmReset";
            button.addEventListener("click", this.actions[action]);
        }
    }
}
