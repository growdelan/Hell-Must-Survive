import { getKnownSynergyRecipes } from "../progression/SynergyDiscovery";
import { synergyNames, type SynergyId } from "../progression/SynergyCatalog";
import { authorizeTrial, trialCatalog, trialIds, trialRevision, trialLockReason, normalizeTrialBook, type TrialSelection, type TrialId } from "../meta/TrialBook";
import { doctrineEmblems } from "./DoctrineEmblems";
import { doctrineIds, doctrines, type DoctrineId } from "../crusade/CrusadeDoctrines";
import { authorizeDoctrine, areDoctrinesUnlocked } from "../meta/DoctrineAccess";
import { pactIds, type AwakensVariantId, type PactId } from "../meta/MetaIdentifiers";
import type { MetaProfileControllerState } from "../meta/MetaProfileController";
import {
    awakensVariantCatalog,
    isVariantRequirementMet,
    type AwakensVariantDefinition,
} from "../meta/VariantCatalog";
import type { UpgradePath } from "../progression/Upgrades";
import { getPactDescription, createPactRunProfile } from "../meta/PactRules";
import { createMetaPactView } from "./MetaPactPresentation";
import { isAuraCosmeticId, type AuraCosmeticId, type MasteryBadgeId } from "../meta/Mastery";
import { leviathanTrophies } from "./LeviathanTrophy";
import { animateTrophyPreviews } from "./LeviathanTrophyPreview";

const paths = ["gluttony", "abyss", "hellspawn"] as const;
const forgeViews = { awakens: "Przebudzenia", pacts: "Pakty", mastery: "Mistrzostwo", trials: "Księga Prób" } as const;
type ForgeView = keyof typeof forgeViews;
const pathArt = { gluttony: "devouring-maw", abyss: "grasp-of-the-abyss", hellspawn: "broodmother" } as const;
const variantArt: Record<string, string> = {
    "second-heart": "living-carcass", "feeding-frenzy": "feast-of-flesh",
    "void-shelter": "eyes-of-the-deep", "event-horizon": "drag-them-below",
    "brood-bloom": "brood-within", "molting-brood": "parasitic-birth",
};

const pathLabels: Readonly<Record<UpgradePath, string>> = {
    gluttony: "Obżarstwo",
    abyss: "Otchłań",
    hellspawn: "Piekielny Pomiot",
};

export interface MetaOverlayActions {
    readonly setTrialTitle: (id?: TrialId) => void;
    readonly setTrial: (trial?: TrialSelection) => void;
    readonly purchase: (id: AwakensVariantId) => void;
    readonly equip: (path: UpgradePath, id: AwakensVariantId) => void;
    readonly setPactRank: (id: PactId, rank: number) => void;
    readonly setCosmetic: (id?: AuraCosmeticId) => void;
    readonly setDoctrine: (id: DoctrineId) => void;
    readonly start: () => void;
    readonly back: () => void;
    readonly requestReset: () => void;
    readonly cancelReset: () => void;
    readonly confirmReset: () => void;
}

export class MetaOverlay {
    private readonly root: HTMLDivElement;
    private view: ForgeView = "awakens";
    private path: UpgradePath = "gluttony";
    private previewTrophy: AuraCosmeticId | undefined;
    private stopPreviews: (() => void) | undefined;

    public constructor(parent: HTMLElement, private readonly actions: MetaOverlayActions, initialView: ForgeView = "awakens") {
        this.view = initialView;
        this.root = document.createElement("div");
        this.root.className = "meta-screen";
        parent.append(this.root);
        document.body.classList.add("meta-screen-active");
    }

