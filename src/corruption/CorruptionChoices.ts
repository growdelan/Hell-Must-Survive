import type { CorruptionChoicePayload } from "../gameEvents";

export const corruptionChoicePayload: CorruptionChoicePayload = Object.freeze({
    options: Object.freeze([
        Object.freeze({
            id: "crimson-dominion",
            name: "Crimson Dominion",
            description: "5%  Regen. 0,4% HP/s\nna Corruption.",
            evolution: Object.freeze([
                Object.freeze({ threshold: 20, description: "Plamy +35%; śmierć:\n+0,5% HP co 500 ms." }),
                Object.freeze({ threshold: 40, description: "Otrzymywane obrażenia ×0,85." }),
                Object.freeze({
                    threshold: 70,
                    description: "Globalnie poza Exorcism:\nregen. 0,8%; plamy +70%;\nleczenie 1%; otrzym. ×0,70.",
                }),
            ]),
        }),
        Object.freeze({
            id: "abyssal-dominion",
            name: "Abyssal Dominion",
            description: "5%  Zasięg ataków +15%\nna Corruption.",
            evolution: Object.freeze([
                Object.freeze({ threshold: 20, description: "Ruch: zwykli ×0,88;\nelity ×0,94." }),
                Object.freeze({ threshold: 40, description: "Szczelina/3 s: 40 obrażeń;\nprzyciąg. zwykli/elity 60/20." }),
                Object.freeze({
                    threshold: 70,
                    description: "Globalnie poza Exorcism:\nzasięg +30%; ruch ×0,76/0,88;\nszczelina 80; przyciąg. 120/40.",
                }),
            ]),
        }),
        Object.freeze({
            id: "infernal-brood",
            name: "Infernal Brood",
            description: "5%  Ogień 6 obrażeń/s\nna Corruption.",
            evolution: Object.freeze([
                Object.freeze({ threshold: 20, description: "Śmierć: 15% na Impa\nna 8 s." }),
                Object.freeze({ threshold: 40, description: "Kolce/2,5 s: 32 obrażenia;\nzasięg 90." }),
                Object.freeze({
                    threshold: 70,
                    description: "Globalnie poza Exorcism:\nogień 12/s; Imp 30%;\nobrażenia Impów i kolców ×2.",
                }),
            ]),
        }),
    ]),
});
