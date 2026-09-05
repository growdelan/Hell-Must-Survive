import { describe, expect, it } from "vitest";

import { createDefaultMetaProfile, decodeMetaProfile, maximumRecentSettlements } from "./MetaProfile";

describe("MetaProfileV1", () => {
    it("tworzy głęboko zamrożony profil bez domniemanych historycznych zwycięstw", () => {
        const profile = createDefaultMetaProfile();

        expect(profile.schemaVersion).toBe(1);
        expect(profile.ember.balance).toBe(0);
        expect(profile.circleEntitlements).toEqual([]);
        expect(profile.circleRecords).toEqual({});
        expect(profile.demons.leviathan?.purchasedVariants).toEqual(["infernal-rebirth"]);
        expect(Object.isFrozen(profile)).toBe(true);
        expect(Object.isFrozen(profile.demons.leviathan?.paths.gluttony)).toBe(true);
    });

    it("wraca do bezpiecznego profilu dla uszkodzonego JSON i obcej wersji", () => {
        const corrupt = decodeMetaProfile("{");
        const unsupported = decodeMetaProfile(JSON.stringify({ schemaVersion: 99, ember: { balance: 999 } }));

        expect(corrupt.profile).toEqual(createDefaultMetaProfile());
        expect(corrupt.warnings).not.toHaveLength(0);
        expect(unsupported.profile.ember.balance).toBe(0);
        expect(unsupported.profile.circleEntitlements).toEqual([]);
    });

    it("odzyskuje legalne fragmenty, ogranicza liczby i pomija nieznane identyfikatory", () => {
        const recentSettlementIds = Array.from({ length: 140 }, (_, index) => `settlement-${index}`);
        const decoded = decodeMetaProfile(JSON.stringify({
            schemaVersion: 1,
            ember: { balance: -3, totalEarned: 12.9, totalSpent: "bad" },
            unlockedPactRanks: { "broken-bastion": 8, "blood-price": 2, "unbroken-champion": 0 },
            demons: {
                leviathan: {
                    paths: { gluttony: { awakened: true, ascendant: false } },
                    purchasedVariants: ["infernal-rebirth", "event-horizon", "unknown-variant"],
                    unlockedCosmetics: ["aura-gluttony", '"><img src=x onerror=alert(1)>'],
                    masteryMarkers: ["condemnation-3", "unknown-marker"],
                },
            },
            recentSettlementIds,
            lastRunSelection: {
                demonId: "unknown-demon",
                circleId: "unknown-circle",
                arenaId: "unknown-arena",
                awakensVariants: {
                    gluttony: "event-horizon",
                    abyss: "event-horizon",
                    hellspawn: "brood-bloom",
                },
                pactRanks: { "broken-bastion": -2, "blood-price": 2, "unbroken-champion": 7 },
                cosmeticId: "locked-aura",
            },
        }));

        expect(decoded.profile.ember).toEqual({ balance: 0, totalEarned: 12, totalSpent: 0 });
        expect(decoded.profile.unlockedPactRanks).toEqual({
            "broken-bastion": 3,
            "blood-price": 2,
            "unbroken-champion": 0,
        });
        expect(decoded.profile.demons.leviathan?.paths.gluttony.awakened).toBe(true);
        expect(decoded.profile.demons.leviathan?.purchasedVariants).toEqual(["infernal-rebirth", "event-horizon"]);
        expect(decoded.profile.demons.leviathan?.unlockedCosmetics).toEqual(["aura-gluttony"]);
        expect(decoded.profile.demons.leviathan?.masteryMarkers).toEqual(["condemnation-3"]);
        expect(decoded.profile.lastRunSelection).toMatchObject({
            demonId: "leviathan",
            circleId: "hell-gate",
            arenaId: "hell-gate-arena",
            awakensVariants: {
                gluttony: "infernal-rebirth",
                abyss: "event-horizon",
                hellspawn: "infernal-rebirth",
            },
            pactRanks: { "broken-bastion": 0, "blood-price": 2, "unbroken-champion": 0 },
        });
        expect(decoded.profile.lastRunSelection.cosmeticId).toBeUndefined();
        expect(decoded.profile.recentSettlementIds).toHaveLength(maximumRecentSettlements);
        expect(decoded.profile.recentSettlementIds[0]).toBe("settlement-12");
        expect(decoded.warnings).not.toHaveLength(0);
    });
});
