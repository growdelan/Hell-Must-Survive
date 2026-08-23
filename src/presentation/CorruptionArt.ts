import type { CorruptionSpecialization, CorruptionStage } from "../corruption/CorruptionProgression";

export type CorruptionTerrainLayerId = "base" | "living-hell" | "infernal-growth" | "hell-claims-all";

export interface CorruptionTerrainLayerPolicy {
    readonly id: CorruptionTerrainLayerId;
    readonly active: boolean;
    readonly alpha: number;
    readonly tint: number;
}

export const corruptionTerrainLayerCount = 4;

export const corruptionChoiceLayout = Object.freeze({
    viewportWidth: 1280,
    viewportHeight: 720,
    headingY: 145,
    cardCenters: Object.freeze([240, 640, 1040]),
    cardCenterY: 390,
    cardWidth: 350,
    cardHeight: 390,
    illustrationY: 263,
    illustrationSize: 120,
    textY: 325,
    choiceFontSize: 16,
    choiceLineSpacing: 3,
    choiceCharactersPerLine: 34,
});

const stageRanks: Readonly<Record<CorruptionStage, number>> = Object.freeze({
    stain: 0,
    "blood-soil": 0,
    "living-hell": 1,
    "infernal-growth": 2,
    "hell-claims-all": 3,
});

const specializationTints: Readonly<Record<CorruptionSpecialization, number>> = Object.freeze({
    "crimson-dominion": 0xffd0d0,
    "abyssal-dominion": 0xe0c6ff,
    "infernal-brood": 0xffd09a,
});

export function getCorruptionTerrainPolicy(
    stage: CorruptionStage,
    specialization?: CorruptionSpecialization,
): readonly CorruptionTerrainLayerPolicy[] {
    const rank = stageRanks[stage];
    const tint = specialization === undefined ? 0xffffff : specializationTints[specialization];
    return Object.freeze([
        Object.freeze({ id: "base", active: true, alpha: 0.58, tint: 0xffffff }),
        Object.freeze({ id: "living-hell", active: rank >= 1, alpha: 0.2, tint }),
        Object.freeze({ id: "infernal-growth", active: rank >= 2, alpha: 0.18, tint }),
        Object.freeze({ id: "hell-claims-all", active: rank >= 3, alpha: 0.2, tint }),
    ]);
}
