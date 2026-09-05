import { describe, expect, it, vi } from "vitest";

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

    it("otwiera panel, ustawia głośność i wycisza bez krótkiego startu audio", async () => {
        const harness = createHarness();
        const createElement = () => {
            const listeners = new Map<string, EventListener>();
            return {
                className: "",
                dataset: {} as Record<string, string>,
                hidden: false,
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
        const panel = createElement();
        const stateText = createElement();
        const valueText = createElement();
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
            [".music-control__button", button],
            [".music-control__panel", panel],
            [".music-control__state", stateText],
            [".music-control__value", valueText],
            [".music-control__panel-value--music", musicPanelValue],
            [".music-control__range--music", musicRange],
            [".music-control__mute--music", musicMuteButton],
            [".music-control__panel-value--sfx", sfxPanelValue],
            [".music-control__range--sfx", sfxRange],
            [".music-control__mute--sfx", sfxMuteButton],
        ]);
        const root = {
            ...createElement(),
            querySelector: (selector: string) => elements.get(selector),
            contains: () => true,
        };
        const documentTarget = {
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
        const destroy = mountAudioControls(
            harness.controller,
            sfxController,
            documentTarget as unknown as Document,
            shortcutTarget as unknown as Window,
        );

        expect(root.style.left).toBe("1260px");
        expect(root.style.top).toBe("704px");
        expect(panel.hidden).toBe(true);
        button.listeners.get("click")?.(new Event("click"));
        await Promise.resolve();
        expect(panel.hidden).toBe(false);
        expect(harness.controller.isEnabled()).toBe(true);
        expect(harness.audio.play).not.toHaveBeenCalled();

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
        expect(valueText.textContent).toBe("27% / 100%");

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

        button.focus.mockClear();
        root.listeners.get("keydown")?.({
            key: "Escape", preventDefault: vi.fn(), stopPropagation: vi.fn(), target: musicRange,
        } as unknown as KeyboardEvent);
        expect(panel.hidden).toBe(true);
        expect(button.focus).toHaveBeenCalled();
        const propagateAfterClose = vi.fn();
        root.listeners.get("keydown")?.({
            key: "ArrowRight", stopPropagation: propagateAfterClose, target: button,
        } as unknown as KeyboardEvent);
        expect(propagateAfterClose).not.toHaveBeenCalled();

        destroy();
        harness.controller.destroy();
    });
});
