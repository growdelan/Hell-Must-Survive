import { describe, expect, it } from "vitest";

import { getCuePlan, ProceduralAudioController, type AudioCue } from "./ProceduralAudio";

function createAudioHarness(): {
    readonly controller: ProceduralAudioController;
    readonly emit: (cue: AudioCue) => void;
    readonly unlock: () => Promise<void>;
    readonly getCreatedContexts: () => number;
    readonly getOscillators: () => number;
    readonly getScheduledGains: () => readonly number[];
} {
    let cueListener: ((cue: AudioCue) => void) | undefined;
    let unlockListener: EventListener | undefined;
    let createdContexts = 0;
    let oscillators = 0;
    const scheduledGains: number[] = [];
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
        createGain: () => ({
            gain: {
                setValueAtTime: () => undefined,
                exponentialRampToValueAtTime: (value: number) => {
                    if (value > 0.001) scheduledGains.push(value);
                },
            },
            connect: (node: unknown) => node,
        }),
    };
    const events = {
        on: (_event: string, listener: (cue: AudioCue) => void) => { cueListener = listener; },
        off: () => { cueListener = undefined; },
    };
    const target = {
        addEventListener: (type: string, listener: EventListener) => {
            if (type === "pointerdown") unlockListener = listener;
        },
        removeEventListener: () => undefined,
    };
    const controller = new ProceduralAudioController(events, target, () => {
        createdContexts += 1;
        return context as unknown as AudioContext;
    });
    return {
        controller,
        emit: (cue) => cueListener?.(cue),
        unlock: async () => {
            unlockListener?.(new Event("pointerdown"));
            await Promise.resolve();
        },
        getCreatedContexts: () => createdContexts,
        getOscillators: () => oscillators,
        getScheduledGains: () => scheduledGains,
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

    it("grupuje rodzinę w jednej klatce i ogranicza łączny gain", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("gluttony-attack");
        harness.emit("gluttony-impact");
        harness.emit("gluttony-heal");
        harness.emit("leviathan-attack");
        harness.emit("abyss-pull");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(6);
        expect(harness.getScheduledGains().reduce((total, gain) => total + gain, 0)).toBeCloseTo(0.18);
        harness.controller.destroy();
    });

    it("zachowuje osobne cue wykonania i rezultatu Hellspawn w tej samej klatce", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("hellspawn-attack");
        harness.emit("hellspawn-impact");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(4);
        expect(harness.getScheduledGains().reduce((total, gain) => total + gain, 0)).toBeCloseTo(0.18);
        harness.controller.destroy();
    });

    it("grupuje wykonanie i rezultat Gabriela, zachowując ważniejszy impakt", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("gabriel-attack");
        harness.emit("gabriel-impact");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(2);
        harness.controller.destroy();
    });

    it("grupuje częste cue Corruption, ale zachowuje osobny rezultat", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("corruption-activation");
        harness.emit("corruption-active");
        harness.emit("corruption-heal");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(4);
        expect(harness.getScheduledGains().reduce((total, gain) => total + gain, 0)).toBeCloseTo(0.165);
        harness.controller.destroy();
    });

    it("grupuje wykonanie i impakt Gate, zachowując osobny sustain", async () => {
        const harness = createAudioHarness();
        await harness.unlock();

        harness.emit("gate-execution");
        harness.emit("gate-impact");
        harness.emit("gate-sustain");
        await Promise.resolve();

        expect(harness.getOscillators()).toBe(4);
        expect(harness.getScheduledGains().reduce((total, gain) => total + gain, 0)).toBeCloseTo(0.18);
        harness.controller.destroy();
    });
});
