import { describe, expect, it } from "vitest";

import { SeededRandom } from "./SeededRandom";
import { createUpgradeOffer, gluttonyUpgrades } from "./Upgrades";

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
});
