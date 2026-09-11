import { startScreenArtPaths } from "./GameArt";
import { aboutGameParagraphs, helpIllustrations, howToPlaySlides } from "./StartScreenContent";
import { startScreenActions, type StartScreenAction, type StartScreenState } from "./StartScreenPolicy";

const actionLabels: Record<StartScreenAction, string> = {
    start: "BROŃ WRÓT",
    forge: "Kuźnia Lewiatana",
    trials: "Księga Prób",
    "how-to": "JAK GRAĆ",
    about: "O GRZE",
    credits: "TWÓRCY",
};

function getPublicAssetUrl(path: string): string {
    return `/${path}`;
}

export class StartScreenOverlay {
    private readonly root: HTMLDivElement;
    private readonly main: HTMLElement;
    private readonly credits: HTMLDivElement;
    private readonly portraitNotice: HTMLParagraphElement;
    private readonly actionButtons: Map<StartScreenAction, HTMLButtonElement>;
    private readonly returnButton: HTMLButtonElement;
    private readonly panel: HTMLElement;
    private readonly panelTitle: HTMLElement;
    private readonly creditsContent: HTMLElement;
    private readonly infoContent: HTMLElement;
    private readonly slideControls: HTMLElement;
    private readonly slideCounter: HTMLElement;
    private readonly previousButton: HTMLButtonElement;
    private readonly nextButton: HTMLButtonElement;
    private renderedContent = "";
    private swipe: { readonly id: number; readonly x: number; readonly y: number } | undefined;

    public constructor(
        parent: HTMLElement,
        onAction: (action: StartScreenAction) => void,
        onReturn: () => void,
        onSelectionChanged: (action: StartScreenAction) => void,
        onSlide: (direction: -1 | 1) => void,
    ) {
        this.root = document.createElement("div");
        this.root.className = "start-screen";
        this.root.style.setProperty(
            "--start-screen-background",
            `url("${getPublicAssetUrl(startScreenArtPaths.background)}")`,
        );
        this.root.innerHTML = `
            <div class="start-screen__background" aria-hidden="true"></div>
            <div class="start-screen__shade" aria-hidden="true"></div>
            <main class="start-screen__main" aria-labelledby="start-screen-title">
                <header class="start-screen__header">
                    <p class="start-screen__eyebrow">LUDZKOŚĆ NAJECHAŁA PIEKŁO.</p>
                    <h1 id="start-screen-title">HELL MUST SURVIVE</h1>
                    <p class="start-screen__tagline">Tym razem to ty jesteś potworem.</p>
                </header>
                <figure class="start-screen__leviathan">
                    <div class="start-screen__medallion"><div class="start-screen__leviathan-art" role="img" aria-label="Lewiatan"></div></div>
                    <figcaption>LEWIATAN<small>Obrońca Wrót Piekła</small></figcaption>
                </figure>
                <div class="start-screen__footer">
                    <section class="start-screen__controls" aria-labelledby="start-screen-controls-title">
                        <h2 id="start-screen-controls-title">WYBRANA KRUCJATA</h2>
                        <p class="start-screen__doctrine"></p>
                        <p class="start-screen__controls-label">STEROWANIE</p>
                        <p><strong>WASD / STRZAŁKI</strong><span>RUCH</span></p>
                        <p><strong>LEWY DRĄŻEK / D-PAD</strong><span>RUCH</span></p>
                        <p><strong>JOYSTICK DOTYKOWY</strong><span>MOBILE</span></p>
                        <p><strong>ESC / MENU</strong><span>PAUZA</span></p>
                        <p class="start-screen__automatic">ATAKI WYKONYWANE SĄ AUTOMATYCZNIE</p>
                    </section>
                    <nav class="start-screen__actions" aria-label="Menu główne">
                        ${startScreenActions.map((action) => `
                            <button class="start-screen__button ${action === "start" ? "start-screen__button--primary" : ""}"
                                type="button" data-start-action="${action}">${actionLabels[action]}</button>
                        `).join("")}
                        <p class="start-screen__portrait-notice" role="status" aria-live="polite" hidden>OBRÓĆ URZĄDZENIE DO LANDSCAPE</p>
                    </nav>
                </div>
            </main>
            <div class="start-screen__credits" role="dialog" aria-labelledby="start-screen-panel-title" hidden>
                <section class="start-screen__credits-panel">
                    <p class="start-screen__eyebrow">HELL MUST SURVIVE</p>
                    <h2 id="start-screen-panel-title">TWÓRCY</h2>
                    <div class="start-screen__credits-content">
                        <dl>
                            <div><dt>Twórca</dt><dd>Daniel Wyrzyński</dd></div>
                            <div><dt>Projekt i realizacja gry</dt><dd>Daniel Wyrzyński</dd></div>
                        </dl>
                        <p class="start-screen__technology">Stworzone przy użyciu TypeScript, Phaser 3 i Vite</p>
                    </div>
                    <div class="start-screen__info-content" tabindex="0" role="region" aria-label="Treść" hidden></div>
                    <nav class="start-screen__slide-controls" aria-label="Slajdy poradnika" hidden>
                        <button class="start-screen__button" type="button" data-slide="previous" aria-label="Poprzedni slajd">← POPRZEDNI</button>
                        <span class="start-screen__slide-counter" role="status" aria-live="polite" aria-atomic="true"></span>
                        <button class="start-screen__button" type="button" data-slide="next" aria-label="Następny slajd">NASTĘPNY →</button>
                    </nav>
                    <button class="start-screen__button start-screen__button--return" type="button">POWRÓT</button>
                </section>
            </div>
        `;
        this.main = this.root.querySelector<HTMLElement>(".start-screen__main")!;
        this.credits = this.root.querySelector<HTMLDivElement>(".start-screen__credits")!;
        this.portraitNotice = this.root.querySelector<HTMLParagraphElement>(".start-screen__portrait-notice")!;
        this.actionButtons = new Map(startScreenActions.map((action) => [
            action, this.root.querySelector<HTMLButtonElement>(`[data-start-action="${action}"]`)!,
        ]));
        this.returnButton = this.root.querySelector<HTMLButtonElement>(".start-screen__button--return")!;
        this.panel = this.root.querySelector<HTMLElement>(".start-screen__credits-panel")!;
        this.panelTitle = this.root.querySelector<HTMLElement>("#start-screen-panel-title")!;
        this.creditsContent = this.root.querySelector<HTMLElement>(".start-screen__credits-content")!;
        this.infoContent = this.root.querySelector<HTMLElement>(".start-screen__info-content")!;
        this.slideControls = this.root.querySelector<HTMLElement>(".start-screen__slide-controls")!;
        this.slideCounter = this.root.querySelector<HTMLElement>(".start-screen__slide-counter")!;
        this.previousButton = this.root.querySelector<HTMLButtonElement>('[data-slide="previous"]')!;
        this.nextButton = this.root.querySelector<HTMLButtonElement>('[data-slide="next"]')!;

        for (const [action, button] of this.actionButtons) {
            button.addEventListener("pointerenter", () => onSelectionChanged(action));
            button.addEventListener("focus", () => onSelectionChanged(action));
            button.addEventListener("click", () => onAction(action));
            button.addEventListener("keydown", (event) => activateButtonFromKeyboard(event, () => onAction(action)));
        }
        this.returnButton.addEventListener("click", onReturn);
        this.returnButton.addEventListener("keydown", (event) => activateButtonFromKeyboard(event, onReturn));
        for (const [button, direction] of [[this.previousButton, -1], [this.nextButton, 1]] as const) {
            button.addEventListener("click", () => onSlide(direction));
            button.addEventListener("keydown", (event) => activateButtonFromKeyboard(event, () => onSlide(direction)));
        }
        this.infoContent.addEventListener("pointerdown", (event) => {
            if (event.pointerType !== "touch" || !event.isPrimary || this.root.dataset.view !== "how-to") return;
            this.swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
            this.infoContent.setPointerCapture(event.pointerId);
        });
        this.infoContent.addEventListener("pointerup", (event) => {
            const swipe = this.swipe;
            this.swipe = undefined;
            if (swipe === undefined || swipe.id !== event.pointerId) return;
            const dx = event.clientX - swipe.x;
            const dy = event.clientY - swipe.y;
            if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) onSlide(dx < 0 ? 1 : -1);
        });
        this.infoContent.addEventListener("pointercancel", () => { this.swipe = undefined; });

