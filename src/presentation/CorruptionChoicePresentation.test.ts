import { describe, expect, it } from "vitest";

import { corruptionChoicePayload } from "../corruption/CorruptionChoices";
import { corruptionChoiceLayout } from "./CorruptionArt";
import { getCorruptionChoiceText } from "./CorruptionChoicePresentation";

describe("podgląd ewolucji Corruption", () => {
    it("pokazuje progi 20/40/70 każdej specjalizacji w kolejności", () => {
        for (const [index, option] of corruptionChoicePayload.options.entries()) {
            const text = getCorruptionChoiceText(index, option);
            expect(option.evolution.map(({ threshold }) => threshold)).toEqual([20, 40, 70]);
            expect(text.indexOf("20% ")).toBeLessThan(text.indexOf("40% "));
            expect(text.indexOf("40% ")).toBeLessThan(text.indexOf("70% "));
        }
    });

    it("publikuje skróty zgodne z pełnymi wartościami specjalizacji", () => {
        expect(corruptionChoicePayload.options.map(({ id, description, evolution }) => ({
            id,
            description,
            evolution,
        }))).toEqual([
            {
                id: "crimson-dominion",
                description: "5%  Regen. 0,3% HP/s\nna Corruption.",
                evolution: [
                    { threshold: 20, description: "Plamy +30%; śmierć:\n+0,35% HP co 750 ms." },
                    { threshold: 40, description: "Otrzymywane obrażenia ×0,88." },
                    {
                        threshold: 70,
                        description: "Globalnie poza Exorcism:\nregen. 0,5%; plamy +55%;\nleczenie 0,6%; otrzym. ×0,78.",
                    },
                ],
            },
            {
                id: "abyssal-dominion",
                description: "5%  Zasięg ataków +15%\nna Corruption.",
                evolution: [
                    { threshold: 20, description: "Ruch: zwykli ×0,88;\nelity ×0,94." },
                    {
                        threshold: 40,
                        description: "Szczelina/3 s: 40 obrażeń;\nprzyciąg. zwykli/elity 60/20.",
                    },
                    {
                        threshold: 70,
                        description: "Globalnie poza Exorcism:\nzasięg +30%; ruch ×0,80/0,90;\nszczelina 80; przyciąg. 120/40.",
                    },
                ],
            },
            {
                id: "infernal-brood",
                description: "5%  Ogień 6 obrażeń/s\nna Corruption.",
                evolution: [
                    { threshold: 20, description: "Śmierć: 15% na Impa\nna 8 s." },
                    { threshold: 40, description: "Kolce/2,5 s: 32 obrażenia;\nzasięg 90." },
                    {
                        threshold: 70,
                        description: "Globalnie poza Exorcism:\nogień 12/s; Imp 30%;\nobrażenia Impów i kolców ×2.",
                    },
                ],
            },
        ]);
    });

    it("utrzymuje skrócony tekst w budżecie istniejącej karty mobile landscape", () => {
        const availableHeight = corruptionChoiceLayout.cardCenterY
            + corruptionChoiceLayout.cardHeight / 2
            - corruptionChoiceLayout.textY;
        const conservativeFontHeight = corruptionChoiceLayout.choiceFontSize + 4;

        for (const [index, option] of corruptionChoicePayload.options.entries()) {
            const text = getCorruptionChoiceText(index, option);
            const lines = text.split("\n");
            const conservativeHeight = lines.length * conservativeFontHeight
                + (lines.length - 1) * corruptionChoiceLayout.choiceLineSpacing;
            expect(lines.every((line) => line.length <= corruptionChoiceLayout.choiceCharactersPerLine)).toBe(true);
            expect(conservativeHeight).toBeLessThanOrEqual(availableHeight);
        }
    });
});
