export type SynergyAudioCue = "synergy-hunger" | "synergy-defender" | "synergy-maw" | "synergy-activation" | "synergy-ignite" | "synergy-charge" | "synergy-prepare" | "synergy-pulse" | "synergy-hatch" | "synergy-burst" | "synergy-charge-2" | "synergy-charge-3";
export type AudioCue = SynergyAudioCue
    | "souls"
    | "level-up"
    | "awakens"
    | "ascendant"
    | "gate-draft"
    | "gate-ascension"
    | "gate-damage"
    | "gate-execution"
    | "gate-impact"
    | "gate-sustain"
    | "phase-change"
    | "boss"
    | "leviathan-attack"
    | "leviathan-hit"
    | "gluttony-attack"
    | "gluttony-impact"
    | "gluttony-heal"
    | "abyss-attack"
    | "abyss-pull"
    | "infantry-attack"
    | "infantry-impact"
    | "ranged-support-attack"
    | "ranged-support-impact"
    | "heavy-attack"
    | "heavy-impact"
    | "hellspawn-birth"
    | "hellspawn-attack"
    | "hellspawn-impact"
    | "gabriel-event"
    | "gabriel-attack"
    | "gabriel-impact"
    | "corruption-activation"
    | "corruption-active"
    | "corruption-impact"
    | "corruption-heal"
    | "corruption-threshold"
    | "win"
    | "loss";

export type SampledSfxCue = SynergyAudioCue | "gate-damage" | "leviathan-attack" | "leviathan-hit";

export const sampledSfxPaths: Readonly<Record<SampledSfxCue, readonly string[]>> = {
    "synergy-defender": ["/assets/synergies/audio/defender.ogg"],
    "synergy-hunger": ["/assets/synergies/audio/hunger.ogg"],
    "synergy-maw": ["/assets/synergies/audio/maw.ogg"],
    "synergy-activation": [1].map((variant) => `/assets/synergies/audio/activation-${variant}.ogg`),
    "synergy-ignite": [1, 2].map((variant) => `/assets/synergies/audio/ignite-${variant}.ogg`),
    "synergy-charge-2": [1, 2].map((variant) => `/assets/synergies/audio/charge-${variant}.ogg`),
    "synergy-charge-3": [1, 2].map((variant) => `/assets/synergies/audio/charge-${variant}.ogg`),
    "synergy-charge": [1, 2].map((variant) => `/assets/synergies/audio/charge-${variant}.ogg`),
    "synergy-prepare": [1].map((variant) => `/assets/synergies/audio/prepare-${variant}.ogg`),
    "synergy-pulse": [1].map((variant) => `/assets/synergies/audio/pulse-${variant}.ogg`),
    "synergy-hatch": [1, 2].map((variant) => `/assets/synergies/audio/hatch-${variant}.ogg`),
    "synergy-burst": [1, 2].map((variant) => `/assets/synergies/audio/burst-${variant}.ogg`),

    "gate-damage": [1, 2, 3, 4].map((variant) => `/assets/audio/sfx/gate-damage-0${variant}.ogg`),
    "leviathan-attack": [1, 2, 3, 4].map((variant) => `/assets/audio/sfx/leviathan-attack-0${variant}.ogg`),
    "leviathan-hit": [1, 2, 3, 4].map((variant) => `/assets/audio/sfx/leviathan-hit-0${variant}.ogg`),
};

export const sfxVolume = 1;

const sfxEnabledStorageKey = "hell-must-survive:sfx-enabled";
const sfxVolumeStorageKey = "hell-must-survive:sfx-volume";
const minimumSfxVolume = 0.01;
const sampledSfxGains: Readonly<Record<SampledSfxCue, number>> = {
    "synergy-defender": 0.3,
    "synergy-hunger": 0.3,
    "synergy-maw": 0.3,
    "synergy-activation": 0.3,
    "synergy-ignite": 0.3,
    "synergy-charge": 0.3,
    "synergy-charge-2": 0.3,
    "synergy-charge-3": 0.3,
    "synergy-prepare": 0.3,
    "synergy-pulse": 0.3,
    "synergy-hatch": 0.3,
    "synergy-burst": 0.3,

    "gate-damage": 0.55,
    "leviathan-attack": 0.42,
    "leviathan-hit": 0.5,
};

interface ToneStep {
    readonly frequency: number;
    readonly offsetSeconds: number;
    readonly durationSeconds: number;
    readonly gain: number;
    readonly wave: OscillatorType;
}

