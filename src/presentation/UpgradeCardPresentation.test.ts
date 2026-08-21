import { describe, expect, it } from "vitest";

import { hybridUpgrades, type UpgradeDefinition } from "../progression/Upgrades";
import { getUpgradePathLabel } from "./UpgradeCardPresentation";

describe("etykieta ścieżek karty", () => {
    it("pokazuje pojedynczą ścieżkę zwykłej karty", () => {
        const card: Pick<UpgradeDefinition, "path" | "requiredPathPoints"> = { path: "hellspawn" };

        expect(getUpgradePathLabel(card)).toBe("HELLSPAWN");
    });

    it.each([
        ["feeding-tentacles", "GLUTTONY + ABYSS"],
        ["brood-feast", "GLUTTONY + HELLSPAWN"],
        ["tentacled-brood", "ABYSS + HELLSPAWN"],
    ])("pokazuje obie ścieżki hybrydy %s w stabilnej kolejności", (upgradeId, expectedLabel) => {
        const card = hybridUpgrades.find((upgrade) => upgrade.id === upgradeId);

        expect(card).toBeDefined();
        expect(getUpgradePathLabel(card!)).toBe(expectedLabel);
    });
});
