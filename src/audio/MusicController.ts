export const musicVolume = 0.05;
export const musicTrackPath = "/assets/audio/music/ash-crown-march.mp3";

const musicEnabledStorageKey = "hell-must-survive:music-enabled";
const musicToggleAnchor = { x: 1248, y: 668 } as const;
const gameWidth = 1280;
const gameHeight = 720;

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
    private unlocked = false;
    private destroyed = false;

    public constructor(
        private readonly unlockTarget: MusicUnlockTarget,
        private readonly audio: MusicAudio = new Audio(),
        private readonly storage: MusicStorage | undefined = resolveStorage(),
    ) {
        this.audio.loop = true;
        this.audio.preload = "none";
        this.audio.volume = musicVolume;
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

    public toggle(): boolean {
        this.setEnabled(!this.enabled);
        return this.enabled;
    }

    public toggleFromUserGesture(): boolean {
        this.unlocked = true;
        return this.toggle();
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
        if (this.destroyed || !this.unlocked || !this.enabled || !this.audio.paused) {
            return;
        }
        void this.audio.play().catch(() => undefined);
    }
}

export function mountMusicToggle(
    controller: MusicController,
    documentTarget: Document = document,
    shortcutTarget: Window = window,
): () => void {
    const button = documentTarget.createElement("button");
    const canvas = documentTarget.querySelector("#game canvas");
    button.className = "music-toggle";
    button.dataset.musicToggle = "";
    button.type = "button";
    button.innerHTML = `
        <svg viewBox="0 0 32 32" aria-hidden="true">
            <path class="music-toggle__speaker" d="M5 13h5l7-6v18l-7-6H5z" />
            <path class="music-toggle__wave music-toggle__wave--inner" d="M21 12c2 2 2 6 0 8" />
            <path class="music-toggle__wave music-toggle__wave--outer" d="M24 9c4 4 4 10 0 14" />
            <path class="music-toggle__slash" d="M7 6l19 20" />
        </svg>
    `;

    const refresh = (): void => {
        const enabled = controller.isEnabled();
        button.dataset.musicState = enabled ? "playing" : "muted";
        button.setAttribute("aria-pressed", String(enabled));
        button.setAttribute("aria-label", `Muzyka ${enabled ? "włączona" : "wyłączona"}. Naciśnij, aby ${enabled ? "wyłączyć" : "włączyć"}.`);
        button.title = "Włącz lub wyłącz muzykę (M)";
    };
    const updatePosition = (): void => {
        if (canvas === null) {
            return;
        }
        const bounds = canvas.getBoundingClientRect();
        const scaleX = bounds.width / gameWidth;
        const scaleY = bounds.height / gameHeight;
        const size = Math.max(24, 38 * Math.min(scaleX, scaleY));
        button.style.left = `${bounds.left + musicToggleAnchor.x * scaleX}px`;
        button.style.top = `${bounds.top + musicToggleAnchor.y * scaleY}px`;
        button.style.setProperty("--music-toggle-size", `${size}px`);
    };
    const canvasResizeObserver = canvas !== null && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updatePosition)
        : undefined;
    const toggleFromGesture = (): void => {
        controller.toggleFromUserGesture();
        refresh();
    };
    const handleClick = (): void => toggleFromGesture();
    const handleShortcut = (event: KeyboardEvent): void => {
        if (!event.repeat && event.key.toLowerCase() === "m") {
            event.preventDefault();
            toggleFromGesture();
        }
    };

    button.addEventListener("click", handleClick);
    shortcutTarget.addEventListener("keydown", handleShortcut);
    shortcutTarget.addEventListener("resize", updatePosition);
    if (canvas !== null) canvasResizeObserver?.observe(canvas);
    refresh();
    documentTarget.body.append(button);
    updatePosition();

    return () => {
        button.removeEventListener("click", handleClick);
        shortcutTarget.removeEventListener("keydown", handleShortcut);
        shortcutTarget.removeEventListener("resize", updatePosition);
        canvasResizeObserver?.disconnect();
        button.remove();
    };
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
