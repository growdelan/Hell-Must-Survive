import { SeededRandom } from "./SeededRandom";

export type UpgradePath = "gluttony" | "abyss" | "hellspawn";

export interface UpgradeDefinition {
    readonly id: string;
    readonly name: string;
    readonly path: UpgradePath;
    readonly maxRank: number;
    readonly descriptions: readonly string[];
    readonly effect:
        | "devour"
        | "feast"
        | "maxHp"
        | "rupture"
        | "secondMouth"
        | "tentacle"
        | "tentacleCount"
        | "tentaclePull"
        | "tentacleRange"
        | "tentacleCoordination"
        | "broodWithin"
        | "parasiticBirth"
        | "infernalSpines"
        | "livingCarcass"
        | "broodmother"
        | "future";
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

export const abyssUpgrades: readonly UpgradeDefinition[] = [
    {
        id: "grasp-of-the-abyss",
        name: "Grasp of the Abyss",
        path: "abyss",
        maxRank: 3,
        descriptions: [
            "Pierwsza macka uderza najbliższy cel.",
            "Macki uderzają mocniej i częściej.",
            "Otchłań odpowiada szybkim, ciężkim ciosem.",
        ],
        effect: "tentacle",
    },
    {
        id: "many-armed-horror",
        name: "Many-Armed Horror",
        path: "abyss",
        maxRank: 3,
        descriptions: [
            "Wyrasta druga macka zdolna uderzać równolegle.",
            "Trzy macki rozdzielają się między cele.",
            "Cztery macki oplatają hordę jednocześnie.",
        ],
        effect: "tentacleCount",
    },
    {
        id: "drag-them-below",
        name: "Drag Them Below",
        path: "abyss",
        maxRank: 3,
        descriptions: [
            "Trafienia przyciągają zwykłe cele.",
            "Silniejszy chwyt obejmuje więcej ofiar.",
            "Najsilniejszy chwyt wciąga szeroki fragment hordy.",
        ],
        effect: "tentaclePull",
    },
    {
        id: "abyssal-reach",
        name: "Abyssal Reach",
        path: "abyss",
        maxRank: 3,
        descriptions: [
            "Macki sięgają dalej.",
            "Wyszukują cele przez większą część hordy.",
            "Długie, cienkie macki przecinają pole walki.",
        ],
        effect: "tentacleRange",
    },
    {
        id: "eyes-of-the-deep",
        name: "Eyes of the Deep",
        path: "abyss",
        maxRank: 3,
        descriptions: [
            "Oczy koordynują dodatkowy niezależny cel.",
            "Macki szybciej reagują z wielu kierunków.",
            "Rój oczu kieruje każdym ramieniem osobno.",
        ],
        effect: "tentacleCoordination",
    },
];

export const hellspawnUpgrades: readonly UpgradeDefinition[] = [
    {
        id: "brood-within",
        name: "Brood Within",
        path: "hellspawn",
        maxRank: 3,
        descriptions: [
            "Pokonani wrogowie mogą pozostawić dojrzewającą larwę.",
            "Larwy pojawiają się częściej, a gniazdo mieści więcej pomiotu.",
            "Większość trupów może zasilić rozrastające się gniazdo.",
        ],
        effect: "broodWithin",
    },
    {
        id: "parasitic-birth",
        name: "Parasitic Birth",
        path: "hellspawn",
        maxRank: 3,
        descriptions: [
            "Bliskie trupy uwalniają pasożyta szukającego nowego nosiciela.",
            "Eksplozja uwalnia dwa pasożyty z większą szansą zakażenia.",
            "Rój trzech pasożytów niemal zawsze zakaża trafione cele.",
        ],
        effect: "parasiticBirth",
    },
    {
        id: "infernal-spines",
        name: "Infernal Spines",
        path: "hellspawn",
        maxRank: 3,
        descriptions: [
            "Pojedynczy kolec okresowo przebija pobliskiego wroga.",
            "Dłuższe kolce trafiają dwa cele.",
            "Korona kolców szybko przebija do czterech celów.",
        ],
        effect: "infernalSpines",
    },
    {
        id: "living-carcass",
        name: "Living Carcass",
        path: "hellspawn",
        maxRank: 3,
        descriptions: [
            "Śmierć Hellspawna wywołuje małą eksplozję.",
            "Eksplozja jest większa, silniejsza i zostawia Corruption.",
            "Rozległe pęknięcie pozostawia dużą plamę Corruption.",
        ],
        effect: "livingCarcass",
    },
    {
        id: "broodmother",
        name: "Broodmother",
        path: "hellspawn",
        maxRank: 3,
        descriptions: [
            "Kokony okresowo rodzą Hellspawna.",
            "Kokony pulsują szybciej i zwiększają limit pomiotu.",
            "Dojrzałe gniazdo stale uzupełnia szeregi Hellspawnów.",
        ],
        effect: "broodmother",
    },
];

export const availableUpgrades: readonly UpgradeDefinition[] = [...gluttonyUpgrades, ...abyssUpgrades, ...hellspawnUpgrades];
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
