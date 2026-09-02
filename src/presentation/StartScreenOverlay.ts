import { startScreenArtPaths } from "./GameArt";
import type { StartScreenAction, StartScreenState } from "./StartScreenPolicy";

function getPublicAssetUrl(path: string): string {
    return `/${path}`;
}

export class StartScreenOverlay {
    private readonly root: HTMLDivElement;
    private readonly main: HTMLElement;
    private readonly credits: HTMLDivElement;
    private readonly portraitNotice: HTMLParagraphElement;
    private readonly startButton: HTMLButtonElement;
    private readonly creditsButton: HTMLButtonElement;
    private readonly returnButton: HTMLButtonElement;

    public constructor(
        parent: HTMLElement,
        onStart: () => void,
        onCredits: () => void,
        onReturn: () => void,
        onSelectionChanged: (action: StartScreenAction) => void,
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
                    <p class="start-screen__eyebrow">THE GATES AWAIT</p>
                    <h1 id="start-screen-title">HELL MUST SURVIVE</h1>
                </header>
                <div class="start-screen__footer">
                    <section class="start-screen__controls" aria-labelledby="start-screen-controls-title">
                        <h2 id="start-screen-controls-title">STEROWANIE</h2>
                        <p><strong>WASD / STRZAŁKI</strong><span>RUCH</span></p>
                        <p><strong>LEWY DRĄŻEK / D-PAD</strong><span>RUCH</span></p>
                        <p><strong>JOYSTICK DOTYKOWY</strong><span>MOBILE</span></p>
                        <p><strong>ESC / MENU</strong><span>PAUZA</span></p>
                        <p class="start-screen__automatic">ATAKI WYKONYWANE SĄ AUTOMATYCZNIE</p>
                    </section>
                    <nav class="start-screen__actions" aria-label="Menu główne">
                        <button class="start-screen__button start-screen__button--primary" type="button" data-start-action="start">START</button>
                        <button class="start-screen__button" type="button" data-start-action="credits">TWÓRCY</button>
                        <p class="start-screen__portrait-notice" role="status" aria-live="polite" hidden>OBRÓĆ URZĄDZENIE DO LANDSCAPE</p>
                    </nav>
                </div>
            </main>
            <div class="start-screen__credits" role="dialog" aria-modal="true" aria-labelledby="start-screen-credits-title" hidden>
                <section class="start-screen__credits-panel">
                    <p class="start-screen__eyebrow">HELL MUST SURVIVE</p>
                    <h2 id="start-screen-credits-title">TWÓRCY</h2>
                    <dl>
                        <div><dt>Twórca</dt><dd>Daniel Wyrzyński</dd></div>
                        <div><dt>Projekt i realizacja gry</dt><dd>Daniel Wyrzyński</dd></div>
                    </dl>
                    <p class="start-screen__technology">Stworzone przy użyciu TypeScript, Phaser 3 i Vite</p>
                    <button class="start-screen__button start-screen__button--return" type="button">POWRÓT</button>
                </section>
            </div>
        `;
        this.main = this.root.querySelector<HTMLElement>(".start-screen__main")!;
        this.credits = this.root.querySelector<HTMLDivElement>(".start-screen__credits")!;
        this.portraitNotice = this.root.querySelector<HTMLParagraphElement>(".start-screen__portrait-notice")!;
        this.startButton = this.root.querySelector<HTMLButtonElement>('[data-start-action="start"]')!;
        this.creditsButton = this.root.querySelector<HTMLButtonElement>('[data-start-action="credits"]')!;
        this.returnButton = this.root.querySelector<HTMLButtonElement>(".start-screen__button--return")!;

        this.startButton.addEventListener("pointerenter", () => onSelectionChanged("start"));
        this.startButton.addEventListener("focus", () => onSelectionChanged("start"));
        this.startButton.addEventListener("click", onStart);
        this.startButton.addEventListener("keydown", (event) => activateButtonFromKeyboard(event, onStart));
        this.creditsButton.addEventListener("pointerenter", () => onSelectionChanged("credits"));
        this.creditsButton.addEventListener("focus", () => onSelectionChanged("credits"));
        this.creditsButton.addEventListener("click", onCredits);
        this.creditsButton.addEventListener("keydown", (event) => activateButtonFromKeyboard(event, onCredits));
        this.returnButton.addEventListener("click", onReturn);
        this.returnButton.addEventListener("keydown", (event) => activateButtonFromKeyboard(event, onReturn));

        document.body.classList.add("start-screen-active");
        parent.append(this.root);
    }

    public render(state: StartScreenState): void {
        const mainActive = state.view === "main";
        const creditsActive = state.view === "credits";
        this.root.dataset.view = state.view;
        this.root.classList.toggle("is-exiting", state.view === "exiting");
        this.root.setAttribute("aria-busy", String(state.view === "exiting"));
        this.main.setAttribute("aria-hidden", String(creditsActive));
        this.credits.hidden = !creditsActive;
        this.startButton.disabled = !mainActive;
        this.creditsButton.disabled = !mainActive;
        this.returnButton.disabled = !creditsActive;
        this.startButton.classList.toggle("is-selected", mainActive && state.selectedAction === "start");
        this.creditsButton.classList.toggle("is-selected", mainActive && state.selectedAction === "credits");
        this.portraitNotice.hidden = !state.portraitBlocked;
    }

    public focusSelected(action: StartScreenAction): void {
        (action === "start" ? this.startButton : this.creditsButton).focus({ preventScroll: true });
    }

    public focusReturn(): void {
        this.returnButton.focus({ preventScroll: true });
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
