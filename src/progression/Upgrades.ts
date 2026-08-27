import { SeededRandom } from "./SeededRandom";

export type UpgradePath = "gluttony" | "abyss" | "hellspawn";

export interface UpgradePrerequisite {
    readonly upgradeIds: readonly string[];
    readonly mode: "all" | "any";
    readonly label: string;
}

export interface UpgradeDefinition {
    readonly id: string;
    readonly name: string;
    readonly path: UpgradePath;
    readonly maxRank: number;
    readonly descriptions: readonly string[];
    readonly requiredPathPoints?: Readonly<Partial<Record<UpgradePath, number>>>;
    readonly prerequisite?: UpgradePrerequisite;
    readonly core?: boolean;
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
        | "feedingTentacles"
        | "broodFeast"
        | "tentacledBrood"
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
        core: true,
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
        prerequisite: { upgradeIds: ["devouring-maw"], mode: "all", label: "DEVOURING MAW" },
        effect: "feast",
    },
    {
        id: "bottomless-stomach",
        name: "Bottomless Stomach",
        path: "gluttony",
        maxRank: 3,
        descriptions: [
            "Co 6 pożartych ofiar daje +16 max HP, maksymalnie +120.",
            "Co 6 pożartych ofiar daje +24 max HP, maksymalnie +210.",
            "Co 6 pożartych ofiar daje +32 max HP, maksymalnie +300.",
        ],
        prerequisite: { upgradeIds: ["devouring-maw"], mode: "all", label: "DEVOURING MAW" },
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
        prerequisite: { upgradeIds: ["devouring-maw"], mode: "all", label: "DEVOURING MAW" },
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
        core: true,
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
        prerequisite: { upgradeIds: ["grasp-of-the-abyss"], mode: "all", label: "GRASP OF THE ABYSS" },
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
        prerequisite: { upgradeIds: ["grasp-of-the-abyss"], mode: "all", label: "GRASP OF THE ABYSS" },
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
        prerequisite: { upgradeIds: ["grasp-of-the-abyss"], mode: "all", label: "GRASP OF THE ABYSS" },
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
        prerequisite: { upgradeIds: ["grasp-of-the-abyss"], mode: "all", label: "GRASP OF THE ABYSS" },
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
        core: true,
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
        prerequisite: {
            upgradeIds: ["brood-within", "parasitic-birth", "broodmother", "brood-feast", "tentacled-brood"],
            mode: "any",
            label: "ŹRÓDŁA HELLSPAWNÓW",
        },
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

export const hybridUpgrades: readonly UpgradeDefinition[] = [
    {
        id: "feeding-tentacles",
        name: "Feeding Tentacles",
        path: "gluttony",
        maxRank: 1,
        descriptions: ["Macki podają schwytane zwykłe cele do paszczy i uruchamiają efekty Devour."],
        requiredPathPoints: { gluttony: 3, abyss: 3 },
        prerequisite: {
            upgradeIds: ["devouring-maw", "grasp-of-the-abyss"],
            mode: "all",
            label: "DEVOURING MAW + GRASP OF THE ABYSS",
        },
        effect: "feedingTentacles",
    },
    {
        id: "brood-feast",
        name: "Brood Feast",
        path: "gluttony",
        maxRank: 1,
        descriptions: ["Pożarta ofiara może dojrzeć w Hellspawna z zachowaniem limitu pomiotu."],
        requiredPathPoints: { gluttony: 3, hellspawn: 3 },
        prerequisite: { upgradeIds: ["devouring-maw"], mode: "all", label: "DEVOURING MAW" },
        effect: "broodFeast",
    },
    {
        id: "tentacled-brood",
        name: "Tentacled Brood",
        path: "abyss",
        maxRank: 1,
        descriptions: ["Macki zakażają trafione cele, które po śmierci rodzą Hellspawna."],
        requiredPathPoints: { abyss: 3, hellspawn: 3 },
        prerequisite: { upgradeIds: ["grasp-of-the-abyss"], mode: "all", label: "GRASP OF THE ABYSS" },
        effect: "tentacledBrood",
    },
];

export const availableUpgrades: readonly UpgradeDefinition[] = [
    ...gluttonyUpgrades,
    ...abyssUpgrades,
    ...hellspawnUpgrades,
    ...hybridUpgrades,
];
export const milestoneThreeUpgrades = gluttonyUpgrades;

export interface UpgradeOfferOptions {
    readonly pathPoints?: Readonly<Partial<Record<UpgradePath, number>>>;
    readonly guaranteedUpgradeIds?: readonly string[];
    readonly firstOffer?: boolean;
    readonly leadingPath?: UpgradePath;
    readonly protectImmediatelyFunctionalSlot?: boolean;
}

export function createUpgradeOffer(
    definitions: readonly UpgradeDefinition[],
    ranks: ReadonlyMap<string, number>,
    random: SeededRandom,
    count = 3,
    options: UpgradeOfferOptions = {},
): UpgradeCard[] {
    const safeCount = Math.max(0, count);
    const legal = getLegalUpgradeDefinitions(definitions, ranks, options.pathPoints);
    if (options.firstOffer) {
        const cores = legal.filter((definition) => definition.core);
        if (cores.length > 0) {
            return toCards(random.shuffle(cores).slice(0, safeCount), ranks);
        }
    }
    const legalById = new Map(legal.map((definition) => [definition.id, definition]));
    const ordered = random.shuffle(legal);
    const selected: UpgradeDefinition[] = [];
    const addFirst = (predicate: (definition: UpgradeDefinition) => boolean): void => {
        const candidate = ordered.find((definition) => !selected.includes(definition) && predicate(definition));
        if (candidate !== undefined && selected.length < safeCount) {
            selected.push(candidate);
        }
    };

    if (options.leadingPath !== undefined) {
        addFirst((definition) => definition.path === options.leadingPath && isImmediatelyFunctionalUpgrade(definition));
        if (!selected.some((definition) => definition.path === options.leadingPath)) {
            addFirst((definition) => definition.path === options.leadingPath);
        }
    }
    if (options.protectImmediatelyFunctionalSlot && !selected.some(isImmediatelyFunctionalUpgrade)) {
        addFirst(isImmediatelyFunctionalUpgrade);
    }
    for (const id of [...new Set(options.guaranteedUpgradeIds ?? [])]) {
        const definition = legalById.get(id);
        if (definition !== undefined && !selected.includes(definition) && selected.length < safeCount) {
            selected.push(definition);
        }
    }
    for (const definition of ordered) {
        if (!selected.includes(definition) && selected.length < safeCount) {
            selected.push(definition);
        }
    }
    return toCards(selected, ranks);
}

export function getLegalUpgradeDefinitions(
    definitions: readonly UpgradeDefinition[],
    ranks: ReadonlyMap<string, number>,
    pathPoints: Readonly<Partial<Record<UpgradePath, number>>> = {},
): UpgradeDefinition[] {
    return definitions.filter((definition) => (ranks.get(definition.id) ?? 0) < definition.maxRank
        && meetsPathRequirements(definition, pathPoints)
        && meetsPrerequisite(definition, ranks));
}

export function isImmediatelyFunctionalUpgrade(definition: UpgradeDefinition): boolean {
    return definition.prerequisite === undefined && !isHybridUpgrade(definition);
}

function toCards(
    definitions: readonly UpgradeDefinition[],
    ranks: ReadonlyMap<string, number>,
): UpgradeCard[] {
    return definitions.map((definition) => {
        const currentRank = ranks.get(definition.id) ?? 0;
        return {
            ...definition,
            currentRank,
            nextRank: currentRank + 1,
            description: definition.descriptions[currentRank] ?? definition.descriptions.at(-1) ?? "",
        };
    });
}

export function isHybridUpgrade(definition: UpgradeDefinition): boolean {
    return definition.requiredPathPoints !== undefined;
}

function meetsPathRequirements(
    definition: UpgradeDefinition,
    pathPoints: Readonly<Partial<Record<UpgradePath, number>>> = {},
): boolean {
    return Object.entries(definition.requiredPathPoints ?? {}).every(([path, required]) =>
        (pathPoints[path as UpgradePath] ?? 0) >= (required ?? 0));
}

function meetsPrerequisite(definition: UpgradeDefinition, ranks: ReadonlyMap<string, number>): boolean {
    const prerequisite = definition.prerequisite;
    if (prerequisite === undefined) {
        return true;
    }
    const hasUpgrade = (id: string): boolean => (ranks.get(id) ?? 0) > 0;
    return prerequisite.mode === "all"
        ? prerequisite.upgradeIds.every(hasUpgrade)
        : prerequisite.upgradeIds.some(hasUpgrade);
}