const cuePlans: Readonly<Record<AudioCue, readonly ToneStep[]>> = {
    "synergy-defender": [],
    "synergy-hunger": [],
    "synergy-maw": [],
    "synergy-activation": [],
    "synergy-ignite": [],
    "synergy-charge": [],
    "synergy-charge-2": [],
    "synergy-charge-3": [],
    "synergy-prepare": [],
    "synergy-pulse": [],
    "synergy-hatch": [],
    "synergy-burst": [],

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
    "gate-execution": [
        { frequency: 96, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.06, wave: "sawtooth" },
        { frequency: 192, offsetSeconds: 0.04, durationSeconds: 0.14, gain: 0.04, wave: "triangle" },
    ],
    "gate-impact": [
        { frequency: 58, offsetSeconds: 0, durationSeconds: 0.22, gain: 0.075, wave: "square" },
        { frequency: 174, offsetSeconds: 0.025, durationSeconds: 0.14, gain: 0.04, wave: "triangle" },
    ],
    "gate-sustain": [
        { frequency: 138, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.04, wave: "sine" },
        { frequency: 276, offsetSeconds: 0.07, durationSeconds: 0.2, gain: 0.035, wave: "triangle" },
    ],
    "phase-change": [
        { frequency: 165, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.07, wave: "square" },
        { frequency: 220, offsetSeconds: 0.16, durationSeconds: 0.28, gain: 0.07, wave: "square" },
    ],
    boss: [
        { frequency: 82, offsetSeconds: 0, durationSeconds: 0.8, gain: 0.12, wave: "sawtooth" },
        { frequency: 123, offsetSeconds: 0.22, durationSeconds: 0.68, gain: 0.09, wave: "square" },
    ],
    "leviathan-attack": [
        { frequency: 128, offsetSeconds: 0, durationSeconds: 0.11, gain: 0.055, wave: "sawtooth" },
        { frequency: 240, offsetSeconds: 0.025, durationSeconds: 0.08, gain: 0.035, wave: "triangle" },
    ],
    "leviathan-hit": [{ frequency: 74, offsetSeconds: 0, durationSeconds: 0.14, gain: 0.07, wave: "square" }],
    "gluttony-attack": [
        { frequency: 92, offsetSeconds: 0, durationSeconds: 0.2, gain: 0.075, wave: "sawtooth" },
        { frequency: 58, offsetSeconds: 0.08, durationSeconds: 0.18, gain: 0.055, wave: "square" },
    ],
    "gluttony-impact": [
        { frequency: 62, offsetSeconds: 0, durationSeconds: 0.2, gain: 0.08, wave: "sawtooth" },
        { frequency: 124, offsetSeconds: 0.02, durationSeconds: 0.12, gain: 0.04, wave: "triangle" },
    ],
    "gluttony-heal": [
        { frequency: 180, offsetSeconds: 0, durationSeconds: 0.16, gain: 0.04, wave: "sine" },
        { frequency: 270, offsetSeconds: 0.08, durationSeconds: 0.18, gain: 0.035, wave: "sine" },
    ],
    "abyss-attack": [
        { frequency: 116, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.06, wave: "triangle" },
        { frequency: 72, offsetSeconds: 0.05, durationSeconds: 0.2, gain: 0.045, wave: "sawtooth" },
    ],
    "abyss-pull": [
        { frequency: 150, offsetSeconds: 0, durationSeconds: 0.22, gain: 0.05, wave: "sine" },
        { frequency: 64, offsetSeconds: 0.04, durationSeconds: 0.24, gain: 0.055, wave: "triangle" },
    ],
    "infantry-attack": [
        { frequency: 132, offsetSeconds: 0, durationSeconds: 0.12, gain: 0.05, wave: "square" },
        { frequency: 210, offsetSeconds: 0.025, durationSeconds: 0.08, gain: 0.035, wave: "triangle" },
    ],
    "infantry-impact": [{ frequency: 76, offsetSeconds: 0, durationSeconds: 0.14, gain: 0.065, wave: "square" }],
    "ranged-support-attack": [
        { frequency: 248, offsetSeconds: 0, durationSeconds: 0.16, gain: 0.045, wave: "triangle" },
        { frequency: 372, offsetSeconds: 0.05, durationSeconds: 0.13, gain: 0.035, wave: "sine" },
    ],
    "ranged-support-impact": [
        { frequency: 118, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.055, wave: "sawtooth" },
        { frequency: 236, offsetSeconds: 0.03, durationSeconds: 0.12, gain: 0.035, wave: "triangle" },
    ],
    "heavy-attack": [
        { frequency: 64, offsetSeconds: 0, durationSeconds: 0.24, gain: 0.08, wave: "sawtooth" },
        { frequency: 96, offsetSeconds: 0.06, durationSeconds: 0.18, gain: 0.05, wave: "square" },
    ],
    "heavy-impact": [
        { frequency: 46, offsetSeconds: 0, durationSeconds: 0.3, gain: 0.1, wave: "sawtooth" },
        { frequency: 92, offsetSeconds: 0.04, durationSeconds: 0.2, gain: 0.055, wave: "square" },
    ],
    "hellspawn-birth": [
        { frequency: 84, offsetSeconds: 0, durationSeconds: 0.22, gain: 0.055, wave: "sawtooth" },
        { frequency: 168, offsetSeconds: 0.06, durationSeconds: 0.16, gain: 0.035, wave: "triangle" },
    ],
    "hellspawn-attack": [
        { frequency: 116, offsetSeconds: 0, durationSeconds: 0.12, gain: 0.05, wave: "sawtooth" },
        { frequency: 58, offsetSeconds: 0.035, durationSeconds: 0.14, gain: 0.04, wave: "square" },
    ],
    "hellspawn-impact": [
        { frequency: 68, offsetSeconds: 0, durationSeconds: 0.18, gain: 0.065, wave: "square" },
        { frequency: 204, offsetSeconds: 0.02, durationSeconds: 0.1, gain: 0.03, wave: "triangle" },
    ],
    "gabriel-event": [
        { frequency: 196, offsetSeconds: 0, durationSeconds: 0.3, gain: 0.065, wave: "triangle" },
        { frequency: 392, offsetSeconds: 0.08, durationSeconds: 0.34, gain: 0.055, wave: "sine" },
    ],
    "gabriel-attack": [
        { frequency: 146, offsetSeconds: 0, durationSeconds: 0.2, gain: 0.06, wave: "sawtooth" },
        { frequency: 438, offsetSeconds: 0.04, durationSeconds: 0.16, gain: 0.045, wave: "triangle" },
    ],
    "gabriel-impact": [
        { frequency: 73, offsetSeconds: 0, durationSeconds: 0.24, gain: 0.075, wave: "square" },
        { frequency: 292, offsetSeconds: 0.025, durationSeconds: 0.18, gain: 0.045, wave: "triangle" },
    ],
    "corruption-activation": [
        { frequency: 104, offsetSeconds: 0, durationSeconds: 0.22, gain: 0.055, wave: "sawtooth" },
        { frequency: 208, offsetSeconds: 0.05, durationSeconds: 0.18, gain: 0.035, wave: "triangle" },
    ],
    "corruption-active": [
        { frequency: 132, offsetSeconds: 0, durationSeconds: 0.14, gain: 0.035, wave: "sine" },
        { frequency: 66, offsetSeconds: 0.03, durationSeconds: 0.16, gain: 0.025, wave: "triangle" },
    ],
    "corruption-impact": [
        { frequency: 58, offsetSeconds: 0, durationSeconds: 0.2, gain: 0.065, wave: "square" },
        { frequency: 174, offsetSeconds: 0.025, durationSeconds: 0.13, gain: 0.035, wave: "triangle" },
    ],
    "corruption-heal": [
        { frequency: 164, offsetSeconds: 0, durationSeconds: 0.17, gain: 0.04, wave: "sine" },
        { frequency: 246, offsetSeconds: 0.07, durationSeconds: 0.2, gain: 0.035, wave: "sine" },
    ],
    "corruption-threshold": [
        { frequency: 78, offsetSeconds: 0, durationSeconds: 0.42, gain: 0.075, wave: "sawtooth" },
        { frequency: 234, offsetSeconds: 0.1, durationSeconds: 0.34, gain: 0.05, wave: "triangle" },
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

const retainedProgressionCues = new Set<AudioCue>([
    "level-up", "awakens", "ascendant", "gate-draft", "gate-ascension", "phase-change", "win", "loss",
]);

const directLeviathanAttackCues = new Set<AudioCue>([
    "leviathan-attack", "gluttony-attack", "gluttony-impact", "abyss-attack", "abyss-pull",
]);

export function resolveAudibleCue(cue: AudioCue): AudioCue | undefined {
    if (cue.startsWith("synergy-") || retainedProgressionCues.has(cue) || cue === "gate-damage" || cue === "leviathan-hit") {
        return cue;
    }
    return directLeviathanAttackCues.has(cue) ? "leviathan-attack" : undefined;
}

interface EventSource {
    on(event: string, listener: (cue: AudioCue) => void): unknown;
    off(event: string, listener: (cue: AudioCue) => void): unknown;
}

interface UnlockTarget {
    addEventListener(type: string, listener: EventListener, options?: AddEventListenerOptions): void;
    removeEventListener(type: string, listener: EventListener, options?: EventListenerOptions): void;
}

interface SfxStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
}

type SampledSfxBuffers = ReadonlyMap<SampledSfxCue, readonly AudioBuffer[]>;
type SampledSfxLoader = (context: AudioContext) => Promise<SampledSfxBuffers>;

const maximumFrameGain = 0.18;

function getCueFamily(cue: AudioCue): string {
    if (cue.startsWith("synergy-charge")) return "synergy-charge";
    if (cue.startsWith("gluttony-")) return "gluttony";
    if (cue.startsWith("abyss-")) return "abyss";
    if (cue.startsWith("leviathan-")) return "leviathan";
    if (cue.startsWith("infantry-")) return "infantry";
    if (cue.startsWith("ranged-support-")) return "ranged-support";
    if (cue.startsWith("heavy-")) return "heavy";
    if (cue === "hellspawn-attack") return "hellspawn-execution";
    if (cue === "hellspawn-impact") return "hellspawn-result";
    if (cue === "hellspawn-birth") return "hellspawn-birth";
    if (cue.startsWith("gabriel-")) return "gabriel";
    if (cue === "corruption-impact" || cue === "corruption-heal") return "corruption-result";
    if (cue.startsWith("corruption-")) return "corruption-execution";
    if (cue === "gate-execution" || cue === "gate-impact") return "gate-action";
    if (cue === "gate-sustain") return "gate-sustain";
    return cue;
}

function getCuePriority(cue: AudioCue): number {
    return cue.endsWith("impact") || cue.endsWith("heal") || cue.endsWith("hit") || cue.endsWith("pull") ? 2 : 1;
}

export class ProceduralAudioController {
    private context: AudioContext | undefined;
    private readonly synergyVoices = new Map<AudioBufferSourceNode, number>();
    private unlocked = false;
    private destroyed = false;
    private flushScheduled = false;
    private samplesLoading = false;
    private enabled: boolean;
    private volume: number;
    private masterGain: GainNode | undefined;
    private sampledBuffers: SampledSfxBuffers = new Map();
    private readonly pendingCues = new Map<string, AudioCue>();
    private readonly lastPlayedAt = new Map<string, number>();
    private readonly nextSampleIndices = new Map<SampledSfxCue, number>();

    public constructor(
        private readonly events: EventSource,
        private readonly unlockTarget: UnlockTarget,
        private readonly createContext: () => AudioContext = () => new AudioContext(),
        private readonly storage: SfxStorage | undefined = resolveSfxStorage(),
        private readonly loadSamples: SampledSfxLoader = loadSampledSfx,
    ) {
        this.enabled = this.readEnabled();
        this.volume = this.readVolume();
        events.on("audio-cue", this.handleCue);
        events.on("synergy-audio-stop", this.stopSynergyAudio);
        unlockTarget.addEventListener("pointerdown", this.unlock, { passive: true });
        unlockTarget.addEventListener("keydown", this.unlock);
    }

    public destroy(): void {
        this.destroyed = true;
        this.pendingCues.clear();
        this.events.off("audio-cue", this.handleCue);
        this.events.off("synergy-audio-stop", this.stopSynergyAudio);
        this.stopSynergyAudio();
        this.unlockTarget.removeEventListener("pointerdown", this.unlock);
        this.unlockTarget.removeEventListener("keydown", this.unlock);
        void this.context?.close().catch(() => undefined);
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

    public setEnabled(enabled: boolean): void {
        if (this.destroyed || enabled === this.enabled) {
            return;
        }
        this.enabled = enabled;
        if (!enabled) this.stopSynergyAudio();
        this.updateMasterGain();
        try {
            this.storage?.setItem(sfxEnabledStorageKey, String(enabled));
        } catch {
            // Ustawienie nadal działa w bieżącej sesji, gdy pamięć przeglądarki jest niedostępna.
        }
    }

    public setVolume(volume: number): void {
        if (this.destroyed) {
            return;
        }
        this.volume = clampSfxVolume(volume);
        this.updateMasterGain();
        try {
            this.storage?.setItem(sfxVolumeStorageKey, String(this.volume));
        } catch {
            // Poziom nadal działa w bieżącej sesji, gdy pamięć przeglądarki jest niedostępna.
        }
    }

    private readonly unlock = (): void => {
        if (this.unlocked) {
            return;
        }
        try {
            this.context ??= this.createContext();
            void this.context.resume().then(() => {
                if (this.destroyed) {
                    return;
                }
                this.unlocked = this.context?.state === "running";
                if (this.unlocked && this.context !== undefined) {
                    this.ensureMasterGain(this.context);
                    this.ensureSamplesLoaded(this.context);
                }
            }).catch(() => undefined);
        } catch {
            this.unlocked = false;
        }
    };

    private readonly handleCue = (cue: AudioCue): void => {
        const context = this.context;
        const audibleCue = resolveAudibleCue(cue);
        if (this.destroyed || !this.enabled || !this.unlocked || context === undefined
            || context.state !== "running" || audibleCue === undefined) {
            return;
        }
        const family = getCueFamily(audibleCue);
        const pending = this.pendingCues.get(family);
        if (pending === undefined || getCuePriority(audibleCue) > getCuePriority(pending)) {
            this.pendingCues.set(family, audibleCue);
        }
        if (!this.flushScheduled) {
            this.flushScheduled = true;
            queueMicrotask(this.flushPendingCues);
        }
    };

    private readonly flushPendingCues = (): void => {
        this.flushScheduled = false;
        const context = this.context;
        if (this.destroyed || !this.enabled || !this.unlocked || context === undefined || context.state !== "running") {
            this.pendingCues.clear();
            return;
        }
        const now = context.currentTime;
        const cues = [...this.pendingCues.entries()].flatMap(([family, cue]) => {
            const cooldown = (cue === "synergy-maw" || cue === "synergy-defender" || cue === "synergy-hunger") ? 0.3 : cue === "synergy-ignite" ? 0.5 : cue === "synergy-hatch" ? 0.3 : cue === "synergy-burst" ? 0.25 : cue === "souls" ? 0.035
                : cue === "gate-damage" ? 0.16
                    : family === "leviathan" ? 0.06
                        : family === "gluttony" || family === "abyss" || family.startsWith("hellspawn-") ? 0.09
                            : family === "infantry" || family === "ranged-support" || family === "heavy" ? 0.08
                                : family === "gabriel" ? 0.1
                                    : family.startsWith("corruption-") ? 0.14
                                        : family.startsWith("gate-") ? 0.12 : 0;
            return now - (this.lastPlayedAt.get(family) ?? -Infinity) < cooldown ? [] : [{ family, cue }];
        });
        this.pendingCues.clear();
        const requestedGain = cues.reduce((total, { cue }) => total
            + cuePlans[cue].reduce((cueTotal, step) => cueTotal + step.gain, 0), 0);
        const gainScale = requestedGain > 0 ? Math.min(1, maximumFrameGain / requestedGain) : 1;
        const warningPresent = cues.some(({ cue }) => cue === "gate-damage" || cue === "leviathan-hit");
        for (const { family, cue } of cues) {
            if (warningPresent && cue.startsWith("synergy-")) continue;
            this.lastPlayedAt.set(family, now);
            this.playCue(context, cue, now, gainScale);
        }
    };

    private playCue(context: AudioContext, cue: AudioCue, now: number, gainScale: number): void {
        if (isSampledSfxCue(cue) && this.playSampledCue(context, cue, now, gainScale)) {
            return;
        }
        const masterGain = this.ensureMasterGain(context);
        for (const step of cuePlans[cue]) {
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            const startsAt = now + step.offsetSeconds;
            const endsAt = startsAt + step.durationSeconds;
            oscillator.type = step.wave;
            oscillator.frequency.setValueAtTime(step.frequency, startsAt);
            oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, step.frequency * 0.82), endsAt);
            gain.gain.setValueAtTime(0.0001, startsAt);
            gain.gain.exponentialRampToValueAtTime(step.gain * gainScale, startsAt + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, endsAt);
            oscillator.connect(gain).connect(masterGain);
            oscillator.start(startsAt);
            oscillator.stop(endsAt + 0.01);
        }
    }

    private readonly stopSynergyAudio = (): void => {
        for (const [source] of this.synergyVoices) source.stop();
        this.synergyVoices.clear();
        for (const [family, cue] of this.pendingCues) if (cue.startsWith("synergy-")) this.pendingCues.delete(family);
    };

    private playSampledCue(context: AudioContext, cue: SampledSfxCue, now: number, gainScale: number): boolean {
        const buffers = this.sampledBuffers.get(cue);
        if (buffers === undefined || buffers.length === 0) {
            return false;
        }
        const synergy = cue.startsWith("synergy-");
        const priority = cue === "synergy-burst" || cue === "synergy-hatch" ? 0 : cue === "synergy-ignite" || cue.startsWith("synergy-charge") ? 1 : 2;
        if (synergy && this.synergyVoices.size >= 3) {
            const lowest = [...this.synergyVoices].sort((a, b) => a[1] - b[1])[0]!;
            if (lowest[1] >= priority) return true;
            lowest[0].stop();
            this.synergyVoices.delete(lowest[0]);
        }
        if (cue === "gate-damage" || cue === "leviathan-hit") this.stopSynergyAudio();
        const index = this.nextSampleIndices.get(cue) ?? 0;
        const source = context.createBufferSource();
        const gain = context.createGain();
        source.buffer = buffers[index % buffers.length];
        if (cue === "synergy-charge-2" || cue === "synergy-charge-3") source.playbackRate.setValueAtTime(cue.endsWith("2") ? 1.08 : 1.16, now);
        gain.gain.setValueAtTime(sampledSfxGains[cue] * gainScale, now);
        source.connect(gain).connect(this.ensureMasterGain(context));
        if (synergy) {
            this.synergyVoices.set(source, priority);
            source.onended = () => this.synergyVoices.delete(source);
        }
        source.start(now);
        this.nextSampleIndices.set(cue, (index + 1) % buffers.length);
        return true;
    }

    private ensureMasterGain(context: AudioContext): GainNode {
        if (this.masterGain === undefined) {
            this.masterGain = context.createGain();
            this.masterGain.connect(context.destination);
            this.updateMasterGain();
        }
        return this.masterGain;
    }

    private updateMasterGain(): void {
        const context = this.context;
        if (context !== undefined && this.masterGain !== undefined) {
            this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, context.currentTime);
        }
    }

    private ensureSamplesLoaded(context: AudioContext): void {
        if (this.samplesLoading) {
            return;
        }
        this.samplesLoading = true;
        void this.loadSamples(context).then((buffers) => {
            if (!this.destroyed) {
                this.sampledBuffers = buffers;
            }
        }).catch(() => undefined);
    }

    private readEnabled(): boolean {
        try {
            return this.storage?.getItem(sfxEnabledStorageKey) !== "false";
        } catch {
            return true;
        }
    }

    private readVolume(): number {
        try {
            const storedVolume = this.storage?.getItem(sfxVolumeStorageKey);
            return storedVolume === null || storedVolume === undefined
                ? sfxVolume
                : clampSfxVolume(Number(storedVolume));
        } catch {
            return sfxVolume;
        }
    }
}

async function loadSampledSfx(context: AudioContext): Promise<SampledSfxBuffers> {
    const decoded = new Map<SampledSfxCue, readonly AudioBuffer[]>();
    await Promise.all((Object.entries(sampledSfxPaths) as [SampledSfxCue, readonly string[]][]).map(async ([cue, paths]) => {
        const buffers = (await Promise.all(paths.map(async (path) => {
            try {
                const response = await fetch(path);
                if (!response.ok) {
                    return undefined;
                }
                return await context.decodeAudioData(await response.arrayBuffer());
            } catch {
                return undefined;
            }
        }))).filter((buffer): buffer is AudioBuffer => buffer !== undefined);
        if (buffers.length > 0) {
            decoded.set(cue, buffers);
        }
    }));
    return decoded;
}

function isSampledSfxCue(cue: AudioCue): cue is SampledSfxCue {
    return cue in sampledSfxPaths;
}

function clampSfxVolume(volume: number): number {
    return Number.isFinite(volume) ? Math.min(1, Math.max(minimumSfxVolume, volume)) : sfxVolume;
}

function resolveSfxStorage(): SfxStorage | undefined {
    try {
        return typeof window === "undefined" ? undefined : window.localStorage;
    } catch {
        return undefined;
    }
}
