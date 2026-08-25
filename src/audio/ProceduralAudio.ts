export type AudioCue =
    | "souls"
    | "level-up"
    | "awakens"
    | "ascendant"
    | "gate-draft"
    | "gate-ascension"
    | "gate-damage"
    | "phase-change"
    | "siege"
    | "boss"
    | "win"
    | "loss";

interface ToneStep {
    readonly frequency: number;
    readonly offsetSeconds: number;
    readonly durationSeconds: number;
    readonly gain: number;
    readonly wave: OscillatorType;
}

const cuePlans: Readonly<Record<AudioCue, readonly ToneStep[]>> = {
    souls: [{ frequency: 760, offsetSeconds: 0, durationSeconds: 0.07, gain: 0.045, wave: "sine" }],
    "level-up": [
        { frequency: 440, offsetSeconds: 0, durationSeconds: 0.1, gain: 0.06, wave: "triangle" },
        { frequency: 660, offsetSeconds: 0.09, durationSeconds: 0.16, gain: 0.07, wave: "triangle" },
    ],
    awakens: [
        { frequency: 92, offsetSeconds: 0, durationSeconds: 0.5, gain: 0.1, wave: "sawtooth" },
        { frequency: 184, offsetSeconds: 0.18, durationSeconds: 0.45, gain: 0.07, wave: "triangle" },
    ],
    ascendant: [
        { frequency: 110, offsetSeconds: 0, durationSeconds: 0.7, gain: 0.11, wave: "sawtooth" },
        { frequency: 330, offsetSeconds: 0.12, durationSeconds: 0.58, gain: 0.08, wave: "triangle" },
        { frequency: 550, offsetSeconds: 0.24, durationSeconds: 0.5, gain: 0.06, wave: "sine" },
    ],
    "gate-draft": [
        { frequency: 147, offsetSeconds: 0, durationSeconds: 0.28, gain: 0.08, wave: "square" },
        { frequency: 220, offsetSeconds: 0.12, durationSeconds: 0.34, gain: 0.07, wave: "triangle" },
    ],
    "gate-ascension": [
        { frequency: 82, offsetSeconds: 0, durationSeconds: 0.72, gain: 0.12, wave: "sawtooth" },
        { frequency: 246, offsetSeconds: 0.1, durationSeconds: 0.62, gain: 0.08, wave: "square" },
        { frequency: 492, offsetSeconds: 0.24, durationSeconds: 0.5, gain: 0.07, wave: "triangle" },
    ],
    "gate-damage": [{ frequency: 72, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.12, wave: "square" }],
    "phase-change": [
        { frequency: 165, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.07, wave: "square" },
        { frequency: 220, offsetSeconds: 0.16, durationSeconds: 0.28, gain: 0.07, wave: "square" },
    ],
    siege: [{ frequency: 58, offsetSeconds: 0, durationSeconds: 0.46, gain: 0.13, wave: "sawtooth" }],
    boss: [
        { frequency: 82, offsetSeconds: 0, durationSeconds: 0.8, gain: 0.12, wave: "sawtooth" },
        { frequency: 123, offsetSeconds: 0.22, durationSeconds: 0.68, gain: 0.09, wave: "square" },
    ],
    win: [
        { frequency: 262, offsetSeconds: 0, durationSeconds: 0.22, gain: 0.07, wave: "triangle" },
        { frequency: 392, offsetSeconds: 0.2, durationSeconds: 0.22, gain: 0.08, wave: "triangle" },
        { frequency: 523, offsetSeconds: 0.4, durationSeconds: 0.5, gain: 0.09, wave: "triangle" },
    ],
    loss: [
        { frequency: 196, offsetSeconds: 0, durationSeconds: 0.3, gain: 0.08, wave: "sawtooth" },
        { frequency: 98, offsetSeconds: 0.26, durationSeconds: 0.65, gain: 0.1, wave: "sawtooth" },
    ],
};

export function getCuePlan(cue: AudioCue): readonly ToneStep[] {
    return cuePlans[cue];
}

interface EventSource {
    on(event: string, listener: (cue: AudioCue) => void): unknown;
    off(event: string, listener: (cue: AudioCue) => void): unknown;
}

interface UnlockTarget {
    addEventListener(type: string, listener: EventListener, options?: AddEventListenerOptions): void;
    removeEventListener(type: string, listener: EventListener, options?: EventListenerOptions): void;
}

export class ProceduralAudioController {
    private context: AudioContext | undefined;
    private unlocked = false;
    private readonly lastPlayedAt = new Map<AudioCue, number>();

    public constructor(
        private readonly events: EventSource,
        private readonly unlockTarget: UnlockTarget,
        private readonly createContext: () => AudioContext = () => new AudioContext(),
    ) {
        events.on("audio-cue", this.handleCue);
        unlockTarget.addEventListener("pointerdown", this.unlock, { passive: true });
        unlockTarget.addEventListener("keydown", this.unlock);
    }

    public destroy(): void {
        this.events.off("audio-cue", this.handleCue);
        this.unlockTarget.removeEventListener("pointerdown", this.unlock);
        this.unlockTarget.removeEventListener("keydown", this.unlock);
        void this.context?.close().catch(() => undefined);
    }

    private readonly unlock = (): void => {
        if (this.unlocked) {
            return;
        }
        try {
            this.context ??= this.createContext();
            void this.context.resume().then(() => {
                this.unlocked = this.context?.state === "running";
            }).catch(() => undefined);
        } catch {
            this.unlocked = false;
        }
    };

    private readonly handleCue = (cue: AudioCue): void => {
        const context = this.context;
        if (!this.unlocked || context === undefined || context.state !== "running" || cuePlans[cue] === undefined) {
            return;
        }
        const now = context.currentTime;
        const cooldown = cue === "souls" ? 0.035 : cue === "gate-damage" ? 0.16 : 0;
        if (now - (this.lastPlayedAt.get(cue) ?? -Infinity) < cooldown) {
            return;
        }
        this.lastPlayedAt.set(cue, now);
        for (const step of cuePlans[cue]) {
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            const startsAt = now + step.offsetSeconds;
            const endsAt = startsAt + step.durationSeconds;
            oscillator.type = step.wave;
            oscillator.frequency.setValueAtTime(step.frequency, startsAt);
            oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, step.frequency * 0.82), endsAt);
            gain.gain.setValueAtTime(0.0001, startsAt);
            gain.gain.exponentialRampToValueAtTime(step.gain, startsAt + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, endsAt);
            oscillator.connect(gain).connect(context.destination);
            oscillator.start(startsAt);
            oscillator.stop(endsAt + 0.01);
        }
    };
}
