import { describe, expect, it, vi } from "vitest";

import { MusicController, mountMusicToggle, musicTrackPath, musicVolume } from "./MusicController";

function createHarness(initialSetting: string | null = null) {
    const listeners = new Map<string, EventListener>();
    const values = new Map<string, string>();
    if (initialSetting !== null) values.set("hell-must-survive:music-enabled", initialSetting);
    const audio = {
        loop: false,
        paused: true,
        preload: "none",
        src: "",
        volume: 1,
        pause: vi.fn(() => { audio.paused = true; }),
        play: vi.fn(async () => { audio.paused = false; }),
    };
    const storage = {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => { values.set(key, value); },
    };
    const target = {
        addEventListener: (type: "keydown" | "pointerdown", listener: EventListener) => listeners.set(type, listener),
        removeEventListener: (type: "keydown" | "pointerdown") => listeners.delete(type),
    };
    const controller = new MusicController(target, audio, storage);
    return { audio, controller, listeners, values };
}

describe("muzyka tła", () => {
    it("uruchamia zapętlony utwór z głośnością 5% dopiero po geście", async () => {
        const harness = createHarness();
        expect(musicVolume).toBe(0.05);
        expect(harness.audio.loop).toBe(true);
        expect(harness.audio.preload).toBe("auto");
        expect(harness.audio.src).toBe(musicTrackPath);
        expect(harness.audio.volume).toBe(musicVolume);
        expect(harness.audio.play).not.toHaveBeenCalled();

        harness.listeners.get("pointerdown")?.(new Event("pointerdown"));
        await Promise.resolve();

        expect(harness.audio.play).toHaveBeenCalledOnce();
        harness.controller.destroy();
    });

    it("zapamiętuje wyłączenie i wznawia muzykę po ponownym włączeniu", async () => {
        const harness = createHarness();
        harness.listeners.get("keydown")?.(new Event("keydown"));
        await Promise.resolve();

        expect(harness.controller.toggleFromUserGesture()).toBe(false);
        expect(harness.audio.pause).toHaveBeenCalledOnce();
        expect(harness.values.get("hell-must-survive:music-enabled")).toBe("false");

        expect(harness.controller.toggleFromUserGesture()).toBe(true);
        await Promise.resolve();
        expect(harness.audio.play).toHaveBeenCalledTimes(2);
        harness.controller.destroy();
    });

    it("respektuje zapisane wyłączenie także po pierwszym geście", async () => {
        const harness = createHarness("false");
        harness.listeners.get("pointerdown")?.(new Event("pointerdown"));
        await Promise.resolve();

        expect(harness.controller.isEnabled()).toBe(false);
        expect(harness.audio.preload).toBe("none");
        expect(harness.audio.src).toBe("");
        expect(harness.audio.play).not.toHaveBeenCalled();

        expect(harness.controller.toggleFromUserGesture()).toBe(true);
        await Promise.resolve();
        expect(harness.audio.src).toBe(musicTrackPath);
        expect(harness.audio.play).toHaveBeenCalledOnce();
        harness.controller.destroy();
    });

    it("nie uruchamia muzyki przed wyłączeniem, gdy M jest pierwszym gestem", async () => {
        const harness = createHarness();
        harness.listeners.get("keydown")?.({ type: "keydown", key: "m" } as unknown as Event);
        expect(harness.controller.toggleFromUserGesture()).toBe(false);
        await Promise.resolve();

        expect(harness.audio.play).not.toHaveBeenCalled();
        harness.controller.destroy();
    });

    it("przełącza przycisk standardowym click bez startu audio na pointerdown ani keydown", async () => {
        const harness = createHarness();
        const buttonListeners = new Map<string, EventListener>();
        const button = {
            className: "",
            dataset: {} as Record<string, string>,
            innerHTML: "",
            style: { left: "", top: "", setProperty: vi.fn() },
            textContent: "",
            title: "",
            type: "",
            addEventListener: (type: string, listener: EventListener) => buttonListeners.set(type, listener),
            closest: (selector: string) => selector === "[data-music-toggle]" ? button : null,
            remove: vi.fn(),
            removeEventListener: (type: string) => buttonListeners.delete(type),
            setAttribute: vi.fn(),
        };
        const documentTarget = {
            body: { append: vi.fn() },
            createElement: () => button,
            querySelector: () => ({
                getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
            }),
        };
        const shortcutTarget = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
        const destroy = mountMusicToggle(
            harness.controller,
            documentTarget as unknown as Document,
            shortcutTarget as unknown as Window,
        );

        harness.listeners.get("pointerdown")?.({ type: "pointerdown", target: button } as unknown as Event);
        expect(harness.audio.play).not.toHaveBeenCalled();
        harness.listeners.get("keydown")?.({ type: "keydown", key: "Enter", target: button } as unknown as Event);
        expect(harness.audio.play).not.toHaveBeenCalled();
        expect(buttonListeners.has("pointerdown")).toBe(false);
        expect(button.style.left).toBe("1248px");
        expect(button.style.top).toBe("668px");

        buttonListeners.get("click")?.(new Event("click"));
        await Promise.resolve();
        expect(harness.controller.isEnabled()).toBe(false);
        expect(button.dataset.musicState).toBe("muted");
        expect(harness.audio.play).not.toHaveBeenCalled();

        destroy();
        harness.controller.destroy();
    });
});
