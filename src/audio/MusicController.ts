import { languagePreference } from "../i18n/Language";
import type { ProceduralAudioController } from "./ProceduralAudio";

export const musicVolume = 0.05;
export const musicTrackPath = "/assets/audio/music/ash-crown-march-loop.mp3";

const musicEnabledStorageKey = "hell-must-survive:music-enabled";
const musicVolumeStorageKey = "hell-must-survive:music-volume";
const minimumMusicVolume = 0.01;

interface MusicAudio {
    loop: boolean;
    paused: boolean;
    preload: string;
    src: string;
    volume: number;
    pause(): void;
    play(): Promise<void>;
}

interface MusicStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

interface MusicUnlockTarget {
    addEventListener(type: "keydown" | "pointerdown", listener: EventListener): void;
    removeEventListener(type: "keydown" | "pointerdown", listener: EventListener): void;
}

export class MusicController {
    private enabled: boolean;
    private volume: number;
    private unlocked = false;
    private runStarted = false;
    private destroyed = false;

    public constructor(
        private readonly unlockTarget: MusicUnlockTarget,
        private readonly audio: MusicAudio = new Audio(),
        private readonly storage: MusicStorage | undefined = resolveStorage(),
    ) {
        this.audio.loop = true;
        this.audio.preload = "none";
        this.volume = this.readVolume();
        this.audio.volume = this.volume;
        this.enabled = this.readEnabled();
        if (this.enabled) {
            this.prepareAudio();
        }
        unlockTarget.addEventListener("pointerdown", this.unlock);
        unlockTarget.addEventListener("keydown", this.unlock);
    }

    public isEnabled(): boolean {
        return this.enabled;
    }

    public getVolume(): number {
        return this.volume;
    }

    public toggle(): boolean {
        this.setEnabled(!this.enabled);
        return this.enabled;
    }

    public toggleFromUserGesture(): boolean {
        this.unlocked = true;
        return this.toggle();
    }

    public unlockFromUserGesture(): void {
        if (this.destroyed) {
            return;
        }
        this.unlocked = true;
        this.tryPlay();
    }

    public startFromUserGesture(): void {
        this.runStarted = true;
        this.unlockFromUserGesture();
    }

    public setEnabled(enabled: boolean): void {
        if (this.destroyed || enabled === this.enabled) {
            return;
        }
        this.enabled = enabled;
        try {
            this.storage?.setItem(musicEnabledStorageKey, String(enabled));
        } catch {
            // Ustawienie nadal działa w bieżącej sesji, gdy pamięć przeglądarki jest niedostępna.
        }
        if (enabled) {
            this.prepareAudio();
            this.tryPlay();
        } else {
            this.audio.pause();
        }
    }

    public setVolume(volume: number): void {
        if (this.destroyed) {
            return;
        }
        this.volume = clampVolume(volume);
        this.audio.volume = this.volume;
        try {
            this.storage?.setItem(musicVolumeStorageKey, String(this.volume));
        } catch {
            // Poziom nadal działa w bieżącej sesji, gdy pamięć przeglądarki jest niedostępna.
        }
    }

    public destroy(): void {
        if (this.destroyed) {
            return;
        }
        this.destroyed = true;
        this.audio.pause();
        this.unlockTarget.removeEventListener("pointerdown", this.unlock);
        this.unlockTarget.removeEventListener("keydown", this.unlock);
    }

    private readEnabled(): boolean {
        try {
            return this.storage?.getItem(musicEnabledStorageKey) !== "false";
        } catch {
            return true;
        }
    }

    private readVolume(): number {
        try {
            const storedVolume = this.storage?.getItem(musicVolumeStorageKey);
            return storedVolume === null || storedVolume === undefined
                ? musicVolume
                : clampVolume(Number(storedVolume));
        } catch {
            return musicVolume;
        }
    }

    private readonly unlock = (event: Event): void => {
        if (isMusicToggleGesture(event)) {
            return;
        }
        this.unlocked = true;
        this.tryPlay();
    };

    private prepareAudio(): void {
        this.audio.preload = "auto";
        if (this.audio.src.length === 0) {
            this.audio.src = musicTrackPath;
        }
    }

    private tryPlay(): void {
        if (this.destroyed || !this.runStarted || !this.unlocked || !this.enabled || !this.audio.paused) {
            return;
        }
        void this.audio.play().catch(() => undefined);
    }
}

