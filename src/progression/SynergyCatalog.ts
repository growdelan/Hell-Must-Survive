export const synergyNames = {
    "hunger-of-ruin": "Głód Ruiny",
    "living-artillery": "Żywa Artyleria",
    "abyssal-maw": "Paszcza Otchłani",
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
    if ((build.upgradeRanks["drag-them-below"] ?? 0) >= 1 && (build.gateRanks.maw_beneath_gate ?? 0) >= 1) ids.push("abyssal-maw");
    if ((build.gateRanks.infernal_artillery ?? 0) >= 1 && build.specialization === "infernal-brood") ids.push("living-artillery");
    if ((build.upgradeRanks["devouring-maw"] ?? 0) >= 1 && (build.gateRanks.brand_of_ruin ?? 0) >= 1) ids.push("hunger-of-ruin");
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
    firstConditionAtMs?: number;
    firstTriggerAtMs?: number;
    conditionsMet?: number;
    triggers: number;
    rejected: number;
    damage: number;
    wardAdded: number;
    hatched: number;
    marked?: number;
}

export function recordSynergyCondition(counter: SynergyCounter, now: number): void {
    counter.firstConditionAtMs ??= now;
    counter.conditionsMet = (counter.conditionsMet ?? 0) + 1;
}
