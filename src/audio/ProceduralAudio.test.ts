import { describe, expect, it, vi } from "vitest";

import {
    getCuePlan,
    ProceduralAudioController,
    resolveAudibleCue,
    sampledSfxPaths,
    type AudioCue,
    type SampledSfxCue,
} from "./ProceduralAudio";

function createAudioHarness(options: {
    readonly initialSettings?: Readonly<Record<string, string>>;
    readonly sampledBuffers?: ReadonlyMap<SampledSfxCue, readonly AudioBuffer[]>;
    readonly loadSamples?: () => Promise<ReadonlyMap<SampledSfxCue, readonly AudioBuffer[]>>;
} = {}): {
    readonly controller: ProceduralAudioController;
    readonly emit: (cue: AudioCue) => void;
    readonly stopSynergies: () => void;
    readonly getStoppedSources: () => number;
    readonly unlock: () => Promise<void>;
    readonly getCreatedContexts: () => number;
    readonly getOscillators: () => number;
    readonly getBufferSources: () => number;
    readonly getPlayedBuffers: () => readonly AudioBuffer[];
    readonly getScheduledGains: () => readonly number[];
    readonly getMasterGainValues: () => readonly number[];
    readonly getConnectionsToMaster: () => number;
    readonly advanceTime: (seconds: number) => void;
    readonly values: ReadonlyMap<string, string>;
} {
    let cueListener: ((cue: AudioCue) => void) | undefined;
    let stopListener: (() => void) | undefined;
    let stoppedSources = 0;
    let unlockListener: EventListener | undefined;
    let createdContexts = 0;
    let oscillators = 0;
    let bufferSources = 0;
    const playedBuffers: AudioBuffer[] = [];
    const scheduledGains: number[] = [];
    const gainConnections: Array<{ readonly source: unknown; readonly target: unknown }> = [];
    const masterGainValues: number[] = [];
    let masterGainNode: unknown;
    const values = new Map(Object.entries(options.initialSettings ?? {}));
    const context = {
        state: "suspended",
        currentTime: 1,
        destination: {},
        resume: async () => { context.state = "running"; },
        close: async () => undefined,
        createOscillator: () => {
            oscillators += 1;
            return {
                type: "sine",
                frequency: { setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined },
                connect: (node: unknown) => node,
                start: () => undefined,
                stop: () => undefined,
            };
        },
        createBufferSource: () => {
            bufferSources += 1;
            return {
                buffer: undefined as AudioBuffer | undefined,
                stop: () => { stoppedSources += 1; },
                playbackRate: { setValueAtTime: () => undefined },
                connect: (node: unknown) => node,
                start() {
                    if (this.buffer !== undefined) playedBuffers.push(this.buffer);
                },
            };
        },
        createGain: () => {
            const isMaster = masterGainNode === undefined;
            const node = {
                gain: {
                    setValueAtTime: (value: number) => {
                        if (isMaster) masterGainValues.push(value);
                    },
                    exponentialRampToValueAtTime: (value: number) => {
                        if (value > 0.001) scheduledGains.push(value);
                    },
                },
                connect: (target: unknown) => {
                    gainConnections.push({ source: node, target });
                    return target;
                },
            };
            if (isMaster) masterGainNode = node;
            return node;
        },
    };
    const events = {
        on: (event: string, listener: (cue: AudioCue) => void) => { if (event === "audio-cue") cueListener = listener;
            else if (event === "synergy-audio-stop") stopListener = listener as () => void; },
        off: () => { cueListener = undefined; },
    };
    const target = {
        addEventListener: (type: string, listener: EventListener) => {
            if (type === "pointerdown") unlockListener = listener;
        },
        removeEventListener: () => undefined,
    };
    const storage = {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => { values.set(key, value); },
    };
    const controller = new ProceduralAudioController(events, target, () => {
        createdContexts += 1;
        return context as unknown as AudioContext;
    }, storage, options.loadSamples ?? (async () => options.sampledBuffers ?? new Map()));
    return {
        controller,
        emit: (cue) => cueListener?.(cue),
        stopSynergies: () => stopListener?.(),
        getStoppedSources: () => stoppedSources,
        unlock: async () => {
            unlockListener?.(new Event("pointerdown"));
            await Promise.resolve();
            await Promise.resolve();
        },
        getCreatedContexts: () => createdContexts,
        getOscillators: () => oscillators,
        getBufferSources: () => bufferSources,
        getPlayedBuffers: () => playedBuffers,
        getScheduledGains: () => scheduledGains,
        getMasterGainValues: () => masterGainValues,
        getConnectionsToMaster: () => gainConnections.filter(({ source, target }) => (
            source !== masterGainNode && target === masterGainNode
        )).length,
        advanceTime: (seconds) => { context.currentTime += seconds; },
        values,
    };
}

