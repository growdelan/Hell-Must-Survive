import type { SynergyId } from "../progression/Synergies";

const allOrganGateRanks = { infernal_artillery: 1, infernal_pulse: 1, maw_beneath_gate: 1, hellfire_moat: 1,
    chains_of_damnation: 1, soul_furnace: 1, flames_of_retaliation: 1, demonic_battlements: 1, brand_of_ruin: 1 } as const;

export const synergyPresets = {
    "all-organs": { upgradeRanks: {}, gateRanks: allOrganGateRanks, synergyIds: [] },
    sinew: { upgradeRanks: {}, gateRanks: { chains_of_damnation: 1 }, synergyIds: [] },
    vessel: { upgradeRanks: {}, gateRanks: { soul_furnace: 1 }, synergyIds: [] },
    nerve: { upgradeRanks: {}, gateRanks: { flames_of_retaliation: 1 }, synergyIds: [] },
    eye: { upgradeRanks: {}, gateRanks: { demonic_battlements: 1 }, synergyIds: [] },
    tongue: { upgradeRanks: {}, gateRanks: { brand_of_ruin: 1 }, synergyIds: [] },
    bile: { upgradeRanks: {}, gateRanks: { hellfire_moat: 1 }, synergyIds: [] },
    organs: { upgradeRanks: { "grasp-of-the-abyss": 1, "drag-them-below": 1 },
        gateRanks: allOrganGateRanks,
        specialization: "infernal-brood", synergyIds: ["living-artillery", "abyssal-maw"] },
    cooldowns: { upgradeRanks: {}, gateRanks: { infernal_artillery: 1, chains_of_damnation: 1,
        infernal_pulse: 1, maw_beneath_gate: 1 }, synergyIds: [] },
    hunger: { upgradeRanks: { "devouring-maw": 1 }, gateRanks: { brand_of_ruin: 1 }, synergyIds: ["hunger-of-ruin"] },
    artillery: { upgradeRanks: {}, gateRanks: { infernal_artillery: 1 }, specialization: "infernal-brood", synergyIds: ["living-artillery"] },
    maw: { upgradeRanks: { "grasp-of-the-abyss": 1, "drag-them-below": 1 }, gateRanks: { maw_beneath_gate: 1 }, synergyIds: ["abyssal-maw"] },
    chains: { upgradeRanks: {}, gateRanks: { chains_of_damnation: 1, hellfire_moat: 1 }, synergyIds: ["scorched-chains"] },
    feast: { upgradeRanks: { "devouring-maw": 1 }, gateRanks: { soul_furnace: 1 }, synergyIds: ["bastion-feast"] },
    spores: { upgradeRanks: { "brood-within": 1 }, gateRanks: {}, specialization: "infernal-brood", synergyIds: ["doom-spores"] },
    all: { upgradeRanks: { "devouring-maw": 1, "brood-within": 1, "grasp-of-the-abyss": 1, "drag-them-below": 1 },
        gateRanks: { chains_of_damnation: 1, hellfire_moat: 1, soul_furnace: 1, maw_beneath_gate: 1, infernal_artillery: 1, brand_of_ruin: 1 }, specialization: "infernal-brood",
        synergyIds: ["scorched-chains", "bastion-feast", "doom-spores", "abyssal-maw", "living-artillery", "hunger-of-ruin"] },
} as const satisfies Record<string, { upgradeRanks: Record<string, number>; gateRanks: Record<string, number>;
    specialization?: string; synergyIds: readonly SynergyId[] }>;
