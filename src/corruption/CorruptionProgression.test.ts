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
});
