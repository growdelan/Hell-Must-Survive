import { describe, expect, it } from "vitest";

import { SeededRandom } from "./SeededRandom";
import { createUpgradeOffer, milestoneThreeUpgrades } from "./Upgrades";

describe("oferta upgrade'ów", () => {
    it("zwraca trzy różne legalne karty deterministycznie", () => {
        const first = createUpgradeOffer(milestoneThreeUpgrades, new Map(), new SeededRandom(42));
        const second = createUpgradeOffer(milestoneThreeUpgrades, new Map(), new SeededRandom(42));

        expect(first.map((card) => card.id)).toEqual(second.map((card) => card.id));
        expect(new Set(first.map((card) => card.id)).size).toBe(3);
    });

    it("usuwa kartę maksymalnej rangi i pokazuje całą pulę, gdy zostały mniej niż trzy", () => {
        const ranks = new Map(milestoneThreeUpgrades.map((upgrade) => [upgrade.id, upgrade.maxRank]));
        ranks.set("devouring-maw", 2);
        ranks.set("brood-preview", 1);

        const offer = createUpgradeOffer(milestoneThreeUpgrades, ranks, new SeededRandom(7));

        expect(offer.map((card) => card.id).sort()).toEqual(["brood-preview", "devouring-maw"]);
        expect(offer.find((card) => card.id === "devouring-maw")).toMatchObject({ currentRank: 2, nextRank: 3 });
    });
});
