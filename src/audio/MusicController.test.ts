import { describe, expect, it, vi } from "vitest";

import { PauseReasons } from "../run/PauseReasons";

import type { ProceduralAudioController } from "./ProceduralAudio";
import { MusicController, mountAudioControls, musicTrackPath, musicVolume } from "./MusicController";

function createHarness(initialSettings: Readonly<Record<string, string>> = {}) {
    const listeners = new Map<string, EventListener>();
    const values = new Map(Object.entries(initialSettings));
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
    it("nie uruchamia muzyki od nawigacji ani ustawień menu przed rozpoczęciem gry", async () => {
        const harness = createHarness();
        expect(musicVolume).toBe(0.05);
        expect(harness.audio.loop).toBe(true);
        expect(harness.audio.preload).toBe("auto");
        expect(harness.audio.src).toBe(musicTrackPath);
        expect(harness.audio.volume).toBe(musicVolume);
        expect(harness.audio.play).not.toHaveBeenCalled();

        harness.listeners.get("pointerdown")?.(new Event("pointerdown"));
        harness.listeners.get("keydown")?.(new Event("keydown"));
        harness.controller.unlockFromUserGesture();
        harness.controller.toggleFromUserGesture();
        harness.controller.toggleFromUserGesture();
        await Promise.resolve();

        expect(harness.audio.play).not.toHaveBeenCalled();
        harness.controller.startFromUserGesture();
        await Promise.resolve();
        expect(harness.audio.play).toHaveBeenCalledOnce();
        harness.controller.startFromUserGesture();
        expect(harness.audio.play).toHaveBeenCalledOnce();
        harness.controller.destroy();
    });

    it("zapamiętuje wyłączenie i wznawia muzykę po ponownym włączeniu", async () => {
        const harness = createHarness();
        harness.controller.startFromUserGesture();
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

    it("respektuje zapisane wyłączenie także po START", async () => {
        const harness = createHarness({ "hell-must-survive:music-enabled": "false" });
        harness.controller.startFromUserGesture();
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

    it("odtwarza zapisaną głośność i ogranicza nowy poziom do obsługiwanego zakresu", () => {
        const harness = createHarness({ "hell-must-survive:music-volume": "0.32" });
        expect(harness.controller.getVolume()).toBe(0.32);
        expect(harness.audio.volume).toBe(0.32);

        harness.controller.setVolume(0);
        expect(harness.audio.volume).toBe(0.01);
        expect(harness.values.get("hell-must-survive:music-volume")).toBe("0.01");

        harness.controller.setVolume(2);
        expect(harness.audio.volume).toBe(1);
        expect(harness.values.get("hell-must-survive:music-volume")).toBe("1");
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

    it("pauzuje tylko na czas ustawień, izoluje klawisze i zachowuje sterowanie audio", async () => {
        const harness = createHarness();
        const createElement = () => {
            const listeners = new Map<string, EventListener>();
            return {
                className: "",
                dataset: {} as Record<string, string>,
                hidden: false,
                closest: (_selector: string): unknown => null,
                innerHTML: "",
                style: { left: "", top: "", setProperty: vi.fn() },
                textContent: "",
                title: "",
                value: "",
                addEventListener: (type: string, listener: EventListener) => listeners.set(type, listener),
                focus: vi.fn(),
                listeners,
                remove: vi.fn(),
                removeEventListener: (type: string) => listeners.delete(type),
                setAttribute: vi.fn(),
            };
        };
        const button = createElement();
        const closeButton = createElement();
        const panel = {
            ...createElement(),
            open: false,
            showModal: vi.fn(() => { panel.open = true; }),
            close: vi.fn(() => { panel.open = false; }),
            contains: (element: unknown) => [musicRange, sfxRange, closeButton].includes(element as typeof closeButton),
            querySelectorAll: () => [musicRange, musicMuteButton, sfxRange, sfxMuteButton, closeButton],
        };
        const musicPanelValue = createElement();
        const musicRange = createElement();
        const musicMuteButton = {
            ...createElement(),
            closest: (selector: string) => selector === "[data-music-toggle]" ? musicMuteButton : null,
        };
        const sfxPanelValue = createElement();
        const sfxRange = createElement();
        const sfxMuteButton = createElement();
        const elements = new Map<string, ReturnType<typeof createElement>>([
            [".settings-control__button", button],
            [".settings-menu", panel],
            [".settings-menu__close", closeButton],
            [".music-control__panel-value--music", musicPanelValue],
            [".music-control__range--music", musicRange],
            [".music-control__mute--music", musicMuteButton],
            [".music-control__panel-value--sfx", sfxPanelValue],
            [".music-control__range--sfx", sfxRange],
            [".music-control__mute--sfx", sfxMuteButton],
        ]);
        for (const selector of ["#settings-audio-tab", "#settings-language-tab", "#settings-audio-panel",
            "#settings-language-panel", ".settings-language--en", ".settings-language--pl", ".settings-menu__language-status"]) {
            elements.set(selector, createElement());
        }
        const root = {
            ...createElement(),
            querySelector: (selector: string) => elements.get(selector),
            contains: () => true,
        };
        const fullscreenListeners = new Map<string, EventListener>();
        const documentTarget = {
            addEventListener: (type: string, listener: EventListener) => fullscreenListeners.set(type, listener),
            removeEventListener: (type: string) => fullscreenListeners.delete(type),
            activeElement: closeButton,
            body: { append: vi.fn() },
            createElement: () => root,
            querySelector: () => ({
                getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
            }),
        };
        const shortcutTarget = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
        let sfxEnabled = true;
        let sfxVolume = 1;
        const sfxController = {
            isEnabled: () => sfxEnabled,
            getVolume: () => sfxVolume,
            toggle: () => {
                sfxEnabled = !sfxEnabled;
                return sfxEnabled;
            },
            setVolume: (volume: number) => { sfxVolume = volume; },
        } as ProceduralAudioController;
        const pauses = new PauseReasons();
        const onOpenChange = vi.fn((open: boolean) => pauses.set("settings", open));
        const controls = mountAudioControls(
            harness.controller,
            sfxController,
            documentTarget as unknown as Document,
            shortcutTarget as unknown as Window,
            onOpenChange,
        );

        expect(pauses.isPaused).toBe(false);
        expect(panel.open).toBe(false);
        button.listeners.get("click")?.(new Event("click"));
        await Promise.resolve();
        expect(panel.open).toBe(true);
        expect(pauses.reasons).toEqual(["settings"]);
        expect(closeButton.focus).toHaveBeenCalled();
        expect(harness.controller.isEnabled()).toBe(true);
        expect(harness.audio.play).not.toHaveBeenCalled();

        documentTarget.activeElement = musicRange;
        pauses.set("manual", true);
        for (const type of ["fullscreenchange", "webkitfullscreenchange"]) {
            const shows = panel.showModal.mock.calls.length;
            fullscreenListeners.get(type)?.(new Event(type));
            expect(panel.open).toBe(true);
            expect(panel.showModal).toHaveBeenCalledTimes(shows + 1);
            expect(musicRange.focus).toHaveBeenLastCalledWith({ preventScroll: true });
            // Asynchroniczne close technicznego ponownego otwarcia nie wznawia runu.
            panel.listeners.get("close")?.(new Event("close"));
            expect(pauses.reasons).toEqual(["settings", "manual"]);
            expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true]);
        }
        pauses.set("manual", false);

        elements.get("#settings-language-tab")!.listeners.get("click")?.(new Event("click"));
        expect(elements.get("#settings-audio-panel")!.hidden).toBe(true);
        expect(elements.get("#settings-language-panel")!.hidden).toBe(false);
        elements.get(".settings-language--pl")!.listeners.get("click")?.(new Event("click"));
        expect(elements.get(".settings-language--pl")!.setAttribute).toHaveBeenLastCalledWith("aria-pressed", "true");
        expect(pauses.reasons).toEqual(["settings"]);
        elements.get(".settings-language--en")!.listeners.get("click")?.(new Event("click"));
        root.listeners.get("keydown")?.({
            key: "ArrowLeft", preventDefault: vi.fn(), stopPropagation: vi.fn(),
            target: elements.get("#settings-language-tab"),
        } as unknown as KeyboardEvent);
        expect(elements.get("#settings-audio-panel")!.hidden).toBe(false);
        expect(elements.get("#settings-language-panel")!.hidden).toBe(true);
        expect(elements.get("#settings-audio-tab")!.focus).toHaveBeenCalled();

        const stopArrowPropagation = vi.fn();
        root.listeners.get("keydown")?.({
            key: "ArrowRight",
            repeat: false,
            stopPropagation: stopArrowPropagation,
            target: musicRange,
        } as unknown as KeyboardEvent);
        expect(stopArrowPropagation).toHaveBeenCalledOnce();

        musicRange.value = "27";
        musicRange.listeners.get("input")?.(new Event("input"));
        expect(harness.controller.getVolume()).toBe(0.27);
        expect(harness.audio.volume).toBe(0.27);
        expect(harness.values.get("hell-must-survive:music-volume")).toBe("0.27");
        expect(musicPanelValue.textContent).toBe("27%");

        sfxRange.value = "43";
        sfxRange.listeners.get("input")?.(new Event("input"));
        expect(sfxVolume).toBe(0.43);
        expect(sfxPanelValue.textContent).toBe("43%");
        sfxMuteButton.listeners.get("click")?.(new Event("click"));
        expect(sfxEnabled).toBe(false);
        expect(root.dataset.sfxState).toBe("muted");

        harness.listeners.get("pointerdown")?.({ type: "pointerdown", target: musicMuteButton } as unknown as Event);
        const stopEnterPropagation = vi.fn();
        root.listeners.get("keydown")?.({
            key: "Enter",
            repeat: false,
            stopPropagation: stopEnterPropagation,
            target: musicMuteButton,
        } as unknown as KeyboardEvent);
        expect(stopEnterPropagation).toHaveBeenCalledOnce();
        expect(harness.audio.play).not.toHaveBeenCalled();
        musicMuteButton.listeners.get("click")?.(new Event("click"));
        await Promise.resolve();
        expect(harness.controller.isEnabled()).toBe(false);
        expect(root.dataset.musicState).toBe("muted");
        expect(harness.audio.play).not.toHaveBeenCalled();

        root.listeners.get("keydown")?.({
            key: "Tab", shiftKey: false, preventDefault: vi.fn(), stopPropagation: vi.fn(), target: closeButton,
        } as unknown as KeyboardEvent);
        expect(musicRange.focus).toHaveBeenCalled();
        pauses.set("manual", true);
        button.focus.mockClear();
        root.listeners.get("keydown")?.({
            key: "Escape", preventDefault: vi.fn(), stopPropagation: vi.fn(), target: musicRange,
        } as unknown as KeyboardEvent);
        expect(panel.open).toBe(false);
        expect(pauses.reasons).toEqual(["manual"]);
        expect(button.focus).toHaveBeenCalled();
        const propagateAfterClose = vi.fn();
        root.listeners.get("keydown")?.({
            key: "ArrowRight", stopPropagation: propagateAfterClose, target: button,
        } as unknown as KeyboardEvent);
        expect(propagateAfterClose).not.toHaveBeenCalled();

        pauses.set("manual", false);
        button.listeners.get("click")?.(new Event("click"));
        panel.listeners.get("cancel")?.(new Event("cancel", { cancelable: true }));
        expect(pauses.isPaused).toBe(false);
        const showsAfterClose = panel.showModal.mock.calls.length;
        fullscreenListeners.get("fullscreenchange")?.(new Event("fullscreenchange"));
        expect(panel.showModal).toHaveBeenCalledTimes(showsAfterClose);
        expect(panel.open).toBe(false);
        controls.close();
        expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false, true, false]);
        button.listeners.get("click")?.(new Event("click"));
        // Zdarzenie close starego dialogu może dotrzeć już po jego ponownym otwarciu.
        panel.listeners.get("close")?.(new Event("close"));
        expect(pauses.has("settings")).toBe(true);
        controls.destroy();
        expect(fullscreenListeners.size).toBe(0);
        expect(pauses.isPaused).toBe(false);
        harness.controller.destroy();
    });
});
