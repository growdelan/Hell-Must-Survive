import { describe, expect, it } from "vitest";

import { createDefaultMetaProfile, freezeMetaProfile } from "./MetaProfile";
import { createRunMetaConfig } from "./RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";
import { MetaProfileStorage, type MetaStorage } from "./MetaProfileStorage";
import { MetaProfileController } from "./MetaProfileController";
import {
    getAvailableContent,
    productionContentRegistry,
    selectContentEntry,
    shouldShowContentSelector,
    type ContentRegistry,
} from "./ContentRegistry";

const fixtureRegistry: ContentRegistry = {
    entries: [
        ...productionContentRegistry.entries,
        {
            id: "fixture-second-circle",
            demonId: "fixture-demon",
            circleId: "fixture-second-circle",
            arenaId: "fixture-second-arena",
            name: "Fixture · Drugi Krąg",
            supportedPacts: ["blood-price"],
            requiredEntitlement: "second-circle-entitlement",
        },
    ],
};

class MemoryStorage implements MetaStorage {
    private value: string | null = null;
    public getItem(): string | null { return this.value; }
    public setItem(_key: string, value: string): void { this.value = value; }
    public removeItem(): void { this.value = null; }
}

describe("rejestr zawartości", () => {
    it("nie pokazuje pustego selektora dla jedynej produkcyjnej pary", () => {
        expect(shouldShowContentSelector(productionContentRegistry)).toBe(false);
        expect(getAvailableContent(createDefaultMetaProfile(), productionContentRegistry)).toHaveLength(1);
    });

    it("udostępnia drugą parę po prawie i przekazuje stabilne identyfikatory do selekcji runu", () => {
        const base = createDefaultMetaProfile(fixtureRegistry);
        const fixtureDemon = base.demons["fixture-demon"]!;
        const profile = freezeMetaProfile({
            ...base,
            circleEntitlements: ["second-circle-entitlement"],
            unlockedPactRanks: { "broken-bastion": 3, "blood-price": 3, "unbroken-champion": 3 },
            demons: {
                ...base.demons,
                "fixture-demon": {
                    ...fixtureDemon,
                    purchasedVariants: [
                        "infernal-rebirth", "second-heart", "event-horizon", "brood-bloom",
                    ],
                    loadout: {
                        gluttony: "second-heart",
                        abyss: "event-horizon",
                        hellspawn: "brood-bloom",
                    },
                    unlockedCosmetics: ["aura-abyss"],
                    equippedCosmeticId: "aura-abyss",
                    record: { completions: 4, victories: 2, highestWinningCondemnation: 3 },
                },
            },
            lastRunSelection: {
                ...base.lastRunSelection,
                pactRanks: { "broken-bastion": 3, "blood-price": 2, "unbroken-champion": 1 },
            },
        });
        const available = getAvailableContent(profile, fixtureRegistry);
        const selection = selectContentEntry(profile, available[1]!);
        const config = createRunMetaConfig(selection, createRunSeed(99, "development"), () => "fixture-run");

        expect(shouldShowContentSelector(fixtureRegistry)).toBe(true);
        expect(config).toMatchObject({
            demonId: "fixture-demon",
            circleId: "fixture-second-circle",
            arenaId: "fixture-second-arena",
        });
        expect(config.pactRanks).toEqual({
            "broken-bastion": 0, "blood-price": 2, "unbroken-champion": 0,
        });
        expect(config.awakensVariants).toEqual(profile.demons["fixture-demon"]?.loadout);
        expect(config.cosmeticId).toBe("aura-abyss");

        const memory = new MemoryStorage();
        const storage = new MetaProfileStorage(memory, fixtureRegistry);
        const persisted = freezeMetaProfile({ ...profile, lastRunSelection: selection });
        expect(storage.save(persisted)).toBe(true);
        const reloaded = storage.load().profile;
        expect(reloaded.lastRunSelection).toEqual(selection);
        expect(reloaded.demons["fixture-demon"]?.record).toEqual({
            completions: 4, victories: 2, highestWinningCondemnation: 3,
        });
    });

    it("izoluje Kuźnię per demon i blokuje Pakt niewspierany przez wybrany Krąg", () => {
        const base = createDefaultMetaProfile(fixtureRegistry);
        const fixtureDemon = base.demons["fixture-demon"]!;
        const selection = selectContentEntry(freezeMetaProfile({
            ...base,
            unlockedPactRanks: { "broken-bastion": 3, "blood-price": 3, "unbroken-champion": 3 },
            demons: {
                ...base.demons,
                "fixture-demon": {
                    ...fixtureDemon,
                    paths: {
                        ...fixtureDemon.paths,
                        gluttony: { ...fixtureDemon.paths.gluttony, awakened: true },
                    },
                },
            },
        }), fixtureRegistry.entries[1]!);
        const profile = freezeMetaProfile({
            ...base,
            ember: { balance: 500, totalEarned: 500, totalSpent: 0 },
            unlockedPactRanks: { "broken-bastion": 3, "blood-price": 3, "unbroken-champion": 3 },
            demons: {
                ...base.demons,
                "fixture-demon": {
                    ...fixtureDemon,
                    paths: {
                        ...fixtureDemon.paths,
                        gluttony: { ...fixtureDemon.paths.gluttony, awakened: true },
                    },
                },
            },
            lastRunSelection: selection,
        });
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory, fixtureRegistry));
        expect(controller.replaceProfile(profile)).toBe(true);

        expect(controller.purchaseVariant("second-heart")).toBe("purchased");
        expect(controller.equipVariant("gluttony", "second-heart")).toBe("equipped");
        expect(controller.setPactRank("broken-bastion", 1)).toBe("unsupported");
        expect(controller.setPactRank("blood-price", 2)).toBe("selected");

        const updated = controller.getState().profile;
        expect(updated.demons["fixture-demon"]?.purchasedVariants).toContain("second-heart");
        expect(updated.demons["fixture-demon"]?.loadout.gluttony).toBe("second-heart");
        expect(updated.demons.leviathan).toEqual(profile.demons.leviathan);
        expect(updated.lastRunSelection.awakensVariants.gluttony).toBe("second-heart");
        expect(updated.lastRunSelection.pactRanks).toEqual({
            "broken-bastion": 0, "blood-price": 2, "unbroken-champion": 0,
        });
    });
});