export function mountAudioControls(
    musicController: MusicController,
    sfxController: ProceduralAudioController,
    documentTarget: Document = document,
    shortcutTarget: Window = window,
    onOpenChange: (open: boolean) => void = () => undefined,
): { close(): void; destroy(): void } {
    const root = documentTarget.createElement("div");
    root.className = "settings-control";
    root.innerHTML = `
        <button class="settings-control__button" type="button" aria-label="Otwórz ustawienia" aria-controls="settings-menu" aria-haspopup="dialog">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
                <path d="m9 3-.6 2.2-1.5.9-2.2-.6-3 5.2L3.3 12l-1.6 1.3 3 5.2 2.2-.6 1.5.9L9 21h6l.6-2.2 1.5-.9 2.2.6 3-5.2-1.6-1.3 1.6-1.3-3-5.2-2.2.6-1.5-.9L15 3z" />
                <circle cx="12" cy="12" r="3.5" />
            </svg>
        </button>
        <dialog class="settings-menu" id="settings-menu" aria-labelledby="settings-title">
            <header class="settings-menu__header">
                <span>HELL MUST SURVIVE</span>
                <h2 id="settings-title">Ustawienia</h2>
            </header>
            <div class="settings-menu__tabs" role="tablist" aria-label="Ustawienia">
                <button id="settings-audio-tab" type="button" role="tab" aria-selected="true" aria-controls="settings-audio-panel">Dźwięk i ekran</button>
                <button id="settings-language-tab" type="button" role="tab" aria-selected="false" aria-controls="settings-language-panel" tabindex="-1">Języki</button>
            </div>
            <section id="settings-audio-panel" role="tabpanel" aria-labelledby="settings-audio-tab">
            <div class="settings-menu__audio">
                <div class="music-control__group">
                    <div class="music-control__panel-heading">
                        <span>GŁOŚNOŚĆ MUZYKI</span>
                        <output class="music-control__panel-value music-control__panel-value--music" for="music-volume"></output>
                    </div>
                    <input class="music-control__range music-control__range--music" id="music-volume" type="range" min="1" max="100" step="1" aria-label="Głośność muzyki">
                    <button class="music-control__mute music-control__mute--music" type="button" data-music-toggle></button>
                </div>
                <div class="music-control__group music-control__group--sfx">
                    <div class="music-control__panel-heading">
                        <span>GŁOŚNOŚĆ EFEKTÓW</span>
                        <output class="music-control__panel-value music-control__panel-value--sfx" for="sfx-volume"></output>
                    </div>
                    <input class="music-control__range music-control__range--sfx" id="sfx-volume" type="range" min="1" max="100" step="1" aria-label="Głośność efektów">
                    <button class="music-control__mute music-control__mute--sfx" type="button" data-sfx-toggle></button>
                </div>
            </div>
            <div class="settings-menu__fullscreen"></div>
            </section>
            <section id="settings-language-panel" class="settings-menu__languages" role="tabpanel" aria-labelledby="settings-language-tab" hidden>
                <h3>Język gry</h3>
                <div class="settings-menu__language-options" role="group" aria-label="Język gry">
                    <button class="settings-language--en" type="button" lang="en" data-no-localize aria-pressed="false">English</button>
                    <button class="settings-language--pl" type="button" lang="pl" data-no-localize aria-pressed="false">Polski</button>
                </div>
                <p>Zmiana działa od razu. Wybór zapisuje się na tym urządzeniu.</p>
                <p class="settings-menu__language-status" role="status" hidden></p>
            </section>
            <footer class="settings-menu__footer">
                <span>M · muzyka &nbsp; ESC · zamknij</span>
                <button class="settings-menu__close" type="button">Zamknij ustawienia</button>
            </footer>
        </dialog>
    `;
    const button = root.querySelector<HTMLButtonElement>(".settings-control__button")!;
    const panel = root.querySelector<HTMLDialogElement>(".settings-menu")!;
    const closeButton = root.querySelector<HTMLButtonElement>(".settings-menu__close")!;
    const musicPanelValue = root.querySelector<HTMLOutputElement>(".music-control__panel-value--music")!;
    const musicRange = root.querySelector<HTMLInputElement>(".music-control__range--music")!;
    const musicMuteButton = root.querySelector<HTMLButtonElement>(".music-control__mute--music")!;
    const sfxPanelValue = root.querySelector<HTMLOutputElement>(".music-control__panel-value--sfx")!;
    const sfxRange = root.querySelector<HTMLInputElement>(".music-control__range--sfx")!;
    const sfxMuteButton = root.querySelector<HTMLButtonElement>(".music-control__mute--sfx")!;
    const audioTab = root.querySelector<HTMLButtonElement>("#settings-audio-tab")!;
    const languageTab = root.querySelector<HTMLButtonElement>("#settings-language-tab")!;
    const audioPanel = root.querySelector<HTMLElement>("#settings-audio-panel")!;
    const languagePanel = root.querySelector<HTMLElement>("#settings-language-panel")!;
    const englishButton = root.querySelector<HTMLButtonElement>(".settings-language--en")!;
    const polishButton = root.querySelector<HTMLButtonElement>(".settings-language--pl")!;
    const languageStatus = root.querySelector<HTMLElement>(".settings-menu__language-status")!;
    let panelOpen = false;
    const selectTab = (languages: boolean): void => {
        audioPanel.hidden = languages;
        languagePanel.hidden = !languages;
        audioTab.setAttribute("aria-selected", String(!languages));
        languageTab.setAttribute("aria-selected", String(languages));
        audioTab.tabIndex = languages ? -1 : 0;
        languageTab.tabIndex = languages ? 0 : -1;
    };
    const showAudio = (): void => selectTab(false);
    const showLanguages = (): void => selectTab(true);
    const refreshLanguage = (): void => {
        englishButton.setAttribute("aria-pressed", String(languagePreference.get() === "en"));
        polishButton.setAttribute("aria-pressed", String(languagePreference.get() === "pl"));
    };
    const selectLanguage = (language: "en" | "pl"): void => {
        const saved = languagePreference.set(language);
        languageStatus.hidden = saved;
        languageStatus.textContent = saved ? "" : "Nie udało się zapisać języka. Wybór działa do zamknięcia strony.";
    };
    const selectEnglish = (): void => selectLanguage("en");
    const selectPolish = (): void => selectLanguage("pl");
    audioTab.addEventListener("click", showAudio);
    languageTab.addEventListener("click", showLanguages);
    englishButton.addEventListener("click", selectEnglish);
    polishButton.addEventListener("click", selectPolish);
    const unsubscribeLanguage = languagePreference.subscribe(refreshLanguage);
    refreshLanguage();

    const refresh = (): void => {
        const musicEnabled = musicController.isEnabled();
        const sfxEnabled = sfxController.isEnabled();
        const musicPercent = Math.round(musicController.getVolume() * 100);
        const sfxPercent = Math.round(sfxController.getVolume() * 100);
        root.dataset.musicState = musicEnabled ? "playing" : "muted";
        root.dataset.sfxState = sfxEnabled ? "playing" : "muted";
        root.dataset.audioState = musicEnabled || sfxEnabled ? "playing" : "muted";
        musicPanelValue.textContent = `${musicPercent}%`;
        musicRange.value = String(musicPercent);
        musicMuteButton.textContent = musicEnabled ? "WYŁĄCZ MUZYKĘ" : "WŁĄCZ MUZYKĘ";
        musicMuteButton.setAttribute("aria-pressed", String(!musicEnabled));
        sfxPanelValue.textContent = `${sfxPercent}%`;
        sfxRange.value = String(sfxPercent);
        sfxMuteButton.textContent = sfxEnabled ? "WYŁĄCZ EFEKTY" : "WŁĄCZ EFEKTY";
        sfxMuteButton.setAttribute("aria-pressed", String(!sfxEnabled));
        button.setAttribute("aria-expanded", String(panelOpen));
        button.title = "Ustawienia";
    };
    const setPanelOpen = (open: boolean): void => {
        if (panelOpen === open) return;
        panelOpen = open;
        if (open) {
            panel.showModal();
            onOpenChange(true);
            closeButton.focus();
        } else {
            panel.close();
            onOpenChange(false);
            button.focus({ preventScroll: true });
        }
        refresh();
    };
    const close = (): void => setPanelOpen(false);
    const handleCancel = (event: Event): void => {
        event.preventDefault();
        close();
    };
    const handleDialogClose = (): void => { if (!panel.open) close(); };
    const handleFullscreenChange = (): void => {
        if (!panelOpen || !panel.open) return;
        const focused = documentTarget.activeElement as HTMLElement | null;
        // Fullscreen zmienia kolejność top layer. Ponownie wynosimy dialog bez zdejmowania pauzy.
        panel.close();
        panel.showModal();
        (focused && panel.contains(focused) ? focused : closeButton).focus({ preventScroll: true });
    };
    const toggleFromGesture = (): void => {
        musicController.toggleFromUserGesture();
        refresh();
    };
    const handleButtonClick = (): void => {
        if (!panelOpen) {
            musicController.unlockFromUserGesture();
        }
        setPanelOpen(!panelOpen);
    };
    const handleMusicMuteClick = (): void => toggleFromGesture();
    const handleMusicVolumeInput = (): void => {
        musicController.setVolume(Number(musicRange.value) / 100);
        refresh();
    };
    const handleSfxMuteClick = (): void => {
        sfxController.toggle();
        refresh();
    };
    const handleSfxVolumeInput = (): void => {
        sfxController.setVolume(Number(sfxRange.value) / 100);
        refresh();
    };
    const handleShortcut = (event: KeyboardEvent): void => {
        if (!event.repeat && event.key.toLowerCase() === "m") {
            event.preventDefault();
            toggleFromGesture();
        } else if (event.key === "Escape" && panelOpen) {
            event.preventDefault();
            close();
        }
    };
    const handleControlKeyDown = (event: KeyboardEvent): void => {
        const key = event.key.toLowerCase();
        const opensPanel = event.target === button && (event.key === "Enter" || event.key === " ");
        if (!panelOpen && !opensPanel && key !== "m") {
            return;
        }
        event.stopPropagation();
        if (panelOpen && event.key === "Tab") {
            const controls = [...panel.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)")]
                .filter(control => control.tabIndex !== -1 && !control.closest("[hidden]"));
            const index = controls.indexOf(documentTarget.activeElement as HTMLElement);
            const next = (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
            event.preventDefault();
            controls[next]?.focus();
        } else if ((event.target === audioTab || event.target === languageTab)
            && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            const languages = event.key === "End" || (event.key !== "Home" && event.target === audioTab);
            selectTab(languages);
            (languages ? languageTab : audioTab).focus();
        } else if (!event.repeat && key === "m") {
            event.preventDefault();
            toggleFromGesture();
        } else if (event.key === "Escape" && panelOpen) {
            event.preventDefault();
            close();
        }
    };

    button.addEventListener("click", handleButtonClick);
    closeButton.addEventListener("click", close);
    panel.addEventListener("cancel", handleCancel);
    panel.addEventListener("close", handleDialogClose);
    documentTarget.addEventListener("fullscreenchange", handleFullscreenChange);
    documentTarget.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    musicMuteButton.addEventListener("click", handleMusicMuteClick);
    musicRange.addEventListener("input", handleMusicVolumeInput);
    sfxMuteButton.addEventListener("click", handleSfxMuteClick);
    sfxRange.addEventListener("input", handleSfxVolumeInput);
    root.addEventListener("keydown", handleControlKeyDown);
    shortcutTarget.addEventListener("keydown", handleShortcut);
    refresh();
    documentTarget.body.append(root);

    return {
        close,
        destroy: () => {
            close();
            unsubscribeLanguage();
            audioTab.removeEventListener("click", showAudio);
            languageTab.removeEventListener("click", showLanguages);
            englishButton.removeEventListener("click", selectEnglish);
            polishButton.removeEventListener("click", selectPolish);
            closeButton.removeEventListener("click", close);
            panel.removeEventListener("cancel", handleCancel);
            panel.removeEventListener("close", handleDialogClose);
            documentTarget.removeEventListener("fullscreenchange", handleFullscreenChange);
            documentTarget.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
            button.removeEventListener("click", handleButtonClick);
            musicMuteButton.removeEventListener("click", handleMusicMuteClick);
            musicRange.removeEventListener("input", handleMusicVolumeInput);
            sfxMuteButton.removeEventListener("click", handleSfxMuteClick);
            sfxRange.removeEventListener("input", handleSfxVolumeInput);
            root.removeEventListener("keydown", handleControlKeyDown);
            shortcutTarget.removeEventListener("keydown", handleShortcut);
            root.remove();
        },
    };
}

function clampVolume(volume: number): number {
    return Number.isFinite(volume) ? Math.min(1, Math.max(minimumMusicVolume, volume)) : musicVolume;
}

function isMusicToggleGesture(event: Event): boolean {
    const target = event.target as { closest?: (selector: string) => unknown | null } | null;
    if (event.type === "keydown") {
        return (event as KeyboardEvent).key?.toLowerCase() === "m"
            || target?.closest?.("[data-music-toggle]") != null;
    }
    return event.type === "pointerdown" && target?.closest?.("[data-music-toggle]") != null;
}

function resolveStorage(): MusicStorage | undefined {
    try {
        return window.localStorage;
    } catch {
        return undefined;
    }
}
