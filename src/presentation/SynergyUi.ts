import { getSynergyDiscovery } from "../progression/SynergyDiscovery";
import { evaluateSynergies, previewSynergies, synergyNames, type SynergyChoice, type SynergyCounter, type SynergyId } from "../progression/Synergies";
import { corruptionChoiceTextureKeys, gateUpgradeTextureKeys, upgradeArt } from "./GameArt";
import type { RunSnapshot } from "../run/RunSession";

export const synergyRecipes: Record<SynergyId, { ingredients: string; trigger: string; effect: string }> = {
    "living-artillery": { ingredients: "Infernal Artillery I + Infernal Brood", trigger: "Ostrzał skażonej ziemi pozostawia jaja krótkotrwałych obrońców.", effect: "Kapsuły wykluwają posiłki." },
    "hunger-of-ruin": { ingredients: "Devouring Maw I + Brand of Ruin I", trigger: "Pożarcie oznaczonego wroga przenosi piętno. Ruptured Belly rozszerza transfer na obszar wybuchu.", effect: "Rozsiewanie czasowych piętn." },
    "abyssal-maw": { ingredients: "Drag Them Below I + Maw Beneath the Gate I", trigger: "Macki kierują przyciągnięcie ku przygotowywanej paszczy.", effect: "Zebranie wrogów przed ugryzieniem." },
    "scorched-chains": { ingredients: "Chains of Damnation I + Hellfire Moat I", trigger: "Przeciągnij wroga łańcuchem przez fosę.", effect: "Podpalenie i ognisty ślad." },
    "bastion-feast": { ingredients: "Devouring Maw I + Soul Furnace I", trigger: "Pożeraj przy Piecu: 4 ładunki wyzwalają impuls i osłonę.", effect: "Impuls obrażeń i Soul Ward." },
    "doom-spores": { ingredients: "Brood Within I + Infernal Brood", trigger: "Pomiot po końcu życia na Corruption zostawia kokon.", effect: "Kokon wykluwa wybuchową larwę." },
};

export const synergyGuides: Record<SynergyId, { readonly anchor: "gate" | "leviathan"; readonly text: string }> = {
    "scorched-chains": { anchor: "gate", text: "Przeciągnij wroga łańcuchem przez fosę." },
    "bastion-feast": { anchor: "gate", text: "Pożeraj zwykłych wrogów w zasięgu Soul Furnace." },
    "doom-spores": { anchor: "leviathan", text: "Utrzymuj Corruption pod wygasającym Hellspawnem." },
    "abyssal-maw": { anchor: "gate", text: "Traf macką podczas przygotowania paszczy." },
    "living-artillery": { anchor: "gate", text: "Utrzymuj Corruption pod miejscem trafienia artylerii." },
    "hunger-of-ruin": { anchor: "leviathan", text: "Pożeraj wrogów oznaczonych przez Brand of Ruin." },
};

export interface SynergyGuide {
    readonly id: SynergyId;
    readonly name: string;
    readonly anchor: "gate" | "leviathan";
    readonly text: string;
}

export function selectSynergyGuide(
    counters: readonly Readonly<SynergyCounter & { id: SynergyId }>[],
    activeTimeMs: number,
): SynergyGuide | undefined {
    const pending = (Object.keys(synergyNames) as SynergyId[])
        .filter((id) => id !== "abyssal-maw"
            && counters.some((counter) => counter.id === id && counter.firstTriggerAtMs === undefined));
    if (pending.length === 0) return undefined;
    const id = pending[Math.floor(Math.max(0, activeTimeMs) / 5000) % pending.length]!;
    return { id, name: synergyNames[id], ...synergyGuides[id] };
}

export type SynergyUsePhase = "collecting" | "ready" | "triggered";
export interface SynergyUseState {
    readonly phase: SynergyUsePhase;
    readonly conditionsMet: number;
    readonly triggers: number;
    readonly firstTriggerDelayMs?: number;
}

export function resolveSynergyUseState(active: boolean, counter?: Readonly<SynergyCounter>): SynergyUseState {
    const conditionsMet = Math.max(0, counter?.conditionsMet ?? 0);
    const triggers = Math.max(0, counter?.triggers ?? 0);
    const firstTriggerDelayMs = counter?.firstTriggerAtMs === undefined || counter.activatedAtMs === undefined
        ? undefined : Math.max(0, counter.firstTriggerAtMs - counter.activatedAtMs);
    return {
        phase: !active ? "collecting" : counter?.firstTriggerAtMs === undefined ? "ready" : "triggered",
        conditionsMet,
        triggers,
        ...(firstTriggerDelayMs === undefined ? {} : { firstTriggerDelayMs }),
    };
}

