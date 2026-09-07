import type { SynergyId } from "../progression/Synergies";

export const synergyPresets = {
    chains: { upgradeRanks: {}, gateRanks: { chains_of_damnation: 1, hellfire_moat: 1 }, synergyIds: ["scorched-chains"] },
    feast: { upgradeRanks: { "devouring-maw": 1 }, gateRanks: { soul_furnace: 1 }, synergyIds: ["bastion-feast"] },
    spores: { upgradeRanks: { "brood-within": 1 }, gateRanks: {}, specialization: "infernal-brood", synergyIds: ["doom-spores"] },
    all: { upgradeRanks: { "devouring-maw": 1, "brood-within": 1 },
        gateRanks: { chains_of_damnation: 1, hellfire_moat: 1, soul_furnace: 1 }, specialization: "infernal-brood",
        synergyIds: ["scorched-chains", "bastion-feast", "doom-spores"] },
} as const satisfies Record<string, { upgradeRanks: Record<string, number>; gateRanks: Record<string, number>;
    specialization?: string; synergyIds: readonly SynergyId[] }>;
