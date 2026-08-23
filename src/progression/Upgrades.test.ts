import { describe, expect, it } from "vitest";

import { SeededRandom } from "./SeededRandom";
import {
    abyssUpgrades,
    availableUpgrades,
    createUpgradeOffer,
    getLegalUpgradeDefinitions,
    gluttonyUpgrades,
    hellspawnUpgrades,
    hybridUpgrades,
    isImmediatelyFunctionalUpgrade,
} from "./Upgrades";

describe("oferta upgrade'ów", () => {
    it("zwraca trzy różne legalne karty deterministycznie", () => {
        const first = createUpgradeOffer(gluttonyUpgrades, new Map(), new SeededRandom(42));
        const second = createUpgradeOffer(gluttonyUpgrades, new Map(), new SeededRandom(42));

        expect(first.map((card) => card.id)).toEqual(second.map((card) => card.id));
        expect(first.map((card) => card.id).sort()).toEqual(["devouring-maw", "second-mouth"]);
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
        const ranks = new Map<string, number>([
            ["devouring-maw", 1],
            ["grasp-of-the-abyss", 1],
        ]);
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
        const ranks = new Map<string, number>([
            ["devouring-maw", 1],
            ["grasp-of-the-abyss", 1],
        ]);
        const offer = createUpgradeOffer(availableUpgrades, ranks, new SeededRandom(91), 3, {
            pathPoints: { gluttony: 3, abyss: 3, hellspawn: 0 },
            guaranteedUpgradeIds: ["feeding-tentacles", "feeding-tentacles"],
        });

        expect(offer.map((card) => card.id)).toContain("feeding-tentacles");
        expect(new Set(offer.map((card) => card.id))).toHaveLength(3);
    });

    it("pierwszą ofertę ogranicza do trzech rdzeni i zachowuje seedowaną kolejność", () => {
        const first = createUpgradeOffer(availableUpgrades, new Map(), new SeededRandom(303), 3, { firstOffer: true });
        const replay = createUpgradeOffer(availableUpgrades, new Map(), new SeededRandom(303), 3, { firstOffer: true });

        expect(first.map((card) => card.id).sort()).toEqual([
            "devouring-maw",
            "grasp-of-the-abyss",
            "infernal-spines",
        ]);
        expect(first.map((card) => card.id)).toEqual(replay.map((card) => card.id));
    });

    it.each([
        ["feast-of-flesh", "devouring-maw"],
        ["bottomless-stomach", "devouring-maw"],
        ["ruptured-belly", "devouring-maw"],
        ["many-armed-horror", "grasp-of-the-abyss"],
        ["drag-them-below", "grasp-of-the-abyss"],
        ["abyssal-reach", "grasp-of-the-abyss"],
        ["eyes-of-the-deep", "grasp-of-the-abyss"],
    ])("ukrywa %s do czasu zdobycia rdzenia %s", (dependentId, coreId) => {
        const withoutCore = getLegalUpgradeDefinitions(availableUpgrades, new Map(), {});
        const withCore = getLegalUpgradeDefinitions(availableUpgrades, new Map([[coreId, 1]]), {});

        expect(withoutCore.map((card) => card.id)).not.toContain(dependentId);
        expect(withCore.map((card) => card.id)).toContain(dependentId);
    });

    it("uznaje dokładnie pięć źródeł Hellspawnów dla Living Carcass, ale nie Infernal Spines", () => {
        const sources = ["brood-within", "parasitic-birth", "broodmother", "brood-feast", "tentacled-brood"];
        for (const sourceId of sources) {
            expect(getLegalUpgradeDefinitions(availableUpgrades, new Map([[sourceId, 1]]), {})
                .map((card) => card.id)).toContain("living-carcass");
        }
        expect(getLegalUpgradeDefinitions(availableUpgrades, new Map([["infernal-spines", 1]]), {})
            .map((card) => card.id)).not.toContain("living-carcass");
    });

    it("chroni prowadzącą ścieżkę i kartę samodzielną bez usuwania gwarantowanych hybryd", () => {
        const ranks = new Map<string, number>([
            ["devouring-maw", 1],
            ["grasp-of-the-abyss", 1],
        ]);
        const offer = createUpgradeOffer(availableUpgrades, ranks, new SeededRandom(404), 3, {
            pathPoints: { gluttony: 3, abyss: 3, hellspawn: 3 },
            leadingPath: "gluttony",
            protectImmediatelyFunctionalSlot: true,
            guaranteedUpgradeIds: ["feeding-tentacles", "tentacled-brood"],
        });

        expect(offer.some((card) => card.path === "gluttony")).toBe(true);
        expect(offer.some(isImmediatelyFunctionalUpgrade)).toBe(true);
        expect(offer.map((card) => card.id)).toContain("feeding-tentacles");
        expect(offer.map((card) => card.id)).toContain("tentacled-brood");
    });
});
