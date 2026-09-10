import { normalizeTrialBook } from "../meta/TrialBook";
import { createDefaultMetaProfile } from "../meta/MetaProfile";
import type { MetaStorage } from "../meta/MetaProfileStorage";

export function createDoctrineSmokeStorage(search: string): MetaStorage | undefined {
    const mode = new URLSearchParams(search).get("doctrineProfile");
    if (mode !== "fresh" && mode !== "old") return undefined;
    const profile = createDefaultMetaProfile();
    const trialMode = new URLSearchParams(search).get("trialBook");
    let serialized: string | null = JSON.stringify(mode === "fresh" ? profile : { ...profile,
        completedChallenges: ["first-formal-result", "first-victory"],
        ...(trialMode === "two" || trialMode === "complete" ? { trialBook: normalizeTrialBook({
            completed: trialMode === "complete" ? ["T01", "T02", "T03", "T04", "T05", "T06", "T07", "T08"] : [],
            paths: trialMode === "complete" ? ["gluttony", "abyss", "hellspawn"] : ["gluttony", "abyss"],
        }) } : {}),
        unlockedPactRanks: { "broken-bastion": 3, "blood-price": 3, "unbroken-champion": 3 },
    });
    return {
        getItem: () => serialized,
        setItem: (_key, value) => { serialized = value; },
        removeItem: () => { serialized = null; },
    };
}
