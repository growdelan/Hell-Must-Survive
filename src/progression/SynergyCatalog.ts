export const synergyNames = {
    "scorched-chains": "Rozżarzone Łańcuchy",
    "bastion-feast": "Uczta Bastionu",
    "doom-spores": "Zarodniki Zagłady",
} as const;
export type SynergyId = keyof typeof synergyNames;
export interface SynergyIngredients {
    readonly upgradeRanks: Readonly<Record<string, number>>;
    readonly gateRanks: Readonly<Record<string, number>>;
    readonly specialization?: string;
}
export function evaluateSynergies(build: SynergyIngredients): SynergyId[] {
    const ids: SynergyId[] = [];
    if ((build.gateRanks.chains_of_damnation ?? 0) >= 1 && (build.gateRanks.hellfire_moat ?? 0) >= 1) ids.push("scorched-chains");
    if ((build.upgradeRanks["devouring-maw"] ?? 0) >= 1 && (build.gateRanks.soul_furnace ?? 0) >= 1) ids.push("bastion-feast");
    if ((build.upgradeRanks["brood-within"] ?? 0) >= 1 && build.specialization === "infernal-brood") ids.push("doom-spores");
    return ids;
}
export type SynergyChoice = { readonly kind: "upgrade" | "gate"; readonly id: string; readonly rank: number }
    | { readonly kind: "specialization"; readonly id: string };

export function previewSynergies(build: SynergyIngredients, choice: SynergyChoice): SynergyId[] {
    const next = choice.kind === "specialization" ? { ...build, specialization: choice.id }
        : choice.kind === "gate" ? { ...build, gateRanks: { ...build.gateRanks, [choice.id]: choice.rank } }
            : { ...build, upgradeRanks: { ...build.upgradeRanks, [choice.id]: choice.rank } };
    const active = evaluateSynergies(build);
    return evaluateSynergies(next).filter((id) => !active.includes(id));
}

export interface SynergyCounter {
    activatedAtMs?: number;
    firstTriggerAtMs?: number;
    triggers: number;
    rejected: number;
    damage: number;
    wardAdded: number;
    hatched: number;
}