export function formatSynergyFirstUse(counter: Readonly<SynergyCounter>): string {
    if (counter.firstTriggerAtMs === undefined || counter.activatedAtMs === undefined) return "bez odpalenia";
    const seconds = Math.floor(Math.max(0, counter.firstTriggerAtMs - counter.activatedAtMs) / 1000);
    return `pierwszy efekt po ${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}

export function getSynergyPreview(snapshot: RunSnapshot | undefined, choice: SynergyChoice): string[] {
    if (snapshot === undefined) return [];
    return previewSynergies({ upgradeRanks: snapshot.upgradeRanks, gateRanks: snapshot.gateFortifications.upgrades,
        specialization: snapshot.corruption.specialization }, choice)
        .filter(id => getSynergyDiscovery().knowsRecipe(id))
        .map((id) => `↔ Uruchomi: ${synergyNames[id]} — ${synergyRecipes[id].effect}`);
}

export function getSynergyPauseEntries(snapshot: RunSnapshot) {
    const active = evaluateSynergies({ upgradeRanks: snapshot.upgradeRanks, gateRanks: snapshot.gateFortifications.upgrades,
        specialization: snapshot.corruption.specialization });
    const ingredients = {
        "hunger-of-ruin": [
            { name: "Devouring Maw I", texture: upgradeArt["devouring-maw"]!.cardKey, owned: (snapshot.upgradeRanks["devouring-maw"] ?? 0) >= 1 },
            { name: "Brand of Ruin I", texture: gateUpgradeTextureKeys.brand_of_ruin, owned: (snapshot.gateFortifications.upgrades.brand_of_ruin ?? 0) >= 1 },
        ],
        "living-artillery": [
            { name: "Infernal Artillery I", texture: gateUpgradeTextureKeys.infernal_artillery, owned: (snapshot.gateFortifications.upgrades.infernal_artillery ?? 0) >= 1 },
            { name: "Infernal Brood", texture: corruptionChoiceTextureKeys["infernal-brood"], owned: snapshot.corruption.specialization === "infernal-brood" },
        ],
        "abyssal-maw": [
            { name: "Drag Them Below I", texture: upgradeArt["drag-them-below"]!.cardKey, owned: (snapshot.upgradeRanks["drag-them-below"] ?? 0) >= 1 },
            { name: "Maw Beneath the Gate I", texture: gateUpgradeTextureKeys.maw_beneath_gate, owned: (snapshot.gateFortifications.upgrades.maw_beneath_gate ?? 0) >= 1 },
        ],
        "scorched-chains": [
            { name: "Chains of Damnation I", texture: gateUpgradeTextureKeys.chains_of_damnation, owned: (snapshot.gateFortifications.upgrades.chains_of_damnation ?? 0) >= 1 },
            { name: "Hellfire Moat I", texture: gateUpgradeTextureKeys.hellfire_moat, owned: (snapshot.gateFortifications.upgrades.hellfire_moat ?? 0) >= 1 },
        ],
        "bastion-feast": [
            { name: "Devouring Maw I", texture: upgradeArt["devouring-maw"]!.cardKey, owned: (snapshot.upgradeRanks["devouring-maw"] ?? 0) >= 1 },
            { name: "Soul Furnace I", texture: gateUpgradeTextureKeys.soul_furnace, owned: (snapshot.gateFortifications.upgrades.soul_furnace ?? 0) >= 1 },
        ],
        "doom-spores": [
            { name: "Brood Within I", texture: upgradeArt["brood-within"]!.cardKey, owned: (snapshot.upgradeRanks["brood-within"] ?? 0) >= 1 },
            { name: "Infernal Brood", texture: corruptionChoiceTextureKeys["infernal-brood"], owned: snapshot.corruption.specialization === "infernal-brood" },
        ],
    };
    return (Object.keys(synergyNames) as SynergyId[]).map((id) => {
        const recipe = synergyRecipes[id];
        const usage = resolveSynergyUseState(active.includes(id), snapshot.synergies?.find((entry) => entry.id === id));
        const feast = id === "bastion-feast" ? snapshot.bastionStatus : undefined;
        const status = feast === undefined ? "" : feast.preparing ? " • przygotowanie"
            : feast.cooldownMs > 0 ? ` • odnowienie ${Math.ceil(feast.cooldownMs / 1000)} s` : ` • ładunki ${feast.charges}/4`;
        const state = usage.phase === "collecting" ? "○ do skompletowania"
            : usage.phase === "ready" ? "◇ gotowa do zagrania" : `✓ odpalona ${usage.triggers}×`;
        const usageText = usage.phase === "collecting" ? undefined
            : usage.phase === "ready" ? usage.conditionsMet > 0
                ? `Warunek spełniony ${usage.conditionsMet}× • efekt jeszcze nie odpalony`
                : "Wykonaj warunek w walce"
            : `Warunek spełniony ${usage.conditionsMet}× • ${formatSynergyFirstUse(snapshot.synergies!.find((entry) => entry.id === id)!)}`;
        return { id, title: `${synergyNames[id]} — ${state}${status}`,
            trigger: recipe.trigger, usageText, usage, ingredients: ingredients[id] };
    });
}