        document.body.classList.add("start-screen-active");
        parent.append(this.root);
    }

    public render(state: StartScreenState): void {
        const mainActive = state.view === "main";
        const panelActive = state.view !== "main" && state.view !== "exiting";
        const infoActive = state.view === "how-to" || state.view === "about";
        const focused = document.activeElement;
        this.root.dataset.view = state.view;
        this.root.classList.toggle("is-exiting", state.view === "exiting");
        this.root.setAttribute("aria-busy", String(state.view === "exiting"));
        this.main.inert = !mainActive;
        this.main.setAttribute("aria-hidden", String(!mainActive));
        this.credits.hidden = !panelActive;
        this.credits.inert = !panelActive;
        this.credits.classList.toggle("start-screen__credits--info", infoActive);
        this.panel.classList.toggle("start-screen__info-panel", infoActive);
        this.creditsContent.hidden = state.view !== "credits";
        this.infoContent.hidden = !infoActive;
        this.slideControls.hidden = state.view !== "how-to";
        this.returnButton.disabled = !panelActive;
        this.previousButton.disabled = state.view !== "how-to" || state.helpSlide === 0;
        this.nextButton.disabled = state.view !== "how-to" || state.helpSlide === howToPlaySlides.length - 1;
        for (const [action, button] of this.actionButtons) {
            button.hidden = (action === "forge" || action === "trials") && !state.forgeAvailable;
            button.disabled = !mainActive || ((action === "forge" || action === "trials") && !state.forgeAvailable);
            button.classList.toggle("is-selected", mainActive && state.selectedAction === action);
        }
        if (state.view !== "main" && state.view !== "exiting") this.panelTitle.textContent = actionLabels[state.view];
        const contentKey = `${state.view}:${state.helpSlide}`;
        if (this.renderedContent !== contentKey) {
            this.renderedContent = contentKey;
            this.swipe = undefined;
            if (infoActive) {
                const slide = howToPlaySlides[state.helpSlide]!;
                const paragraphs = state.view === "how-to" ? slide.paragraphs : aboutGameParagraphs;
                const content: HTMLElement[] = [];
                if (state.view === "how-to") {
                    const title = document.createElement("h3");
                    title.textContent = slide.title;
                    content.push(title);
                    this.slideCounter.textContent = `${state.helpSlide + 1}/${howToPlaySlides.length}`;
                }
                for (const [paragraphIndex, text] of paragraphs.entries()) {
                    const paragraph = document.createElement("p");
                    paragraph.textContent = text;
                    content.push(paragraph);
                    if (state.view === "how-to") {
                        const illustrations = helpIllustrations[state.helpSlide]!;
                        const groups = [[0, 1, 10], [2, 3], [4, 5, 6, 7, 8], [9]];
                        const selected = state.helpSlide === 0
                            ? groups[paragraphIndex]!.map((index) => illustrations[index]!)
                            : paragraphIndex === 0 ? illustrations : [];
                        if (selected.length > 0) {
                            const gallery = document.createElement("div");
                            gallery.className = "start-screen__illustrations";
                            for (const illustration of selected) {
                                const figure = document.createElement("figure");
                                const art = document.createElement("div");
                                art.className = illustration.sprite ? "start-screen__portrait-art" : "start-screen__help-art";
                                art.style.backgroundImage = `url("${getPublicAssetUrl(illustration.path)}")`;
                                art.setAttribute("aria-hidden", "true");
                                const caption = document.createElement("figcaption");
                                caption.textContent = illustration.label;
                                figure.append(art, caption);
                                gallery.append(figure);
                            }
                            content.push(gallery);
                        }
                    }
                }
                this.infoContent.replaceChildren(...content);
                this.infoContent.scrollTop = 0;
            }
        }
        if (focused instanceof HTMLButtonElement && this.panel.contains(focused) && focused.disabled && panelActive) {
            (this.nextButton.disabled ? this.previousButton : this.nextButton).focus({ preventScroll: true });
        }
        this.portraitNotice.hidden = !state.portraitBlocked;
    }

    public focusSelected(action: StartScreenAction): void {
        this.actionButtons.get(action)!.focus({ preventScroll: true });
    }

    public focusReturn(): void {
        this.returnButton.focus({ preventScroll: true });
    }

    public setDoctrineDescription(text: string): void {
        this.root.querySelector<HTMLElement>(".start-screen__doctrine")!.textContent = text;
    }

    public movePanelSelection(direction: -1 | 1): void {
        const buttons: HTMLElement[] = [...this.panel.querySelectorAll<HTMLButtonElement>("button")]
            .filter((button) => !button.disabled && button.getClientRects().length > 0);
        if (!this.infoContent.hidden && this.infoContent.scrollHeight > this.infoContent.clientHeight) {
            buttons.unshift(this.infoContent);
            if (document.activeElement === this.infoContent) {
                const remaining = direction === -1 ? this.infoContent.scrollTop
                    : this.infoContent.scrollHeight - this.infoContent.clientHeight - this.infoContent.scrollTop;
                if (remaining > 1) {
                    this.infoContent.scrollTop += direction * this.infoContent.clientHeight * 0.7;
                    return;
                }
            }
        }
        const index = buttons.indexOf(document.activeElement as HTMLElement);
        buttons[(index + direction + buttons.length) % buttons.length]?.focus({ preventScroll: true });
    }

    public cyclePanelFocus(event: KeyboardEvent): void {
        const controls = [...document.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled), [tabindex='0']")]
            .filter((element) => (this.panel.contains(element) || element.closest(".music-control") !== null)
                && element.getClientRects().length > 0 && element.closest("[hidden], [inert]") === null);
        const index = controls.indexOf(document.activeElement as HTMLElement);
        const direction = event.shiftKey ? -1 : 1;
        event.preventDefault();
        const nextIndex = index === -1 ? (event.shiftKey ? controls.length - 1 : 0)
            : (index + direction + controls.length) % controls.length;
        controls[nextIndex]?.focus({ preventScroll: true });
    }

    public activatePanelSelection(): void {
        const focused = document.activeElement;
        if (focused instanceof HTMLButtonElement && this.panel.contains(focused)) focused.click();
    }

    public destroy(): void {
        document.body.classList.remove("start-screen-active");
        this.root.remove();
    }
}

function activateButtonFromKeyboard(event: KeyboardEvent, action: () => void): void {
    if (event.key !== "Enter" && event.key !== " ") {
        return;
    }
    event.preventDefault();
    if (!event.repeat) {
        action();
    }
}
