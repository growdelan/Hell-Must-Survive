import type { ProceduralAudioController } from "./ProceduralAudio";

export const musicVolume = 0.05;
export const musicTrackPath = "/assets/audio/music/ash-crown-march-loop.mp3";

const musicEnabledStorageKey = "hell-must-survive:music-enabled";
const musicVolumeStorageKey = "hell-must-survive:music-volume";
const musicControlAnchor = { x: 1260, y: 704 } as const;
const gameWidth = 1280;
const gameHeight = 720;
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
): () => void {
    const root = documentTarget.createElement("div");
    const canvas = documentTarget.querySelector("#game canvas");
    root.className = "music-control";
    root.innerHTML = `
        <button class="music-control__button" type="button" aria-controls="music-control-panel">
            <svg class="music-control__icon" viewBox="0 0 32 32" aria-hidden="true">
                <path class="music-control__speaker" d="M5 13h5l7-6v18l-7-6H5z" />
                <path class="music-control__wave music-control__wave--inner" d="M21 12c2 2 2 6 0 8" />
                <path class="music-control__wave music-control__wave--outer" d="M24 9c4 4 4 10 0 14" />
                <path class="music-control__slash" d="M7 6l19 20" />
            </svg>
            <span class="music-control__copy">
                <span class="music-control__label">AUDIO</span>
                <span class="music-control__state"></span>
            </span>
            <span class="music-control__value"></span>
        </button>
        <section class="music-control__panel" id="music-control-panel" aria-label="Ustawienia audio" hidden>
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
            <span class="music-control__hint">Skrót: M</span>
        </section>
    `;
    const button = root.querySelector<HTMLButtonElement>(".music-control__button")!;
    const panel = root.querySelector<HTMLElement>(".music-control__panel")!;
    const stateText = root.querySelector<HTMLElement>(".music-control__state")!;
    const valueText = root.querySelector<HTMLElement>(".music-control__value")!;
    const musicPanelValue = root.querySelector<HTMLOutputElement>(".music-control__panel-value--music")!;
    const musicRange = root.querySelector<HTMLInputElement>(".music-control__range--music")!;
    const musicMuteButton = root.querySelector<HTMLButtonElement>(".music-control__mute--music")!;
    const sfxPanelValue = root.querySelector<HTMLOutputElement>(".music-control__panel-value--sfx")!;
    const sfxRange = root.querySelector<HTMLInputElement>(".music-control__range--sfx")!;
    const sfxMuteButton = root.querySelector<HTMLButtonElement>(".music-control__mute--sfx")!;
    let panelOpen = false;

    const refresh = (): void => {
        const musicEnabled = musicController.isEnabled();
        const sfxEnabled = sfxController.isEnabled();
        const musicPercent = Math.round(musicController.getVolume() * 100);
        const sfxPercent = Math.round(sfxController.getVolume() * 100);
        root.dataset.musicState = musicEnabled ? "playing" : "muted";
        root.dataset.sfxState = sfxEnabled ? "playing" : "muted";
        root.dataset.audioState = musicEnabled || sfxEnabled ? "playing" : "muted";
        stateText.textContent = `MUZYKA ${musicEnabled ? "WŁ." : "WYŁ."} · SFX ${sfxEnabled ? "WŁ." : "WYŁ."}`;
        valueText.textContent = `${musicPercent}% / ${sfxPercent}%`;
        musicPanelValue.textContent = `${musicPercent}%`;
        musicRange.value = String(musicPercent);
        musicMuteButton.textContent = musicEnabled ? "WYŁĄCZ MUZYKĘ" : "WŁĄCZ MUZYKĘ";
        musicMuteButton.setAttribute("aria-pressed", String(!musicEnabled));
        sfxPanelValue.textContent = `${sfxPercent}%`;
        sfxRange.value = String(sfxPercent);
        sfxMuteButton.textContent = sfxEnabled ? "WYŁĄCZ EFEKTY" : "WŁĄCZ EFEKTY";
        sfxMuteButton.setAttribute("aria-pressed", String(!sfxEnabled));
        button.setAttribute("aria-label", `${panelOpen ? "Zamknij" : "Otwórz"} ustawienia audio. Muzyka ${musicEnabled ? "włączona" : "wyłączona"}, ${musicPercent}%. Efekty ${sfxEnabled ? "włączone" : "wyłączone"}, ${sfxPercent}%.`);
        button.title = "Ustawienia audio";
    };
    const setPanelOpen = (open: boolean): void => {
        panelOpen = open;
        panel.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
        refresh();
        if (!open && root.contains(documentTarget.activeElement)) button.focus();
    };
    const updatePosition = (): void => {
        if (canvas === null) {
            return;
        }
        const bounds = canvas.getBoundingClientRect();
        const scaleX = bounds.width / gameWidth;
        const scaleY = bounds.height / gameHeight;
        const scale = Math.max(0.72, Math.min(1.2, Math.min(scaleX, scaleY)));
        root.style.left = `${bounds.left + musicControlAnchor.x * scaleX}px`;
        root.style.top = `${bounds.top + musicControlAnchor.y * scaleY}px`;
        root.style.setProperty("--music-control-scale", String(scale));
    };
    const canvasResizeObserver = canvas !== null && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updatePosition)
        : undefined;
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
            setPanelOpen(false);
            button.focus();
        }
    };
    const handleControlKeyDown = (event: KeyboardEvent): void => {
        const key = event.key.toLowerCase();
        const opensPanel = event.target === button && (event.key === "Enter" || event.key === " ");
        if (!panelOpen && !opensPanel && key !== "m") {
            return;
        }
        event.stopPropagation();
        if (!event.repeat && key === "m") {
            event.preventDefault();
            toggleFromGesture();
        } else if (event.key === "Escape" && panelOpen) {
            event.preventDefault();
            setPanelOpen(false);
            button.focus();
        }
    };

    button.addEventListener("click", handleButtonClick);
    musicMuteButton.addEventListener("click", handleMusicMuteClick);
    musicRange.addEventListener("input", handleMusicVolumeInput);
    sfxMuteButton.addEventListener("click", handleSfxMuteClick);
    sfxRange.addEventListener("input", handleSfxVolumeInput);
    root.addEventListener("keydown", handleControlKeyDown);
    shortcutTarget.addEventListener("keydown", handleShortcut);
    shortcutTarget.addEventListener("resize", updatePosition);
    if (canvas !== null) canvasResizeObserver?.observe(canvas);
    setPanelOpen(false);
    refresh();
    documentTarget.body.append(root);
    updatePosition();

    return () => {
        button.removeEventListener("click", handleButtonClick);
        musicMuteButton.removeEventListener("click", handleMusicMuteClick);
        musicRange.removeEventListener("input", handleMusicVolumeInput);
        sfxMuteButton.removeEventListener("click", handleSfxMuteClick);
        sfxRange.removeEventListener("input", handleSfxVolumeInput);
        root.removeEventListener("keydown", handleControlKeyDown);
        shortcutTarget.removeEventListener("keydown", handleShortcut);
        shortcutTarget.removeEventListener("resize", updatePosition);
        canvasResizeObserver?.disconnect();
        root.remove();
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
