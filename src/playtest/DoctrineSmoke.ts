import { createDefaultMetaProfile } from "../meta/MetaProfile";
import type { MetaStorage } from "../meta/MetaProfileStorage";

export function createDoctrineSmokeStorage(search: string): MetaStorage | undefined {
    const mode = new URLSearchParams(search).get("doctrineProfile");
    if (mode !== "fresh" && mode !== "old") return undefined;
    const profile = createDefaultMetaProfile();
    let serialized: string | null = JSON.stringify(mode === "fresh" ? profile : { ...profile,
        completedChallenges: ["first-formal-result", "first-victory"],
        unlockedPactRanks: { "broken-bastion": 3, "blood-price": 3, "unbroken-champion": 3 },
    });
    return {
        getItem: () => serialized,
        setItem: (_key, value) => { serialized = value; },
        removeItem: () => { serialized = null; },
    };
}
