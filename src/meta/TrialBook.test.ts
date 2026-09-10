import { authorizeDoctrine } from "./DoctrineAccess";
import { RunSession } from "../run/RunSession";
import { MetaProfileController } from "./MetaProfileController";
import { MetaProfileStorage } from "./MetaProfileStorage";
import { describe, expect, it } from "vitest";
import { authorizeTrial, decodeTrial, normalizeTrialBook, trialRevision } from "./TrialBook";
import { createDefaultMetaProfile, decodeMetaProfile, encodeMetaProfile } from "./MetaProfile";
import { createReplayRunMetaConfig, createRunMetaConfig } from "./RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";

describe("Księga — zgodność profilu i konfiguracji", () => {
    it("zachowuje ekonomię starego profilu i normalizuje tylko wadliwe dane Księgi", () => {
        const profile = createDefaultMetaProfile();
        const decoded = decodeMetaProfile(JSON.stringify({ ...profile, ember: { balance: 99, totalEarned: 99, totalSpent: 0 },
            trialBook: { completed: ["T02", "unknown", "T02"], paths: ["abyss", "abyss", "unknown"], equippedTitle: "T01" },
            lastRunSelection: { ...profile.lastRunSelection, trial: { id: "T02", revision: "old" } } }));
        expect(decoded.profile.ember.balance).toBe(99);
        expect(decoded.profile.trialBook).toEqual({ completed: ["T02"], paths: ["abyss"] });
        expect(decoded.profile.lastRunSelection.trial).toBeUndefined();
        expect(decoded.profile.lastRunSelection.trialWarning).toBeTruthy();
        const { trialBook: _book, ...old } = profile;
        expect(decodeMetaProfile(JSON.stringify(old)).profile.trialBook).toEqual(normalizeTrialBook());
    });
    it("round-trip zachowuje cel, kroki i zdobyty tytuł; snapshot nie zmienia strumieni", () => {
        const profile = { ...createDefaultMetaProfile(), trialBook: normalizeTrialBook({ completed: ["T02"], paths: ["abyss"], equippedTitle: "T02" }) };
        const selection = { ...profile.lastRunSelection, trial: { id: "T01" as const, revision: trialRevision, synergyId: "doom-spores" as const } };
        expect(decodeMetaProfile(encodeMetaProfile({ ...profile, lastRunSelection: selection })).profile.lastRunSelection.trial).toEqual(selection.trial);
        const seed = createRunSeed(42, "crypto");
        const before = JSON.stringify(seed);
        const config = createRunMetaConfig(selection, seed, () => "id");
        expect(Object.isFrozen(config.trial)).toBe(true);
        expect(JSON.stringify(seed)).toBe(before);
        expect(config.seed).toBe(createRunMetaConfig(profile.lastRunSelection, seed, () => "id").seed);
    });
    it("wyposaża wyłącznie zdobyty tytuł, zachowuje po reload i odmawia awarii zapisu", () => {
        let saved: string | null = null;
        let fail = false;
        const storage = new MetaProfileStorage({ getItem: () => saved, setItem: (_key, value) => { if (fail) throw Error("disk"); saved = value; }, removeItem: () => { saved = null; } });
        const controller = new MetaProfileController(storage);
        expect(controller.setTrialTitle("T05")).toBe("locked");
        controller.replaceProfile({ ...controller.getState().profile, trialBook: normalizeTrialBook({ completed: ["T05"], paths: ["abyss", "gluttony"] }) });
        expect(controller.getRunSelection().equippedTitle).toBeUndefined();
        expect(controller.setTrialTitle("T05")).toBe("selected");
        const config = createRunMetaConfig(controller.getRunSelection(), createRunSeed(42, "crypto"));
        expect(new MetaProfileController(storage).getRunSelection().equippedTitle).toBe("T05");
        fail = true;
        expect(controller.setTrialTitle()).toBe("save-failed");
        expect(controller.getRunSelection().equippedTitle).toBe("T05");
        fail = false;
        expect(controller.setTrialTitle()).toBe("selected");
        expect(controller.getRunSelection().equippedTitle).toBeUndefined();
        expect(config.equippedTitle).toBe("T05");
        expect(controller.getState().profile.trialBook?.paths).toEqual(["abyss", "gluttony"]);
        expect(controller.reset()).toBe(true);
        expect(controller.getState().profile.trialBook).toEqual(normalizeTrialBook());
        const replay = createReplayRunMetaConfig(authorizeTrial(config, controller.getState().profile, []), createRunSeed(42, "replay"));
        expect(replay.equippedTitle).toBeUndefined();
        expect(config.equippedTitle).toBe("T05");
    });
    it("replay autoryzuje recepturę/doktrynę ponownie i nie przenosi aktywacji", () => {
        const profile = { ...createDefaultMetaProfile(), completedChallenges: ["first-formal-result", "first-victory"] };
        const selection = { ...profile.lastRunSelection, trial: { id: "T01" as const, revision: trialRevision, synergyId: "bastion-feast" as const } };
        const first = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650, trialSelection: selection });
        first.synergies.synchronize({ upgradeRanks: { "devouring-maw": 1 }, gateRanks: { soul_furnace: 1 } });
        expect(first.getSnapshot().trialProgress?.satisfied).toBe(true);
        const config = createRunMetaConfig(selection, createRunSeed(42, "crypto"), () => "first");
        const replay = createReplayRunMetaConfig(authorizeTrial(config, profile, ["bastion-feast"]), createRunSeed(42, "replay"), () => "next");
        expect(replay.seed).toBe(config.seed);
        expect(replay.settlementId).not.toBe(config.settlementId);
        expect(new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650, trialSelection: replay }).getSnapshot().trialProgress?.satisfied).toBe(false);
        expect(authorizeTrial(replay, profile, []).trial).toBeUndefined();
        const locked = { ...config, trial: { id: "T07" as const, revision: trialRevision }, doctrine: { id: "iron-siege" as const, revision: "old" } };
        const fallback = authorizeTrial(authorizeDoctrine(locked, profile), profile, []);
        expect(fallback.doctrine?.id).toBe("baseline");
        expect(fallback.trial).toBeUndefined();
        expect(fallback.seed).toBe(42);
    });
    it("zmiana doktryny zdejmuje konflikt, a błąd zapisu wyboru zachowuje poprzedni cel", () => {
        let saved: string | null = null;
        let fail = false;
        const storage = new MetaProfileStorage({ getItem: () => saved, setItem: (_key, value) => { if (fail) throw Error("disk"); saved = value; }, removeItem: () => { saved = null; } });
        const controller = new MetaProfileController(storage);
        controller.replaceProfile({ ...controller.getState().profile, completedChallenges: ["first-formal-result", "first-victory"] });
        controller.setDoctrine("iron-siege");
        expect(controller.setTrial({ id: "T07", revision: trialRevision })).toBe("selected");
        fail = true;
        expect(controller.setTrial({ id: "T02", revision: trialRevision })).toBe("save-failed");
        expect(controller.getRunSelection().trial?.id).toBe("T07");
        fail = false;
        controller.setDoctrine("holy-procession");
        expect(controller.getRunSelection().trial).toBeUndefined();
        expect(controller.getRunSelection().trialWarning).toContain("Zdjęto");
        expect(new MetaProfileController(storage).getRunSelection().trial).toBeUndefined();
    });
    it("odmawia nieodkrytej receptury i blokady świeżego profilu", () => {
        const profile = createDefaultMetaProfile();
        const selection = { ...profile.lastRunSelection, trial: { id: "T01" as const, revision: trialRevision, synergyId: "doom-spores" as const } };
        expect(authorizeTrial(selection, profile, ["doom-spores"]).trial).toBeUndefined();
        const unlocked = { ...profile, completedChallenges: ["first-formal-result"] };
        expect(authorizeTrial(selection, unlocked, []).trial).toBeUndefined();
        expect(authorizeTrial(selection, unlocked, ["doom-spores"]).trial).toEqual(selection.trial);
        expect(decodeTrial({ id: "T02", revision: trialRevision, synergyId: "doom-spores" })).toBeUndefined();
    });
});
