import { describe, expect, it } from "vitest";

import { availableUpgrades, hybridUpgrades, type UpgradeDefinition } from "../progression/Upgrades";
import {
    getUpgradePathLabel,
    getUpgradeRequirementLabel,
    getUpgradeUnlockMessage,
    mergeUpgradeUnlockPayload,
} from "./UpgradeCardPresentation";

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

    it.each([
        ["devouring-maw", "RDZEŃ • ODBLOKOWUJE 3 KART"],
        ["grasp-of-the-abyss", "RDZEŃ • ODBLOKOWUJE 4 KART"],
        ["infernal-spines", "RDZEŃ • ODBLOKOWUJE 0 KART"],
        ["feast-of-flesh", "WYMAGA: DEVOURING MAW ✓"],
        ["living-carcass", "WYMAGA: ŹRÓDŁA HELLSPAWNÓW ✓"],
        ["feeding-tentacles", "HYBRYDA • WYMAGA: 3 GLUTTONY + 3 ABYSS"],
    ])("pokazuje kontraktową etykietę karty %s", (upgradeId, expectedLabel) => {
        const card = availableUpgrades.find((upgrade) => upgrade.id === upgradeId)!;

        expect(getUpgradeRequirementLabel(card)).toBe(expectedLabel);
    });

    it("buduje dwie formy komunikatu odblokowania bez przypisywania kolców do źródeł pomiotu", () => {
        expect(getUpgradeUnlockMessage("Devouring Maw", ["Feast of Flesh", "Ruptured Belly"]))
            .toBe("ODBLOKOWANO: Feast of Flesh, Ruptured Belly");
        expect(getUpgradeUnlockMessage("Infernal Spines", []))
            .toBe("ODBLOKOWANO: AKTYWNY RDZEŃ INFERNAL SPINES");
    });

    it("agreguje odblokowania kilku rdzeni z jednej kolejki level-upów bez nadpisywania pierwszych", () => {
        const first = mergeUpgradeUnlockPayload(undefined, {
            coreName: "Devouring Maw",
            unlockedNames: ["Feast of Flesh", "Bottomless Stomach"],
        });
        const combined = mergeUpgradeUnlockPayload(first, {
            coreName: "Grasp of the Abyss",
            unlockedNames: ["Many-Armed Horror", "Feast of Flesh"],
        });

        expect(combined).toEqual({
            coreName: "Devouring Maw",
            unlockedNames: ["Feast of Flesh", "Bottomless Stomach", "Many-Armed Horror"],
        });
    });
});
