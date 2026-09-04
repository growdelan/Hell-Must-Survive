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
        effect: unlocked === 0 ? "Odblokuj przez pierwsze zwycięstwo." : getPactDescription(id, selected),
        progress: `Wybrano ${selected} · odblokowano do ${unlocked}`,
    });
}
