import { describe, expect, it } from "vitest";

import { SeededRandom } from "./SeededRandom";
import {
    abyssUpgrades,
    availableUpgrades,
    createUpgradeOffer,
    gluttonyUpgrades,
    hellspawnUpgrades,
    hybridUpgrades,
} from "./Upgrades";

describe("oferta upgrade'ów", () => {
    it("zwraca trzy różne legalne karty deterministycznie", () => {
        const first = createUpgradeOffer(gluttonyUpgrades, new Map(), new SeededRandom(42));
        const second = createUpgradeOffer(gluttonyUpgrades, new Map(), new SeededRandom(42));

        expect(first.map((card) => card.id)).toEqual(second.map((card) => card.id));
        expect(new Set(first.map((card) => card.id)).size).toBe(3);
    });

    it("usuwa kartę maksymalnej rangi i pokazuje całą pulę, gdy zostały mniej niż trzy", () => {
        const ranks = new Map(gluttonyUpgrades.map((upgrade) => [upgrade.id, upgrade.maxRank]));
        ranks.set("devouring-maw", 2);
        ranks.set("second-mouth", 1);

        const offer = createUpgradeOffer(gluttonyUpgrades, ranks, new SeededRandom(7));

        expect(offer.map((card) => card.id).sort()).toEqual(["devouring-maw", "second-mouth"]);
        expect(offer.find((card) => card.id === "devouring-maw")).toMatchObject({ currentRank: 2, nextRank: 3 });
    });

    it("zawiera pięć kart Gluttony po trzy rangi", () => {
        expect(gluttonyUpgrades.map((upgrade) => upgrade.name)).toEqual([
            "Devouring Maw",
            "Feast of Flesh",
            "Bottomless Stomach",
            "Ruptured Belly",
            "Second Mouth",
        ]);
        expect(gluttonyUpgrades.every((upgrade) => upgrade.path === "gluttony" && upgrade.maxRank === 3)).toBe(true);
    });

    it("zawiera pięć kart Abyss po trzy rangi w seedowanej wspólnej puli", () => {
        expect(abyssUpgrades.map((upgrade) => upgrade.name)).toEqual([
            "Grasp of the Abyss",
            "Many-Armed Horror",
            "Drag Them Below",
            "Abyssal Reach",
            "Eyes of the Deep",
        ]);
        expect(abyssUpgrades.every((upgrade) => upgrade.path === "abyss" && upgrade.maxRank === 3)).toBe(true);
        expect(hellspawnUpgrades.map((upgrade) => upgrade.name)).toEqual([
            "Brood Within",
            "Parasitic Birth",
            "Infernal Spines",
            "Living Carcass",
            "Broodmother",
        ]);
        expect(hellspawnUpgrades.every((upgrade) => upgrade.path === "hellspawn" && upgrade.maxRank === 3)).toBe(true);
        expect(hybridUpgrades.map((upgrade) => upgrade.name)).toEqual([
            "Feeding Tentacles",
            "Brood Feast",
            "Tentacled Brood",
        ]);
        expect(hybridUpgrades.every((upgrade) => upgrade.maxRank === 1)).toBe(true);
        expect(availableUpgrades).toHaveLength(18);
        expect(createUpgradeOffer(availableUpgrades, new Map(), new SeededRandom(77)).map((card) => card.id))
            .toEqual(createUpgradeOffer(availableUpgrades, new Map(), new SeededRandom(77)).map((card) => card.id));
    });

    it("odblokowuje wyłącznie właściwe hybrydy przy wymaganym progu 3+3", () => {
        const ranks = new Map<string, number>();
        const belowThreshold = createUpgradeOffer(hybridUpgrades, ranks, new SeededRandom(2), 3, {
            pathPoints: { gluttony: 3, abyss: 2, hellspawn: 3 },
        });
        const eligible = createUpgradeOffer(hybridUpgrades, ranks, new SeededRandom(2), 3, {
            pathPoints: { gluttony: 3, abyss: 3, hellspawn: 2 },
        });

        expect(belowThreshold.map((card) => card.id)).toEqual(["brood-feast"]);
        expect(eligible.map((card) => card.id)).toEqual(["feeding-tentacles"]);
    });

    it("wymusza legalną hybrydę bez duplikowania kart w ofercie", () => {
        const offer = createUpgradeOffer(availableUpgrades, new Map(), new SeededRandom(91), 3, {
            pathPoints: { gluttony: 3, abyss: 3, hellspawn: 0 },
            guaranteedUpgradeIds: ["feeding-tentacles", "feeding-tentacles"],
        });

        expect(offer[0]!.id).toBe("feeding-tentacles");
        expect(new Set(offer.map((card) => card.id))).toHaveLength(3);
    });
});
