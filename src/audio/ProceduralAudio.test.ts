import { describe, expect, it } from "vitest";

import { getCuePlan, ProceduralAudioController, type AudioCue } from "./ProceduralAudio";

describe("proceduralne sygnały audio", () => {
    it("ma niepuste, bezpieczne plany syntezy dla każdego wymaganego zdarzenia", () => {
        const cues: readonly AudioCue[] = [
            "souls", "level-up", "awakens", "ascendant", "gate-draft", "gate-ascension", "gate-damage",
            "phase-change", "siege", "boss", "win", "loss",
        ];

        for (const cue of cues) {
            const plan = getCuePlan(cue);
            expect(plan.length).toBeGreaterThan(0);
            expect(plan.every((step) => step.frequency >= 30 && step.durationSeconds > 0 && step.gain <= 0.15)).toBe(true);
        }
    });

    it("tworzy i uruchamia WebAudio dopiero po gestcie użytkownika", async () => {
        let cueListener: ((cue: AudioCue) => void) | undefined;
        let unlockListener: EventListener | undefined;
        let createdContexts = 0;
        let oscillators = 0;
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
                    exponentialRampToValueAtTime: () => undefined,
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
        const controller = new ProceduralAudioController(
            events,
            target,
            () => {
                createdContexts += 1;
                return context as unknown as AudioContext;
            },
        );

        cueListener?.("souls");
        expect(createdContexts).toBe(0);
        expect(oscillators).toBe(0);

        unlockListener?.(new Event("pointerdown"));
        await Promise.resolve();
        cueListener?.("level-up");

        expect(createdContexts).toBe(1);
        expect(oscillators).toBe(2);
        controller.destroy();
    });
});
