import type { PactId } from "../meta/MetaIdentifiers";
import { getPactDescription } from "../meta/PactRules";

export interface MetaPactView {
    readonly effect: string;
    readonly progress: string;
}

export function createMetaPactView(id: PactId, unlockedRank: number, selectedRank: number): MetaPactView {
    const unlocked = Math.min(3, Math.max(0, Math.floor(unlockedRank)));
    const selected = Math.min(unlocked, Math.max(0, Math.floor(selectedRank)));
    return Object.freeze({
        effect: unlocked === 0 ? `Ranga I: ${getPactDescription(id, 1)}` : getPactDescription(id, selected),
        progress: unlocked === 0 ? "Odblokuj rangę I przez pierwsze zwycięstwo w Pierwszym Kręgu."
            : `Wybrano ${selected} · odblokowano do ${unlocked}${unlocked < 3 ? `. Wygraj z rangą ${unlocked}, aby odblokować ${unlocked + 1}.` : ""}`,
    });
}
