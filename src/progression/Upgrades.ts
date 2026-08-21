import { SeededRandom } from "./SeededRandom";

export type UpgradePath = "gluttony" | "abyss" | "hellspawn";

export interface UpgradeDefinition {
    readonly id: string;
    readonly name: string;
    readonly path: UpgradePath;
    readonly maxRank: number;
    readonly descriptions: readonly string[];
    readonly effect: "devour" | "future";
}

export interface UpgradeCard extends UpgradeDefinition {
    readonly currentRank: number;
    readonly nextRank: number;
    readonly description: string;
}

export const milestoneThreeUpgrades: readonly UpgradeDefinition[] = [
    {
        id: "devouring-maw",
        name: "Devouring Maw",
        path: "gluttony",
        maxRank: 3,
        descriptions: [
            "Pożera 1 zwykłego wroga w przednim stożku.",
            "Szerszy stożek pożera do 2 zwykłych wrogów.",
            "Wielka paszcza pożera do 3 wrogów częściej.",
        ],
        effect: "devour",
    },
    {
        id: "grasp-preview",
        name: "Grasp of the Abyss",
        path: "abyss",
        maxRank: 3,
        descriptions: ["Zapowiedź ścieżki Abyss.", "Wzmocnienie ścieżki Abyss.", "Maksymalna zapowiedź Abyss."],
        effect: "future",
    },
    {
        id: "brood-preview",
        name: "Brood Within",
        path: "hellspawn",
        maxRank: 3,
        descriptions: ["Zapowiedź ścieżki Hellspawn.", "Wzmocnienie Hellspawn.", "Maksymalna zapowiedź Hellspawn."],
        effect: "future",
    },
];

export function createUpgradeOffer(
    definitions: readonly UpgradeDefinition[],
    ranks: ReadonlyMap<string, number>,
    random: SeededRandom,
    count = 3,
): UpgradeCard[] {
    const legal = definitions.filter((definition) => (ranks.get(definition.id) ?? 0) < definition.maxRank);
    return random.shuffle(legal).slice(0, Math.max(0, count)).map((definition) => {
        const currentRank = ranks.get(definition.id) ?? 0;
        return {
            ...definition,
            currentRank,
            nextRank: currentRank + 1,
            description: definition.descriptions[currentRank] ?? definition.descriptions.at(-1) ?? "",
        };
    });
}
