import { getSynergyDiscovery } from "../progression/SynergyDiscovery";
import { evaluateSynergies, previewSynergies, synergyNames, type SynergyChoice, type SynergyId } from "../progression/Synergies";
import { corruptionChoiceTextureKeys, gateUpgradeTextureKeys, upgradeArt } from "./GameArt";
import type { RunSnapshot } from "../run/RunSession";

export const synergyRecipes: Record<SynergyId, { ingredients: string; trigger: string; effect: string }> = {
    "living-artillery": { ingredients: "Infernal Artillery I + Infernal Brood", trigger: "Ostrzał skażonej ziemi pozostawia jaja krótkotrwałych obrońców.", effect: "Kapsuły wykluwają posiłki." },
    "hunger-of-ruin": { ingredients: "Devouring Maw I + Brand of Ruin I", trigger: "Pożarcie oznaczonego wroga przenosi piętno. Ruptured Belly rozszerza transfer na obszar wybuchu.", effect: "Rozsiewanie czasowych piętn." },
    "abyssal-maw": { ingredients: "Drag Them Below I + Maw Beneath the Gate I", trigger: "Macki kierują przyciągnięcie ku przygotowywanej paszczy Wrót.", effect: "Zebranie wrogów przed ugryzieniem." },
    "scorched-chains": { ingredients: "Chains of Damnation I + Hellfire Moat I", trigger: "Przeciągnij wroga łańcuchem przez fosę.", effect: "Podpalenie i ognisty ślad." },
    "bastion-feast": { ingredients: "Devouring Maw I + Soul Furnace I", trigger: "Pożeraj przy Piecu: 4 ładunki wyzwalają impuls i osłonę.", effect: "Impuls obrażeń i Soul Ward." },
    "doom-spores": { ingredients: "Brood Within I + Infernal Brood", trigger: "Pomiot po końcu życia na Corruption zostawia kokon.", effect: "Kokon wykluwa wybuchową larwę." },
};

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
        const feast = id === "bastion-feast" ? snapshot.bastionStatus : undefined;
        const status = feast === undefined ? "" : feast.preparing ? " • przygotowanie"
            : feast.cooldownMs > 0 ? ` • odnowienie ${Math.ceil(feast.cooldownMs / 1000)} s` : ` • ładunki ${feast.charges}/4`;
        return { id, title: `${synergyNames[id]} — ${active.includes(id) ? "✓ aktywna" : "○ do skompletowania"}${status}`,
            trigger: recipe.trigger, ingredients: ingredients[id] };
    });
}
