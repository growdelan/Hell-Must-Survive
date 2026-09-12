import type { InputSource } from "./input/InputVector";
import type { PauseReason } from "./run/PauseReasons";
import type { RunSnapshot } from "./run/RunSession";
import type { UpgradeCard } from "./progression/Upgrades";
import type { AudioCue } from "./audio/ProceduralAudio";
import type { CorruptionSpecialization } from "./corruption/CorruptionProgression";
import type { GateDraftCard } from "./progression/GateDraft";

export const gameEvents = {
    runStartConfirmed: "run-start-confirmed",
    inputSourceChanged: "input-source-changed",
    pauseChanged: "pause-changed",
    settingsToggle: "settings-toggle",
    settingsClose: "settings-close",
    collectionToggle: "collection-toggle",
    collectionClose: "collection-close",
    touchVectorChanged: "touch-vector-changed",
    runSnapshotChanged: "run-snapshot-changed",
    gateWarning: "gate-warning",
    upgradeOfferChanged: "upgrade-offer-changed",
    upgradeChosen: "upgrade-chosen",
    upgradeUnlocked: "upgrade-unlocked",
    corruptionChoiceChanged: "corruption-choice-changed",
    corruptionSpecializationChosen: "corruption-specialization-chosen",
    gateDraftOfferChanged: "gate-draft-offer-changed",
    gateUpgradeChosen: "gate-upgrade-chosen",
    gateDraftSelectionCompleted: "gate-draft-selection-completed",
    gateAscended: "gate-ascended",
    gateAscensionCompleted: "gate-ascension-completed",
    crusadePhaseAnnounced: "crusade-phase-announced",
    audioCue: "audio-cue",
} as const;

export const registryKeys = {
    metaProfileController: "meta-profile-controller",
    pauseState: "pause-state",
    settingsOpen: "settings-open",
    runSnapshot: "run-snapshot",
    upgradeOffer: "upgrade-offer",
    corruptionChoice: "corruption-choice",
    gateDraftOffer: "gate-draft-offer",
} as const;

export interface PauseChangedPayload {
    readonly paused: boolean;
    readonly reasons: readonly PauseReason[];
}

export interface InputSourceChangedPayload {
    readonly source: InputSource;
}

export interface GateWarningPayload {
    readonly direction: "lewo" | "prawo" | "góra" | "dół";
    readonly offscreen?: boolean;
    readonly underAttack?: boolean;
    readonly thresholds?: readonly (50 | 25)[];
}

export interface CrusadePhaseAnnouncementPayload {
    readonly name: string;
}

export interface GateAscendedPayload {
    readonly activeTimeMs: number;
}

export type AudioCuePayload = AudioCue;

export type RunSnapshotPayload = RunSnapshot;
export interface UpgradeOfferPayload {
    readonly cards: readonly UpgradeCard[];
}

export interface GateDraftOfferPayload {
    readonly cards: readonly GateDraftCard[];
    readonly phaseName: string;
}

export interface UpgradeUnlockedPayload {
    readonly coreName: string;
    readonly unlockedNames: readonly string[];
}

export interface CorruptionChoiceOption {
    readonly id: CorruptionSpecialization;
    readonly name: string;
    readonly description: string;
    readonly evolution: readonly CorruptionEvolutionPreview[];
}

export interface CorruptionEvolutionPreview {
    readonly threshold: 20 | 40 | 70;
    readonly description: string;
}

export interface CorruptionChoicePayload {
    readonly options: readonly CorruptionChoiceOption[];
}
