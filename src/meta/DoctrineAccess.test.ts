import { describe, expect, it } from "vitest";
import { areDoctrinesUnlocked, authorizeDoctrine } from "./DoctrineAccess";
import { createDefaultMetaProfile, decodeMetaProfile, encodeMetaProfile } from "./MetaProfile";
import { createRunInitialization } from "../run/RunInitialization";
import { createRunSeed } from "../progression/SeededRandom";

describe("dostęp do doktryn", () => {
    it("nie domniemywa wygranej z Żaru i autoryzuje także restart/replay", () => {
        const profile = createDefaultMetaProfile();
        const selection = { ...profile.lastRunSelection, doctrine: { id: "iron-siege", revision: "doctrines-v3" } } as const;
        expect(areDoctrinesUnlocked({ ...profile, ember: { balance: 900, totalEarned: 900, totalSpent: 0 } })).toBe(false);
        const authorized = authorizeDoctrine(selection, profile);
        expect(authorized.doctrine?.id).toBe("baseline");
        expect(authorized.doctrineWarning).toBeDefined();
        const run = createRunInitialization({ runSeed: createRunSeed(170, "replay"), selection: authorized,
            leviathanMaxHp: 420, gateMaxHp: 650, broodLimit: 10 });
        expect(run.metaConfig.doctrine?.id).toBe("baseline");
        expect(run.metaConfig.doctrineWarning).toBeDefined();
    });
    it("uznaje historyczny znacznik i rekord obecnej pary, zachowuje wybór po zapisie", () => {
        const defaults = createDefaultMetaProfile();
        for (const proof of [{ completedChallenges: ["first-victory"] }, {
            circleRecords: { "leviathan:hell-gate:hell-gate-arena": { completions: 1, victories: 1, highestWinningCondemnation: 0 } },
        }]) {
            const profile = { ...defaults, ...proof, lastRunSelection: { ...defaults.lastRunSelection,
                doctrine: { id: "holy-procession", revision: "doctrines-v3" } as const } };
            const decoded = decodeMetaProfile(encodeMetaProfile(profile)).profile;
            expect(areDoctrinesUnlocked(decoded)).toBe(true);
            expect(decoded.lastRunSelection.doctrine?.id).toBe("holy-procession");
        }
    });
    it("czyści zablokowany i nieobsługiwany wybór z widoczną przyczyną", () => {
        const defaults = createDefaultMetaProfile();
        for (const doctrine of [{ id: "holy-procession", revision: "doctrines-v3" }, { id: "bad", revision: "old" }]) {
            const decoded = decodeMetaProfile(JSON.stringify({ ...defaults, lastRunSelection: { ...defaults.lastRunSelection, doctrine } })).profile;
            expect(decoded.lastRunSelection.doctrine?.id).toBe("baseline");
            expect(decoded.lastRunSelection.doctrineWarning).toBeDefined();
        }
    });
});
