type FullscreenDocument = Document & {
    webkitFullscreenEnabled?: boolean;
    webkitFullscreenElement?: Element | null;
    webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
};

export class FullscreenControl {
    private readonly root = document.createElement("div");
    private readonly button = document.createElement("button");
    private readonly status = document.createElement("p");
    private readonly document = document as FullscreenDocument;
    // Cały dokument zachowuje w pełnym ekranie także panele DOM i globalne audio.
    private readonly target = document.documentElement as FullscreenElement;
    private pending = false;

    public constructor(parent: HTMLElement) {
        this.root.className = "fullscreen-control";
        this.button.type = "button";
        this.status.setAttribute("role", "status");
        this.status.hidden = true;
        this.root.append(this.button, this.status);
        parent.append(this.root);
        this.button.addEventListener("click", this.toggle);
        this.root.addEventListener("keydown", this.handleKeyDown);
        this.document.addEventListener("fullscreenchange", this.handleChange);
        this.document.addEventListener("webkitfullscreenchange", this.handleChange);
        this.document.addEventListener("fullscreenerror", this.handleError);
        this.document.addEventListener("webkitfullscreenerror", this.handleError);
        this.refresh();
    }

    public destroy(): void {
        this.document.removeEventListener("fullscreenchange", this.handleChange);
        this.document.removeEventListener("webkitfullscreenchange", this.handleChange);
        this.document.removeEventListener("fullscreenerror", this.handleError);
        this.document.removeEventListener("webkitfullscreenerror", this.handleError);
        this.root.removeEventListener("keydown", this.handleKeyDown);
        this.button.removeEventListener("click", this.toggle);
        this.root.remove();
    }

    private isFullscreen(): boolean {
        return Boolean(this.document.fullscreenElement || this.document.webkitFullscreenElement);
    }

    private isSupported(): boolean {
        return Boolean((this.document.fullscreenEnabled && this.target.requestFullscreen)
            || (this.document.webkitFullscreenEnabled && this.target.webkitRequestFullscreen));
    }

    private refresh(): void {
        const active = this.isFullscreen();
        const supported = this.isSupported();
        this.button.disabled = !active && !supported;
        this.button.setAttribute("aria-disabled", String(this.pending || this.button.disabled));
        this.button.textContent = active ? "⛶ WYJDŹ Z PEŁNEGO EKRANU"
            : supported ? "⛶ PEŁNY EKRAN" : "PEŁNY EKRAN NIEDOSTĘPNY";
        this.button.setAttribute("aria-pressed", String(active));
        this.button.title = supported ? this.button.textContent
            : "Ta przeglądarka nie udostępnia pełnego ekranu dla gry.";
    }

    private readonly handleChange = (): void => {
        this.status.hidden = true;
        this.refresh();
    };

    private readonly handleError = (): void => {
        this.status.textContent = "Nie udało się przełączyć pełnego ekranu. Spróbuj ponownie lub sprawdź ustawienia przeglądarki.";
        this.status.hidden = false;
    };

    private readonly handleKeyDown = (event: KeyboardEvent): void => {
        if (event.key === "Enter" || event.key === " ") {
            event.stopPropagation();
            event.preventDefault();
            if (!event.repeat) this.button.click();
        }
    };

    private readonly toggle = async (): Promise<void> => {
        if (this.pending) return;
        this.pending = true;
        this.status.hidden = true;
        this.refresh();
        try {
            if (this.document.fullscreenElement) {
                await this.document.exitFullscreen();
            } else if (this.document.webkitFullscreenElement) {
                await this.document.webkitExitFullscreen?.();
            } else if (this.document.fullscreenEnabled && this.target.requestFullscreen) {
                await this.target.requestFullscreen();
            } else if (this.document.webkitFullscreenEnabled && this.target.webkitRequestFullscreen) {
                await this.target.webkitRequestFullscreen();
            }
        } catch {
            this.handleError();
        } finally {
            this.pending = false;
            this.refresh();
        }
    };
}
