import { SeededRandom } from "./SeededRandom";

export type UpgradePath = "gluttony" | "abyss" | "hellspawn";

export interface UpgradeDefinition {
    readonly id: string;
    readonly name: string;
    readonly path: UpgradePath;
    readonly maxRank: number;
    readonly descriptions: readonly string[];
    readonly effect: "devour" | "feast" | "maxHp" | "rupture" | "secondMouth" | "future";
}

export interface UpgradeCard extends UpgradeDefinition {
    readonly currentRank: number;
    readonly nextRank: number;
    readonly description: string;
}

export const gluttonyUpgrades: readonly UpgradeDefinition[] = [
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
        id: "feast-of-flesh",
        name: "Feast of Flesh",
        path: "gluttony",
        maxRank: 3,
        descriptions: [
            "Pożarte ofiary leczą Lewiatana.",
            "Silniejsze leczenie płynie z każdej ofiary.",
            "Uczta przywraca znaczną część utraconego HP.",
        ],
        effect: "feast",
    },
    {
        id: "bottomless-stomach",
        name: "Bottomless Stomach",
        path: "gluttony",
        maxRank: 3,
        descriptions: [
            "Co 4 pożarte ofiary trwale zwiększają maksymalne HP.",
            "Progi dają większy przyrost maksymalnego HP.",
            "Największy przyrost zachowuje aktualną proporcję HP.",
        ],
        effect: "maxHp",
    },
    {
        id: "ruptured-belly",
        name: "Ruptured Belly",
        path: "gluttony",
        maxRank: 3,
        descriptions: [
            "Pożarta ofiara wybucha wokół Lewiatana.",
            "Eksplozja ma większy promień i obrażenia.",
            "Największy wybuch przygotowuje dużą plamę Corruption.",
        ],
        effect: "rupture",
    },
    {
        id: "second-mouth",
        name: "Second Mouth",
        path: "gluttony",
        maxRank: 3,
        descriptions: [
            "Tylna paszcza atakuje poza przednim stożkiem.",
            "Paszcza atakuje dalej i częściej.",
            "Dwie boczne szczęki chwytają kilka celów.",
        ],
        effect: "secondMouth",
    },
];

export const milestoneThreeUpgrades = gluttonyUpgrades;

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