describe("proceduralne sygnały audio", () => {
    it("ma niepuste, bezpieczne plany syntezy dla każdego wymaganego zdarzenia", () => {
        const cues: readonly AudioCue[] = [
            "souls", "level-up", "awakens", "ascendant", "gate-draft", "gate-ascension", "gate-damage",
            "phase-change", "boss", "leviathan-attack", "leviathan-hit", "gluttony-attack",
            "gluttony-impact", "gluttony-heal", "abyss-attack", "abyss-pull", "win", "loss",
            "infantry-attack", "infantry-impact", "ranged-support-attack", "ranged-support-impact",
            "heavy-attack", "heavy-impact",
            "hellspawn-birth", "hellspawn-attack", "hellspawn-impact",
            "gabriel-event", "gabriel-attack", "gabriel-impact",
            "corruption-activation", "corruption-active", "corruption-impact", "corruption-heal",
            "corruption-threshold",
            "gate-execution", "gate-impact", "gate-sustain",
        ];

        for (const cue of cues) {
            const plan = getCuePlan(cue);
            expect(plan.length).toBeGreaterThan(0);
            expect(plan.every((step) => step.frequency >= 30 && step.durationSeconds > 0 && step.gain <= 0.15)).toBe(true);
        }
    });

    it("tworzy i uruchamia WebAudio dopiero po gestcie użytkownika", async () => {
        const harness = createAudioHarness();
        harness.emit("souls");
        expect(harness.getCreatedContexts()).toBe(0);
        expect(harness.getOscillators()).toBe(0);

        await harness.unlock();
        harness.emit("level-up");
        await Promise.resolve();

        expect(harness.getCreatedContexts()).toBe(1);
        expect(harness.getOscillators()).toBe(2);
        harness.controller.destroy();
    });

    it("sprowadza bezpośrednie ataki Lewiatana do jednego dźwięku w klatce", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("gluttony-attack");
        harness.emit("gluttony-impact");
        harness.emit("gluttony-heal");
        harness.emit("leviathan-attack");
        harness.emit("abyss-pull");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(2);
        expect(harness.getScheduledGains().reduce((total, gain) => total + gain, 0)).toBeCloseTo(0.09);
        harness.controller.destroy();
    });

    it("ładuje próbki dopiero po geście i rotuje warianty bez syntezy", async () => {
        const first = {} as AudioBuffer;
        const second = {} as AudioBuffer;
        const loadSamples = vi.fn(async () => new Map<SampledSfxCue, readonly AudioBuffer[]>([
            ["gate-damage", [first, second]],
        ]));
        const harness = createAudioHarness({ loadSamples });
        expect(loadSamples).not.toHaveBeenCalled();

        await harness.unlock();
        expect(loadSamples).toHaveBeenCalledOnce();
        harness.emit("gate-damage");
        await Promise.resolve();
        harness.advanceTime(0.2);
        harness.emit("gate-damage");
        await Promise.resolve();

        expect(harness.getBufferSources()).toBe(2);
        expect(harness.getPlayedBuffers()).toEqual([first, second]);
        expect(harness.getOscillators()).toBe(0);
        harness.controller.destroy();
    });

    it("zachowuje syntezę jako fallback, gdy rodzina próbek nie została załadowana", async () => {
        const harness = createAudioHarness();
        await harness.unlock();
        harness.emit("gate-damage");
        await Promise.resolve();

        expect(harness.getBufferSources()).toBe(0);
        expect(harness.getOscillators()).toBe(1);
        harness.controller.destroy();
    });

    it("skaluje i wycisza wspólnym gainem próbki oraz proceduralny fallback", async () => {
        const sampledGate = {} as AudioBuffer;
        const harness = createAudioHarness({
            initialSettings: {
                "hell-must-survive:sfx-enabled": "false",
                "hell-must-survive:sfx-volume": "0.32",
            },
            sampledBuffers: new Map([["gate-damage", [sampledGate]]]),
        });
        expect(harness.controller.isEnabled()).toBe(false);
        expect(harness.controller.getVolume()).toBe(0.32);

        expect(harness.controller.toggle()).toBe(true);
        await harness.unlock();
        harness.emit("gate-damage");
        harness.emit("level-up");
        await Promise.resolve();
        expect(harness.getBufferSources()).toBe(1);
        expect(harness.getOscillators()).toBe(2);
        expect(harness.getConnectionsToMaster()).toBe(3);

        harness.controller.setVolume(0.47);
        expect(harness.controller.toggle()).toBe(false);
        expect(harness.getMasterGainValues()).toEqual([0.32, 0.47, 0]);
        expect(harness.values.get("hell-must-survive:sfx-enabled")).toBe("false");
        expect(harness.values.get("hell-must-survive:sfx-volume")).toBe("0.47");
        harness.controller.destroy();
    });

    it("wycisza pomiot, Corruption, wykonania przeciwników, Gabriela i ofensywę Wrót", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("souls");
        harness.emit("hellspawn-attack");
        harness.emit("hellspawn-impact");
        harness.emit("gabriel-attack");
        harness.emit("gabriel-impact");
        harness.emit("corruption-activation");
        harness.emit("corruption-active");
        harness.emit("corruption-heal");
        harness.emit("infantry-attack");
        harness.emit("heavy-impact");
        harness.emit("gate-execution");
        harness.emit("gate-impact");
        harness.emit("gate-sustain");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(0);
        harness.controller.destroy();
    });

    it("zachowuje tylko trafienia celów, ataki Lewiatana i okazjonalną progresję", () => {
        expect(resolveAudibleCue("gate-damage")).toBe("gate-damage");
        expect(resolveAudibleCue("leviathan-hit")).toBe("leviathan-hit");
        expect(resolveAudibleCue("gluttony-impact")).toBe("leviathan-attack");
        expect(resolveAudibleCue("abyss-pull")).toBe("leviathan-attack");
        expect(resolveAudibleCue("level-up")).toBe("level-up");
        expect(resolveAudibleCue("hellspawn-impact")).toBeUndefined();
        expect(resolveAudibleCue("corruption-impact")).toBeUndefined();
    });

    it("ogranicza głosy synergii, przerywa je na pauzę i daje pierwszeństwo ostrzeżeniom", async () => {
        const buffer = {} as AudioBuffer;
        const cues: SampledSfxCue[] = ["synergy-ignite", "synergy-charge", "synergy-hatch", "synergy-burst", "gate-damage"];
        const harness = createAudioHarness({ sampledBuffers: new Map(cues.map((cue) => [cue, [buffer]])) });
        await harness.unlock();
        for (const cue of cues.slice(0, 4)) { harness.emit(cue); await Promise.resolve(); }
        expect(harness.getBufferSources()).toBe(3);
        harness.stopSynergies();
        expect(harness.getStoppedSources()).toBe(3);
        harness.advanceTime(1);
        harness.emit("synergy-ignite");
        harness.emit("gate-damage");
        await Promise.resolve();
        expect(harness.getBufferSources()).toBe(4);
        harness.controller.destroy();
    });

    it("ma po cztery produkcyjne warianty dla każdego cue Priorytetu A", () => {
        expect([sampledSfxPaths["gate-damage"], sampledSfxPaths["leviathan-attack"], sampledSfxPaths["leviathan-hit"]].every((paths) => paths.length === 4)).toBe(true);
        expect(Object.values(sampledSfxPaths).flat().every((path) => path.endsWith(".ogg"))).toBe(true);
    });
});
