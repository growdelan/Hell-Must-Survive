import { describe, expect, it, vi } from "vitest";
import { LanguagePreference, languageStorageKey, translateText } from "./Language";
import { availableUpgrades } from "../progression/Upgrades";
import { gateUpgrades } from "../progression/GateUpgrades";
import { corruptionChoicePayload } from "../corruption/CorruptionChoices";
import { trialCatalog } from "../meta/TrialBook";
import { awakensVariantCatalog } from "../meta/VariantCatalog";
import { howToPlaySlides, aboutGameParagraphs } from "../presentation/StartScreenContent";

describe("language preference", () => {
    it("defaults to English, persists Polish and restores English independently of the profile", () => {
        const values = new Map<string, string>([["profile", "existing progress"]]);
        const storage = { getItem: (key: string) => values.get(key) ?? null,
            setItem: (key: string, value: string) => { values.set(key, value); } };
        const preference = new LanguagePreference(storage);
        expect(preference.get()).toBe("en");
        expect(preference.set("pl")).toBe(true);
        expect(new LanguagePreference(storage).get()).toBe("pl");
        preference.set("en");
        expect(new LanguagePreference(storage).get()).toBe("en");
        expect(values.get("profile")).toBe("existing progress");
        values.set(languageStorageKey, "fr");
        expect(new LanguagePreference(storage).get()).toBe("en");
    });

    it("keeps the session usable when storage is missing or throws, and releases listeners", () => {
        for (const storage of [undefined, { getItem: () => { throw new Error("blocked"); },
            setItem: () => { throw new Error("quota"); } }]) {
            const preference = new LanguagePreference(storage);
            const listener = vi.fn();
            const stop = preference.subscribe(listener);
            expect(preference.get()).toBe("en");
            expect(preference.set("pl")).toBe(false);
            expect(preference.get()).toBe("pl");
            expect(listener).toHaveBeenCalledOnce();
            stop();
            preference.set("en");
            expect(listener).toHaveBeenCalledOnce();
        }
    });
});

describe("player-facing English", () => {
    it("translates composed values without changing numbers, identifiers or proper names", () => {
        const source = "HP Wrót: 415/600 • RANGA II • Głód Ruiny: 17 wyzwoleń • Seed: 987654";
        expect(translateText(source, "en")).toBe("Gate HP: 415/600 • RANK II • Hunger of Ruin: 17 triggers • Seed: 987654");
        expect(translateText(source, "pl")).toBe(source);
        expect(translateText("Daniel Wyrzyński · Devouring Maw · myWrotaKey", "en"))
            .toBe("Daniel Wyrzyński · Devouring Maw · myWrotaKey");
        expect(translateText("WROTA PIEKŁA UPADŁY", "en")).toBe("THE GATES OF HELL HAVE FALLEN");
        expect(translateText("CZAS OBRONY", "en")).toBe("DEFENSE TIME");
        expect(translateText("Doktryna zapisana. START rozpocznie nowy run.", "en"))
            .toBe("Doctrine saved. START begins a new run.");
    });

    it("translates whole sentences even after report line wrapping", () => {
        expect(translateText("Powtórz ten seed, aby sprawdzić inną\n  ścieżkę buildu przeciw Gabrielowi.", "en"))
            .toBe("Replay this seed to try a different build path against Gabriel.");
        expect(translateText("5%  Regen. 0,3% HP/s\nna Corruption.", "en"))
            .toBe("5%  Regen. 0.3% HP/s\non Corruption.");
    });

    it("covers ability ranks, fortifications, Corruption, variants, trials and the tutorial", () => {
        const descriptions = [
            ...availableUpgrades.flatMap(upgrade => upgrade.descriptions),
            ...gateUpgrades.flatMap(upgrade => [upgrade.role, upgrade.description, upgrade.ascended.description,
                ...upgrade.ranks.map(rank => rank.description)]),
            ...corruptionChoicePayload.options.flatMap(option => [option.description, ...option.evolution.map(stage => stage.description)]),
            ...awakensVariantCatalog.map(variant => variant.mechanic),
            ...Object.values(trialCatalog).map(trial => trial.condition),
            ...howToPlaySlides.flatMap(slide => [...slide.paragraphs]), ...aboutGameParagraphs,
        ];
        for (const source of descriptions) {
            const translated = translateText(source, "en");
            expect(translated, source).not.toBe(source);
            expect(translated, source).not.toMatch(/[ąćęłńóśźż]/i);
            expect(translateText(source, "pl")).toBe(source);
        }
    });
});
