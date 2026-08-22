import { describe, expect, it } from "vitest";

import { CorruptionProgression } from "./CorruptionProgression";

describe("CorruptionProgression", () => {
    it("publikuje bieżące i monotoniczne maksymalne pokrycie oraz stan bonusu", () => {
        const progression = new CorruptionProgression();
        progression.updateCoverage(0.42);
        progression.updateBonusState("active");
        progression.updateCoverage(0.18);
        progression.updateBonusState("suppressed");

        expect(progression.getSnapshot()).toMatchObject({
            currentCoverage: 0.18,
            maximumCoverage: 0.42,
            stage: "infernal-growth",
            bonusState: "suppressed",
        });
        expect(progression.getSnapshot().thresholds.map((threshold) => threshold.reached))
            .toEqual([true, true, true, false]);
    });

    it("nowy model resetuje pokrycie, etap i bonus", () => {
        const previous = new CorruptionProgression();
        previous.updateCoverage(0.8);
        previous.updateBonusState("active");

        const restarted = new CorruptionProgression();

        expect(restarted.getSnapshot()).toMatchObject({
            currentCoverage: 0,
            maximumCoverage: 0,
            stage: "stain",
            bonusState: "inactive",
        });
    });

    it("ustawia dokładnie jeden obowiązkowy wybór przy pierwszym osiągnięciu 5%", () => {
        const progression = new CorruptionProgression();
        progression.updateCoverage(0.049);
        expect(progression.getSnapshot().pendingChoice).toBe(false);

        progression.updateCoverage(0.05);
        expect(progression.getSnapshot()).toMatchObject({ pendingChoice: true, stage: "blood-soil" });
        expect(progression.chooseSpecialization("abyssal-dominion")).toBe(true);
        expect(progression.getSnapshot()).toMatchObject({
            pendingChoice: false,
            specialization: "abyssal-dominion",
        });

        progression.updateCoverage(0);
        progression.updateCoverage(0.08);
        expect(progression.getSnapshot().pendingChoice).toBe(false);
        expect(progression.chooseSpecialization("crimson-dominion")).toBe(false);
        expect(progression.getRunSummary()).toMatchObject({
            highestStage: "blood-soil",
            specialization: "abyssal-dominion",
        });
    });

    it("nie cofa Infernal Growth po oczyszczeniu bieżącego pokrycia", () => {
        const progression = new CorruptionProgression();
        progression.updateCoverage(0.4);
        progression.updateCoverage(0.1);

        expect(progression.getSnapshot()).toMatchObject({
            currentCoverage: 0.1,
            maximumCoverage: 0.4,
            stage: "infernal-growth",
        });
        expect(progression.getSnapshot().thresholds[2]?.reached).toBe(true);
    });
});
