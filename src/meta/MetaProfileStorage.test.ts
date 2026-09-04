import { describe, expect, it } from "vitest";

import { MetaProfileController } from "./MetaProfileController";
import { createDefaultMetaProfile, type MetaProfileV1 } from "./MetaProfile";
import { MetaProfileStorage, metaProfileStorageKey, type MetaStorage } from "./MetaProfileStorage";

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
});