    public render(state: MetaProfileControllerState, message = "", confirmingReset = false): void {
        this.stopPreviews?.();
        const focused = document.activeElement;
        const focusKey = focused instanceof HTMLButtonElement && this.root.contains(focused)
            ? focused.dataset.focusKey : undefined;
        const purchasedId = focused instanceof HTMLButtonElement ? focused.dataset.purchaseId : undefined;
        const scrollTop = this.root.scrollTop;
        const doctrinesOpen = this.root.querySelector<HTMLDetailsElement>(".meta-doctrines")?.open ?? false;
        const profile = state.profile;
        const selection = authorizeTrial(authorizeDoctrine(profile.lastRunSelection, profile), profile, getKnownSynergyRecipes());
        const demon = profile.demons[selection.demonId]!;
        this.previewTrophy ??= demon.equippedCosmeticId ?? "aura-gluttony";
        const previewTrophy = this.previewTrophy;
        const previewUnlocked = demon.unlockedCosmetics.includes(previewTrophy);
        const circleLabel = this.contentLabel(selection.circleId);
        const pactProfile = createPactRunProfile(profile.lastRunSelection.pactRanks);
        this.root.innerHTML = `
            <main class="meta-screen__shell" aria-labelledby="meta-title">
                <header class="meta-screen__header">
                    <div><p class="meta-eyebrow">HELL MUST SURVIVE · SANKTUARIUM</p><h1 id="meta-title">Kuźnia Lewiatana</h1></div>
                    <div class="meta-screen__ember"><img src="/assets/ui/gate-upgrades/pixel-v1/icon_soul_furnace.png" alt="">
                        <div><span>TWÓJ ŻAR</span><strong>${profile.ember.balance}</strong></div></div>
                </header>
                <div class="meta-screen__workspace">
                    <aside class="meta-demon" aria-label="Przygotowanie Lewiatana">
                        <p class="meta-eyebrow">${circleLabel}</p>
                        <div class="meta-demon__portrait">
                            <canvas width="320" height="440" data-trophy="${demon.equippedCosmeticId ?? "none"}" role="img" aria-label="Lewiatan · ${demon.equippedCosmeticId ? this.cosmeticLabel(demon.equippedCosmeticId) : "bez trofeum"}"></canvas>
                        </div>
                        <h2>Lewiatan</h2>${profile.trialBook?.equippedTitle ? `<p class="meta-demon__title">${trialCatalog[profile.trialBook.equippedTitle].name}</p>` : ""}<p class="meta-demon__subtitle">Głód, którego nie ugasi piekło.</p>
                        <div class="meta-demon__loadout" aria-label="Wyposażenie następnego runu">
                            ${paths.map((path) => `<div><img src="/assets/cards/${pathArt[path]}.png" alt="">
                                <span><small>${pathLabels[path]}</small><strong>${awakensVariantCatalog.find((variant) => variant.id === demon.loadout[path])?.name ?? "Infernal Rebirth"}</strong></span></div>`).join("")}
                        </div>
                        <div class="meta-demon__condemnation"><span>POTĘPIENIE <b>${pactProfile.condemnation} / 9</b></span>
                            <div class="meta-ranks" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i class="${i < pactProfile.condemnation ? "is-lit" : ""}"></i>`).join("")}</div>
                            <small>Żar z Paktami ×${pactProfile.estimatedEmberMultiplier.toFixed(2)}</small>
                        </div>
                    </aside>
                    <div class="meta-workbench">
                        <details class="meta-doctrines" ${doctrinesOpen ? "open" : ""}>
                            <summary>Doktryna · ${doctrines[selection.doctrine?.id ?? "baseline"].name}<span>Zmień krucjatę</span></summary>
                            <h2>Doktryna krucjaty</h2>
                            <p>${areDoctrinesUnlocked(profile) ? "Odblokowano doktryny. Żar i progresja są wspólne; rekordy osobne." : "Alternatywne doktryny odblokujesz po pierwszej wygranej podstawowej krucjaty."}</p>
                            <div>${doctrineIds.map(id => `<button type="button" data-doctrine="${id}"
                                aria-pressed="${(selection.doctrine?.id ?? "baseline") === id}"
                                ${id !== "baseline" && !areDoctrinesUnlocked(profile) ? "disabled" : ""}>
                                <img class="meta-doctrines__emblem" src="${doctrineEmblems[id]}" alt="" width="72" height="72"><strong>${doctrines[id].name}</strong><span>${doctrines[id].description}</span><span>${this.doctrineRecord(state, id)}</span></button>`).join("")}</div>
                        </details>
                        <nav class="meta-tabs" aria-label="Działy Kuźni">
                            ${Object.entries(forgeViews).map(([id, label], index) => `<button type="button" data-view="${id}"
                                aria-pressed="${this.view === id}" aria-controls="meta-content" class="${this.view === id ? "is-selected" : ""}"><small aria-hidden="true">0${index + 1}</small>${label}</button>`).join("")}
                        </nav>
                        <div id="meta-content" class="meta-content" data-view="${this.view}">
                            <section class="meta-trials" ${this.view === "trials" ? "" : "hidden"}>${this.renderTrials({ ...state, profile: { ...profile, lastRunSelection: selection } })}</section>
                            <section class="meta-awakens" aria-labelledby="meta-awakens-title" ${this.view === "awakens" ? "" : "hidden"}>
                                <header class="meta-section-heading"><p class="meta-eyebrow">UKSZTAŁTUJ SWÓJ GŁÓD</p><h2 id="meta-awakens-title">Jedna ścieżka. Trzy oblicza.</h2>
                                    <p>Wybierz ulepszenie dla każdej ścieżki. Bonus aktywuje pierwsze Awakens i działa do końca runu.</p></header>
                                <nav class="meta-path-picker" aria-label="Ścieżka Awakens">
                                    ${paths.map((path) => `<button type="button" data-path="${path}" aria-pressed="${this.path === path}"
                                        class="${this.path === path ? "is-selected" : ""}"><img src="/assets/cards/${pathArt[path]}.png" alt=""><span>${pathLabels[path]}</span></button>`).join("")}
                                </nav>
                                <div class="meta-screen__paths" data-path="${this.path}" aria-label="Warianty ${pathLabels[this.path]}">
                                    <article class="meta-variant ${demon.loadout[this.path] === "infernal-rebirth" ? "is-equipped" : ""}">
                                        <div class="meta-variant__art"><span class="meta-variant__tier">BAZOWE</span><img src="/assets/cards/${pathArt[this.path]}.png" alt=""></div>
                                        <div class="meta-variant__body"><h3>Infernal Rebirth</h3><p>Bazowe Awakens tej ścieżki. Darmowe i zawsze dostępne.</p>
                                            <small class="meta-variant__requirement">Twoje pierwotne przebudzenie.</small>
                                            <button type="button" data-equip-path="${this.path}" data-equip-id="infernal-rebirth" aria-pressed="${demon.loadout[this.path] === "infernal-rebirth"}">
                                                ${demon.loadout[this.path] === "infernal-rebirth" ? "✓ WYPOSAŻONO" : "WYPOSAŻ"}</button></div>
                                    </article>
                                    ${awakensVariantCatalog.filter((variant) => variant.path === this.path)
                                        .map((variant) => this.variantMarkup(variant, state, selection.demonId)).join("")}
                                </div>
                            </section>
                            <section class="meta-pacts" aria-labelledby="meta-pacts-title" ${this.view === "pacts" ? "" : "hidden"}>
                                <header class="meta-section-heading"><p class="meta-eyebrow">CENA WIĘKSZEGO ŻARU</p><h2 id="meta-pacts-title">Zawrzyj pakt z piekłem</h2><p>Dobrowolne utrudnienia. Wyższe Potępienie zwiększa nagrodę.</p></header>
                                <div class="meta-pacts__cards">${pactIds.map((id) => this.pactMarkup(id, state)).join("")}</div>
                            </section>
                            <section class="meta-mastery" aria-labelledby="meta-mastery-title" ${this.view === "mastery" ? "" : "hidden"}>
                                <header class="meta-section-heading"><p class="meta-eyebrow">ŚLAD TWOICH PODBOJÓW</p><h2 id="meta-mastery-title">Mistrzostwo Lewiatana</h2><p>Łączne osiągnięcia ze wszystkich doktryn. Każdy run zostawia ślad.</p></header>
                                <div class="meta-mastery__records"><div><strong>${demon.record.completions}</strong><span>Ukończone runy</span></div><div><strong>${demon.record.victories}</strong><span>Zwycięstwa</span></div><div><strong>${demon.record.highestWinningCondemnation}</strong><span>Rekord Potępienia</span></div></div>
                                <div class="meta-mastery__paths">${paths.map((path) => `<div><img src="/assets/cards/${pathArt[path]}.png" alt=""><strong>${pathLabels[path]}</strong><span>Awakens ${demon.paths[path].awakensActivations} · Ascendant ${demon.paths[path].ascendantActivations}</span></div>`).join("")}</div>
                                <h3>Trofea Potępienia</h3><div class="meta-mastery__badges" aria-label="Odznaki mistrzostwa">
                                    ${demon.masteryMarkers.length === 0 ? "<p>Zwyciężaj przy Potępieniu 3, 6 i 9, by zdobywać odznaki.</p>" : demon.masteryMarkers.map((id) => this.masteryBadgeMarkup(id)).join("")}
                                </div>
                                <section class="meta-trophy" aria-labelledby="meta-trophy-title">
                                    <div class="meta-trophy__content"><p class="meta-eyebrow">NAGRODA ZA ZWYCIĘSTWO</p><h3 id="meta-trophy-title">Korona Zdobywcy</h3>
                                        <p>Masywne rogi i kuta korona zmieniają sylwetkę Lewiatana. Trofeum nosisz od początku runu; nie zmienia statystyk.</p>
                                        <div class="meta-trophy__choices" role="group" aria-label="Podgląd odmiany korony">
                                            ${Object.entries(leviathanTrophies).map(([id, trophy]) => `<button type="button" data-preview-trophy="${id}" aria-pressed="${previewTrophy === id}" class="${previewTrophy === id ? "is-selected" : ""}"><span class="meta-trophy__sigil" aria-hidden="true"></span>${trophy.name.split(" · ")[1]}${previewTrophy === id ? '<small>PODGLĄD</small>' : ""}${demon.equippedCosmeticId === id ? '<span class="meta-trophy__equipped">✓ WYPOSAŻONO</span>' : ""}<small>${demon.unlockedCosmetics.includes(id as AuraCosmeticId) ? "ODBLOKOWANO" : "DO ZDOBYCIA"}</small></button>`).join("")}
                                        </div>
                                        <p class="meta-trophy__unlock">${previewUnlocked ? "Zdobyto za zwycięstwo" : "Do zdobycia: wygraj run"} z Ascendant ścieżki ${leviathanTrophies[previewTrophy].path}.</p>
                                        <div class="meta-mastery__cosmetics" role="group" aria-label="Wyposażenie trofeum">
                                            <button type="button" data-cosmetic-id="${previewTrophy}" ${previewUnlocked ? "" : "disabled"} aria-pressed="${demon.equippedCosmeticId === previewTrophy}">${!previewUnlocked ? "JESZCZE NIE ZDOBYTO" : demon.equippedCosmeticId === previewTrophy ? "✓ WYPOSAŻONO" : "WYPOSAŻ KORONĘ"}</button>
                                            <button type="button" data-cosmetic-id="none" aria-pressed="${demon.equippedCosmeticId === undefined}">BEZ TROFEUM</button>
                                        </div>
                                    </div>
                                    <div class="meta-trophy__preview">
                                        <div class="meta-demon__portrait"><canvas width="320" height="440" data-trophy="${previewTrophy}" data-comparison-preview role="img" aria-label="Podgląd: ${this.cosmeticLabel(previewTrophy)}"></canvas></div>
                                        <span class="meta-trophy__preview-status">${this.cosmeticLabel(previewTrophy)}</span>
                                        <button type="button" data-compare-trophy aria-pressed="false">POKAŻ BEZ TROFEUM</button>
                                        <small>Porównanie nie zmienia wyposażenia.</small>
                                    </div>
                                </section>
                                <section class="meta-profile-reset" aria-labelledby="meta-profile-reset-title">
                                    <div><h3 id="meta-profile-reset-title">Reset postępu</h3>
                                        <p>Usuwa Żar, zakupione warianty i osiągnięcia. Tej operacji nie można cofnąć.</p></div>
                                    <button type="button" data-meta-action="requestReset" class="meta-screen__danger">ZRESETUJ PROFIL</button>
                                </section>
                            </section>
                        </div>
                    </div>
                </div>
                <footer class="meta-screen__footer">
                    <p class="meta-screen__status" role="status" aria-live="polite">${message || selection.trialWarning || selection.doctrineWarning || (!state.persistent ? "Profil działa tymczasowo — zapis jest niedostępny." : "Wybór zostanie użyty w następnym nowym runie.")}</p>
                    <nav class="meta-screen__actions" aria-label="Akcje Kuźni"><button type="button" data-meta-action="back">← POWRÓT</button>
                        <button type="button" data-meta-action="start" class="meta-screen__primary">BROŃ WRÓT</button></nav>
                </footer>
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
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-doctrine]")) {
            button.addEventListener("click", () => this.actions.setDoctrine(button.dataset.doctrine as DoctrineId));
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-trial]")) {
            button.addEventListener("click", () => this.actions.setTrial(button.dataset.trial === "none" ? undefined
                : button.dataset.trial === "T01" ? { id: "T01", revision: trialRevision, synergyId: button.dataset.recipe as SynergyId }
                    : { id: button.dataset.trial as Exclude<TrialId, "T01">, revision: trialRevision }));
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-trial-title]")) {
            button.addEventListener("click", () => this.actions.setTrialTitle(button.dataset.trialTitle === "none" ? undefined : button.dataset.trialTitle as TrialId));
        }
        const shell = this.root.querySelector<HTMLElement>(".meta-screen__shell")!;
        shell.inert = confirmingReset;
        this.bindActions();
        this.stopPreviews = animateTrophyPreviews(this.root);
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("[data-preview-trophy]")) {
            button.addEventListener("click", () => {
                this.previewTrophy = button.dataset.previewTrophy as AuraCosmeticId;
                this.render(state, message, confirmingReset);
            });
        }
        this.root.querySelector<HTMLButtonElement>("[data-compare-trophy]")?.addEventListener("click", (event) => {
            const button = event.currentTarget as HTMLButtonElement;
            const before = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(before));
            button.textContent = before ? "POKAŻ Z TROFEUM" : "POKAŻ BEZ TROFEUM";
            const canvas = this.root.querySelector<HTMLCanvasElement>("[data-comparison-preview]")!;
            canvas.dataset.compare = before ? "before" : "after";
            this.root.querySelector<HTMLElement>(".meta-trophy__preview-status")!.textContent = before
                ? "Lewiatan bez trofeum" : this.cosmeticLabel(previewTrophy);
            canvas.setAttribute("aria-label", before ? "Lewiatan bez trofeum" : `Podgląd: ${this.cosmeticLabel(previewTrophy)}`);
        });
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("button")) {
            button.dataset.focusKey = JSON.stringify({ ...button.dataset });
        }
        if (focusKey !== undefined) {
            const buttons = [...this.root.querySelectorAll<HTMLButtonElement>("button")];
            const target = buttons.find((button) => button.dataset.focusKey === focusKey && !button.disabled && button.getClientRects().length > 0)
                ?? buttons.find((button) => purchasedId !== undefined && button.dataset.equipId === purchasedId && button.getClientRects().length > 0)
                ?? this.root.querySelector<HTMLButtonElement>(this.view === "mastery"
                    ? '[data-meta-action="requestReset"]' : `button[data-path="${this.path}"]`);
            if (target?.getClientRects().length) target.focus({ preventScroll: true });
        }
        this.root.scrollTop = scrollTop;
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("button[data-view]")) {
            button.addEventListener("click", () => {
                this.view = button.dataset.view as ForgeView;
                this.render(state, message, confirmingReset);
            });
        }
        for (const button of this.root.querySelectorAll<HTMLButtonElement>("button[data-path]")) {
            button.addEventListener("click", () => {
                this.path = button.dataset.path as UpgradePath;
                this.render(state, message, confirmingReset);
            });
        }
    }

    private renderTrials(state: MetaProfileControllerState): string {
        const book = normalizeTrialBook(state.profile.trialBook);
        return `<header class="meta-section-heading"><h2>Księga Prób</h2><p>Jeden cel na run. Odznaka i tytuł po formalnym zwycięstwie.</p></header>
            <button type="button" data-trial="none" aria-pressed="${state.profile.lastRunSelection.trial === undefined}">Bez próby</button>
            <div class="meta-trials__titles"><h3>Zdobyte tytuły</h3><button type="button" data-trial-title="none" aria-pressed="${book.equippedTitle === undefined}">Bez tytułu</button>
                ${book.completed.map(id => `<button type="button" data-trial-title="${id}" aria-pressed="${book.equippedTitle === id}">${trialCatalog[id].name}</button>`).join(" ")}</div>
            <div class="meta-trials__grid">${trialIds.map(id => {
                const reason = id === "T01" ? (getKnownSynergyRecipes().length === 0 ? "Najpierw poznaj pełną recepturę synergii." : undefined)
                    : trialLockReason({ id, revision: trialRevision }, state.profile.lastRunSelection, state.profile, []);
                return `<article><div class="meta-trials__description"><h3>${trialCatalog[id].name}</h3><p>${trialCatalog[id].condition}</p>${id === "T04" ? `<p>Zapisane ${book.paths.length}/3: ${book.paths.map(path => pathLabels[path]).join(", ") || "brak"}</p>` : ""}<p>Nagroda: tytuł i odznaka „${trialCatalog[id].name}”</p>
                    <p>${book.completed.includes(id) ? "✓ Odznaka zdobyta — ukończona, bez ponownej nagrody" : "Nieukończona"}</p>
                    ${reason ? `<p>${reason}</p>` : ""}</div>
                    <div class="meta-trials__actions">${id === "T01" ? getKnownSynergyRecipes().map(recipe => `<button type="button" data-trial="T01" data-recipe="${recipe}" aria-pressed="${state.profile.lastRunSelection.trial?.id === "T01" && state.profile.lastRunSelection.trial.synergyId === recipe}">${synergyNames[recipe]}</button>`).join(" ") : `<button type="button" data-trial="${id}" aria-pressed="${state.profile.lastRunSelection.trial?.id === id}" ${reason ? "disabled" : ""}>${state.profile.lastRunSelection.trial?.id === id ? "Wybrana" : "Wybierz"}</button>`}
                    </div></article>`;
            }).join("")}</div>`;
    }

    private doctrineRecord(state: MetaProfileControllerState, id: DoctrineId): string {
        const selection = state.profile.lastRunSelection;
        const key = `${selection.demonId}:${selection.circleId}:${selection.arenaId}`;
        const record = id === "baseline" ? state.profile.circleRecords[key] : state.profile.doctrineRecords?.[`${key}:${id}`];
        return `Runy ${record?.completions ?? 0} · Wygrane ${record?.victories ?? 0} · Potępienie ${record?.highestWinningCondemnation ?? 0}`;
    }

    public moveFocus(direction: -1 | 1): void {
        const buttons = [...this.root.querySelectorAll<HTMLElement>("button:not(:disabled), summary")]
            .filter((button) => !button.hidden && button.closest("[inert]") === null && button.getClientRects().length > 0);
        const index = buttons.indexOf(document.activeElement as HTMLElement);
        const next = index < 0 ? (direction > 0 ? 0 : buttons.length - 1)
            : (index + direction + buttons.length) % buttons.length;
        buttons[next]?.focus({ preventScroll: false });
    }

    public activateFocused(): void {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && focused.matches("button, summary") && this.root.contains(focused)) focused.click();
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
        this.stopPreviews?.();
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
            ? `<button type="button" data-equip-path="${variant.path}" data-equip-id="${variant.id}" aria-pressed="${equipped}">${equipped ? "✓ WYPOSAŻONO" : "WYPOSAŻ"}</button>`
            : `<button type="button" data-purchase-id="${variant.id}" ${!requirementMet || state.profile.ember.balance < variant.cost ? "disabled" : ""}>${!requirementMet ? "ZABLOKOWANE" : `KUP · ${variant.cost} ŻARU`}</button>`;
        const availability = purchased ? "W twojej kolekcji" : !requirementMet ? requirement
            : state.profile.ember.balance < variant.cost ? `Brakuje ${variant.cost - state.profile.ember.balance} Żaru` : "Gotowe do odblokowania";
        return `<article class="meta-variant ${equipped ? "is-equipped" : ""} ${!purchased && !requirementMet ? "is-locked" : ""}">
            <div class="meta-variant__art"><span class="meta-variant__tier">WARIANT ${variant.tier === 1 ? "I" : "II"}</span><img src="/assets/cards/${variantArt[variant.id]}.png" alt=""></div>
            <div class="meta-variant__body"><h3>${variant.name}</h3><p>${variant.mechanic}</p>
                <small class="meta-variant__requirement">${purchased ? "ODKRYTE" : `${variant.cost} ŻARU`}<span>${availability}</span></small>${action}</div>
        </article>`;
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
        const art = id === "broken-bastion" ? "demonic_battlements" : id === "blood-price" ? "flames_of_retaliation" : "brand_of_ruin";
        return `<article class="meta-pact ${unlocked === 0 ? "is-locked" : ""} ${selected > 0 ? "is-active" : ""}">
            <img src="/assets/ui/gate-upgrades/pixel-v1/icon_${art}.png" alt="">
            <h3>${names[id]}</h3>
            <p class="meta-pact__seal">${selected > 0 ? `✓ ZAWARTO · POTĘPIENIE +${selected}` : "PAKT NIEAKTYWNY"}</p>
            <span>${view.effect}<small>${view.progress}</small></span>
            <div role="group" aria-label="Ranga ${names[id]}">
                ${Array.from({ length: 4 }, (_, rank) => `<button type="button"
                    data-pact-id="${id}" data-pact-rank="${rank}" ${rank > unlocked ? "disabled" : ""} aria-pressed="${selected === rank}" aria-label="Ranga ${rank}${rank > unlocked ? " · zablokowana" : ""}: ${getPactDescription(id, rank)}" class="${selected === rank ? "is-selected" : ""}"><span>${rank}</span><small>${rank > unlocked ? "BLOKADA" : selected === rank ? "✓" : rank === 0 ? "WYŁ." : "WYBIERZ"}</small></button>`).join("")}
            </div>
        </article>`;
    }

    private cosmeticLabel(id: AuraCosmeticId): string {
        return leviathanTrophies[id].name;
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
