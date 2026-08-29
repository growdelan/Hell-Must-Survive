import type { CorruptionChoicePayload } from "../gameEvents";

export const corruptionChoicePayload: CorruptionChoicePayload = Object.freeze({
    options: Object.freeze([
        Object.freeze({
            id: "crimson-dominion",
            name: "Crimson Dominion",
            description: "5%  Regen. 0,3% HP/s\nna Corruption.",
            evolution: Object.freeze([
                Object.freeze({ threshold: 20, description: "Plamy +30%; śmierć:\n+0,35% HP co 750 ms." }),
                Object.freeze({ threshold: 40, description: "Otrzymywane obrażenia ×0,88." }),
                Object.freeze({
                    threshold: 70,
                    description: "Globalnie poza Exorcism:\nregen. 0,5%; plamy +55%;\nleczenie 0,6%; otrzym. ×0,78.",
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
                    description: "Globalnie poza Exorcism:\nzasięg +30%; ruch ×0,80/0,90;\nszczelina 80; przyciąg. 120/40.",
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
