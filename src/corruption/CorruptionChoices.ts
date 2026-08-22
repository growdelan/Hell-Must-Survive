import type { CorruptionChoicePayload } from "../gameEvents";

export const corruptionChoicePayload: CorruptionChoicePayload = Object.freeze({
    options: Object.freeze([
        Object.freeze({
            id: "crimson-dominion",
            name: "Crimson Dominion",
            description: "Regeneruje 0,4% maksymalnego HP/s na aktywnym Corruption.",
        }),
        Object.freeze({
            id: "abyssal-dominion",
            name: "Abyssal Dominion",
            description: "Zwiększa zasięg bezpośrednich ataków o 15% na aktywnym Corruption.",
        }),
        Object.freeze({
            id: "infernal-brood",
            name: "Infernal Brood",
            description: "Zadaje wrogom na aktywnym Corruption 6 surowych obrażeń ognia/s.",
        }),
    ]),
});
