import { describe, expect, it } from "vitest";

import { MetaProfileController } from "./MetaProfileController";
import { createDefaultMetaProfile, type MetaProfileV1 } from "./MetaProfile";
import { MetaProfileStorage, metaProfileStorageKey, type MetaStorage } from "./MetaProfileStorage";
import { createDefaultRunMetaSelection, createRunMetaConfig } from "./RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";
import type { RunResult } from "../run/RunSession";

class MemoryStorage implements MetaStorage {
    public readonly values = new Map<string, string>();
    public throwOn: "get" | "set" | "remove" | undefined;

    public getItem(key: string): string | null {
        if (this.throwOn === "get") throw new Error("get failed");
        return this.values.get(key) ?? null;
    }

    public setItem(key: string, value: string): void {
        if (this.throwOn === "set") throw new Error("set failed");
        this.values.set(key, value);
    }

    public removeItem(key: string): void {
        if (this.throwOn === "remove") throw new Error("remove failed");
        this.values.delete(key);
    }
}

describe("magazyn profilu meta", () => {
    it("zapisuje cały profil pod jednym osobnym kluczem", () => {
        const memory = new MemoryStorage();
        const storage = new MetaProfileStorage(memory);

        expect(storage.save(createDefaultMetaProfile())).toBe(true);
        expect([...memory.values.keys()]).toEqual([metaProfileStorageKey]);
        expect(storage.load().profile).toEqual(createDefaultMetaProfile());
    });

    it("działa fail-open bez magazynu oraz przy błędzie odczytu", () => {
        expect(new MetaProfileStorage(undefined).load()).toMatchObject({ persistent: false });
        const memory = new MemoryStorage();
        memory.throwOn = "get";

        const loaded = new MetaProfileStorage(memory).load();
        expect(loaded.persistent).toBe(false);
        expect(loaded.profile).toEqual(createDefaultMetaProfile());
    });

    it("nie zatwierdza snapshotu kontrolera po błędzie zapisu", () => {
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory));
        const original = controller.getState().profile;
        const changed = { ...original, ember: { balance: 10, totalEarned: 10, totalSpent: 0 } };
        memory.throwOn = "set";

        expect(controller.replaceProfile(changed)).toBe(false);
        expect(controller.getState().profile).toBe(original);
        expect(controller.getState().persistent).toBe(false);
    });

    it("po zapisie przechowuje defensywny, głęboko niezmienny snapshot", () => {
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory));
        const mutable = JSON.parse(JSON.stringify(createDefaultMetaProfile())) as MetaProfileV1;
        const mutableView = mutable as unknown as {
            ember: { balance: number };
            circleRecords: Record<string, { completions: number; victories: number; highestWinningCondemnation: number }>;
        };
        mutableView.ember.balance = 15;
        mutableView.circleRecords["leviathan:hell-gate:hell-gate-arena"] = {
            completions: 2,
            victories: 1,
            highestWinningCondemnation: 0,
        };

        expect(controller.replaceProfile(mutable)).toBe(true);
        const snapshot = controller.getState().profile;
        mutableView.ember.balance = 999;
        mutableView.circleRecords["leviathan:hell-gate:hell-gate-arena"]!.completions = 999;

        expect(snapshot.ember.balance).toBe(15);
        expect(snapshot.circleRecords["leviathan:hell-gate:hell-gate-arena"]?.completions).toBe(2);
        expect(Object.isFrozen(snapshot.circleRecords["leviathan:hell-gate:hell-gate-arena"])).toBe(true);
    });

    it("reset usuwa wyłącznie profil meta i pozostawia ustawienia audio", () => {
        const memory = new MemoryStorage();
        memory.values.set(metaProfileStorageKey, "profile");
        memory.values.set("hell-must-survive:music-enabled", "false");
        memory.values.set("hell-must-survive:sfx-volume", "0.5");
        const controller = new MetaProfileController(new MetaProfileStorage(memory));

        expect(controller.reset()).toBe(true);
        expect(memory.values.has(metaProfileStorageKey)).toBe(false);
        expect(memory.values.get("hell-must-survive:music-enabled")).toBe("false");
        expect(memory.values.get("hell-must-survive:sfx-volume")).toBe("0.5");
        expect(controller.getState().profile).toEqual(createDefaultMetaProfile());
    });

    it("eksperyment nie zapisuje nawet formalnego wyniku, następny normalny run rozlicza się", () => {
        const memory = new MemoryStorage();
        const storage = new MetaProfileStorage(memory);
        storage.save(createDefaultMetaProfile());
        const before = memory.getItem(metaProfileStorageKey);
        const controller = new MetaProfileController(storage);
        for (const mode of ["control", "projection", "network"] as const) {
            const result = { ...createFormalResult(`e0-${mode}`), hellRoots: { mode, experiment: true, seed: 41001 as const } };
            expect(controller.settle(result).status).toBe("ineligible");
            expect(memory.getItem(metaProfileStorageKey)).toBe(before);
        }
        expect(controller.settle(createFormalResult("normal-after-e0")).status).toBe("settled");
    });

    it("błąd zapisu settlementu nie wypłaca Żaru ani nie zatwierdza identyfikatora", () => {
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory));
        memory.throwOn = "set";

        const outcome = controller.settle(createFormalResult("failed-settlement"));

        expect(outcome.status).toBe("save-failed");
        expect(outcome.receipt).toMatchObject({ totalAward: 0, balance: 0 });
        expect(controller.getState().profile.ember.balance).toBe(0);
        expect(controller.getState().profile.recentSettlementIds).not.toContain("failed-settlement");
    });

    it("błąd zapisu zakupu nie pobiera Żaru ani nie przyznaje wariantu", () => {
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory));
        const initial = controller.getState().profile;
        const eligible = {
            ...initial,
            ember: { balance: 180, totalEarned: 180, totalSpent: 0 },
            demons: {
                ...initial.demons,
                leviathan: {
                    ...initial.demons.leviathan!,
                    paths: {
                        ...initial.demons.leviathan!.paths,
                        gluttony: {
                            ...initial.demons.leviathan!.paths.gluttony,
                            awakened: true,
                            ascendant: false,
                        },
                    },
                },
            },
        };
        expect(controller.replaceProfile(eligible)).toBe(true);
        memory.throwOn = "set";

        expect(controller.purchaseVariant("second-heart")).toBe("save-failed");
        expect(controller.getState().profile.ember).toEqual({ balance: 180, totalEarned: 180, totalSpent: 0 });
        expect(controller.getState().profile.demons.leviathan?.purchasedVariants).not.toContain("second-heart");
    });

    it("wybiera tylko odblokowaną rangę Paktu i zapisuje ją w konfiguracji runu", () => {
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory));
        const profile = controller.getState().profile;
        expect(controller.replaceProfile({
            ...profile,
            unlockedPactRanks: { ...profile.unlockedPactRanks, "blood-price": 2 },
        })).toBe(true);

        expect(controller.setPactRank("blood-price", 3)).toBe("locked");
        expect(controller.setPactRank("blood-price", 2)).toBe("selected");
        expect(controller.getRunSelection().pactRanks["blood-price"]).toBe(2);
        expect(controller.setPactRank("blood-price", 1.5)).toBe("invalid");
    });

    it("wyposaża wyłącznie odblokowaną kosmetykę i pozwala ją zdjąć", () => {
        const memory = new MemoryStorage();
        const controller = new MetaProfileController(new MetaProfileStorage(memory));
        const profile = controller.getState().profile;
        expect(controller.setCosmetic("aura-abyss")).toBe("locked");
        expect(controller.replaceProfile({
            ...profile,
            demons: {
                ...profile.demons,
                leviathan: { ...profile.demons.leviathan!, unlockedCosmetics: ["aura-abyss"] },
            },
        })).toBe(true);

        expect(controller.setCosmetic("aura-abyss")).toBe("selected");
        expect(controller.getRunSelection().cosmeticId).toBe("aura-abyss");
        expect(controller.setCosmetic()).toBe("selected");
        expect(controller.getRunSelection().cosmeticId).toBeUndefined();
    });
});

function createFormalResult(settlementId: string): RunResult {
    return {
        runId: 1,
        outcome: "lost",
        reason: "leviathan-destroyed",
        seed: 1,
        activeTimeMs: 30_000,
        leviathanHp: 0,
        gateHp: 650,
        enemiesDefeated: 0,
        build: { level: 1, pathPoints: { gluttony: 0, abyss: 0, hellspawn: 0 }, upgrades: [] },
        stats: { enemiesDefeated: 0, devouredEnemies: 0 },
        hp: { leviathan: { current: 0, max: 420 }, gate: { current: 650, max: 650 } },
        corruption: { finalCoverage: 0, maximumCoverage: 0, highestStage: "stain" },
        metaConfig: createRunMetaConfig(
            createDefaultRunMetaSelection(),
            createRunSeed(1, "crypto"),
            () => settlementId,
        ),
        metaAudit: { formal: true, awakenedPaths: [], reachedGabriel: false },
    };
}
