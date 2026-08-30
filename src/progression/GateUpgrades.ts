export const gateUpgradeIds = [
    "hellfire_moat",
    "infernal_artillery",
    "chains_of_damnation",
    "soul_furnace",
    "flames_of_retaliation",
    "infernal_pulse",
    "demonic_battlements",
    "maw_beneath_gate",
    "brand_of_ruin",
] as const;

export type GateUpgradeId = typeof gateUpgradeIds[number];
export type GateUpgradeRank = 1 | 2 | 3;
export type GateUpgradeCategory = "damage" | "control" | "sustain";

export const firstGateDraftDefensiveResponseIds = [
    "soul_furnace",
    "infernal_pulse",
] as const satisfies readonly GateUpgradeId[];

export type FirstGateDraftDefensiveResponseId = typeof firstGateDraftDefensiveResponseIds[number];

const firstGateDraftDefensiveResponseIdSet: ReadonlySet<GateUpgradeId> =
    new Set(firstGateDraftDefensiveResponseIds);

export function isFirstGateDraftDefensiveResponse(
    upgradeId: GateUpgradeId,
): upgradeId is FirstGateDraftDefensiveResponseId {
    return firstGateDraftDefensiveResponseIdSet.has(upgradeId);
}

interface GateRankParameters {
    readonly hellfire_moat: {
        readonly radius: number;
        readonly rawDamagePerSecond: number;
        readonly tickMs: number;
        readonly burnDurationMs: number;
        readonly burnDamageMultiplier: number;
    };
    readonly infernal_artillery: {
        readonly cooldownMs: number;
        readonly range: number;
        readonly directRawDamage: number;
        readonly splashRawDamage: number;
        readonly splashRadius: number;
    };
    readonly chains_of_damnation: {
        readonly cooldownMs: number;
        readonly maxTargets: number;
        readonly radius: number;
        readonly rawDamage: number;
        readonly regularPullPx: number;
        readonly elitePullPx: number;
    };
    readonly soul_furnace: {
        readonly radius: number;
        readonly healMaxHpRatio: number;
        readonly throttleMs: number;
        readonly soulWardMaxHpRatio: number;
        readonly soulWardDecayDelayMs: number;
        readonly soulWardDecayMaxHpRatioPerSecond: number;
    };
    readonly flames_of_retaliation: {
        readonly attackerCooldownMs: number;
        readonly directRawDamage: number;
        readonly splashRawDamage: number;
        readonly splashRadius: number;
    };
    readonly infernal_pulse: {
        readonly cooldownMs: number;
        readonly radius: number;
        readonly rawDamage: number;
        readonly regularKnockbackPx: number;
        readonly eliteKnockbackPx: number;
    };
    readonly demonic_battlements: {
        readonly hellwatcherCount: number;
        readonly range: number;
        readonly cooldownMs: number;
        readonly rawDamage: number;
        readonly additionalPierceTargets: number;
        readonly pierceDamageMultiplier: number;
    };
    readonly maw_beneath_gate: {
        readonly cooldownMs: number;
        readonly range: number;
        readonly telegraphMs: number;
        readonly maxRegularDevours: number;
        readonly eliteRawDamage: number;
        readonly gabrielRawDamage: number;
    };
    readonly brand_of_ruin: {
        readonly radius: number;
        readonly damageTakenMultiplier: number;
    };
}

interface GateAscendedParameters {
    readonly hellfire_moat: {
        readonly radius: number;
        readonly rawDamagePerSecond: number;
        readonly burnDurationMs: number;
        readonly burnDamageMultiplier: number;
    };
    readonly infernal_artillery: {
        readonly projectileCount: number;
        readonly secondaryDamageMultiplier: number;
    };
    readonly chains_of_damnation: {
        readonly regularSpeedMultiplier: number;
        readonly eliteSpeedMultiplier: number;
        readonly slowDurationMs: number;
    };
    readonly soul_furnace: {
        readonly soulWardMaxHpRatio: number;
        readonly soulWardDecayDelayMs: number;
    };
    readonly flames_of_retaliation: {
        readonly burnRawDamagePerSecond: number;
        readonly burnDurationMs: number;
    };
    readonly infernal_pulse: {
        readonly cooldownMultiplier: number;
        readonly radiusBonus: number;
        readonly rawDamageBonus: number;
    };
    readonly demonic_battlements: {
        readonly splashRawDamage: number;
        readonly splashRadius: number;
    };
    readonly maw_beneath_gate: {
        readonly tarDurationMs: number;
        readonly tarRadius: number;
        readonly regularSpeedMultiplier: number;
        readonly eliteSpeedMultiplier: number;
    };
    readonly brand_of_ruin: {
        readonly explosionRawDamage: number;
        readonly explosionRadius: number;
        readonly procCooldownMs: number;
    };
}

export interface GateRankDefinition<Id extends GateUpgradeId = GateUpgradeId> {
    readonly rank: GateUpgradeRank;
    readonly description: string;
    readonly parameters: Readonly<GateRankParameters[Id]>;
}

export interface GateAscendedDefinition<Id extends GateUpgradeId = GateUpgradeId> {
    readonly description: string;
    readonly parameters: Readonly<GateAscendedParameters[Id]>;
}

export interface GateUpgradeDefinition<Id extends GateUpgradeId = GateUpgradeId> {
    readonly id: Id;
    readonly name: string;
    readonly category: GateUpgradeCategory;
    readonly role: string;
    readonly description: string;
    readonly ranks: readonly [GateRankDefinition<Id>, GateRankDefinition<Id>, GateRankDefinition<Id>];
    readonly ascended: GateAscendedDefinition<Id>;
}

export type AnyGateUpgradeDefinition = {
    readonly [Id in GateUpgradeId]: GateUpgradeDefinition<Id>;
}[GateUpgradeId];

export interface GateRunSummary {
    readonly upgrades: Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>;
    readonly damageBySource: Readonly<Partial<Record<GateUpgradeId, number>>>;
    readonly soulFurnaceHealing: number;
    readonly soulWardAbsorbed: number;
    readonly enemiesPulled: number;
    readonly enemiesKnockedBack: number;
    readonly enemiesDevoured: number;
    readonly ascendedAtMs?: number;
    readonly gateHpAtGabriel?: number;
}

type DeepReadonly<Value> = Value extends object
    ? { readonly [Key in keyof Value]: DeepReadonly<Value[Key]> }
    : Value;

function deepFreeze<Value>(value: Value): DeepReadonly<Value> {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const nestedValue of Object.values(value as Record<string, unknown>)) {
            deepFreeze(nestedValue);
        }
    }
    return value as DeepReadonly<Value>;
}

export const gateUpgrades = deepFreeze([
    {
        id: "hellfire_moat",
        name: "Hellfire Moat",
        category: "damage",
        role: "Area denial / kara za dotarcie do Wrót",
        description: "Piekielna fosa zadaje ciągłe surowe obrażenia wrogom blisko Wrót.",
        ranks: [
            { rank: 1, description: "Promień 90 i 12 raw damage/s.", parameters: { radius: 90, rawDamagePerSecond: 12, tickMs: 500, burnDurationMs: 0, burnDamageMultiplier: 0 } },
            { rank: 2, description: "Promień 105 i 20 raw damage/s.", parameters: { radius: 105, rawDamagePerSecond: 20, tickMs: 500, burnDurationMs: 0, burnDamageMultiplier: 0 } },
            { rank: 3, description: "Promień 120, 30 raw damage/s i dwusekundowy burn za 50% DPS.", parameters: { radius: 120, rawDamagePerSecond: 30, tickMs: 500, burnDurationMs: 2000, burnDamageMultiplier: 0.5 } },
        ],
        ascended: { description: "Promień 145, 38 raw damage/s i burn przez 3 s za 60% DPS.", parameters: { radius: 145, rawDamagePerSecond: 38, burnDurationMs: 3000, burnDamageMultiplier: 0.6 } },
    },
    {
        id: "infernal_artillery",
        name: "Infernal Artillery",
        category: "damage",
        role: "Ranged damage / egzekucja priorytetowych celów",
        description: "Wrota wystrzeliwują kule piekielnego ognia w priorytetowe cele.",
        ranks: [
            { rank: 1, description: "Salwa co 4,5 s w zasięgu 420; 55 direct i 30 splash.", parameters: { cooldownMs: 4500, range: 420, directRawDamage: 55, splashRawDamage: 30, splashRadius: 70 } },
            { rank: 2, description: "Salwa co 4 s w zasięgu 440; 70 direct i 40 splash.", parameters: { cooldownMs: 4000, range: 440, directRawDamage: 70, splashRawDamage: 40, splashRadius: 80 } },
            { rank: 3, description: "Salwa co 3,5 s w zasięgu 460; 90 direct i 50 splash.", parameters: { cooldownMs: 3500, range: 460, directRawDamage: 90, splashRawDamage: 50, splashRadius: 90 } },
        ],
        ascended: { description: "Salwa tworzy drugi pocisk za 70% aktualnych obrażeń.", parameters: { projectileCount: 2, secondaryDamageMultiplier: 0.7 } },
    },
    {
        id: "chains_of_damnation",
        name: "Chains of Damnation",
        category: "control",
        role: "Crowd control / odzyskiwanie przestrzeni",
        description: "Łańcuchy ranią i przyciągają napastników Wrót.",
        ranks: [
            { rank: 1, description: "Jeden cel co 7,5 s w promieniu 260.", parameters: { cooldownMs: 7500, maxTargets: 1, radius: 260, rawDamage: 16, regularPullPx: 90, elitePullPx: 20 } },
            { rank: 2, description: "Dwa cele co 6,5 s w promieniu 280.", parameters: { cooldownMs: 6500, maxTargets: 2, radius: 280, rawDamage: 22, regularPullPx: 110, elitePullPx: 30 } },
            { rank: 3, description: "Trzy cele co 5,5 s w promieniu 300.", parameters: { cooldownMs: 5500, maxTargets: 3, radius: 300, rawDamage: 30, regularPullPx: 130, elitePullPx: 40 } },
        ],
        ascended: { description: "Po przyciągnięciu spowalnia regularnych i elity przez 1,5 s.", parameters: { regularSpeedMultiplier: 0.75, eliteSpeedMultiplier: 0.9, slowDurationMs: 1500 } },
    },
    {
        id: "soul_furnace",
        name: "Soul Furnace",
        category: "sustain",
        role: "Sustain Wrót",
        description: "Śmierci w pobliżu leczą Wrota bez zużywania Souls.",
        ranks: [
            { rank: 1, description: "Promień 220, leczenie 0,25% max HP co 800 ms.", parameters: { radius: 220, healMaxHpRatio: 0.0025, throttleMs: 800, soulWardMaxHpRatio: 0, soulWardDecayDelayMs: 4000, soulWardDecayMaxHpRatioPerSecond: 0.015 } },
            { rank: 2, description: "Promień 260, leczenie 0,35% max HP co 700 ms.", parameters: { radius: 260, healMaxHpRatio: 0.0035, throttleMs: 700, soulWardMaxHpRatio: 0, soulWardDecayDelayMs: 4000, soulWardDecayMaxHpRatioPerSecond: 0.015 } },
            { rank: 3, description: "Promień 300, leczenie 0,50% max HP co 600 ms i Soul Ward do 6% max HP.", parameters: { radius: 300, healMaxHpRatio: 0.005, throttleMs: 600, soulWardMaxHpRatio: 0.06, soulWardDecayDelayMs: 4000, soulWardDecayMaxHpRatioPerSecond: 0.015 } },
        ],
        ascended: { description: "Soul Ward rośnie do 10% max HP i zaczyna zanikać po 5 s.", parameters: { soulWardMaxHpRatio: 0.10, soulWardDecayDelayMs: 5000 } },
    },
    {
        id: "flames_of_retaliation",
        name: "Flames of Retaliation",
        category: "damage",
        role: "Retaliation / kara dla gate attackers",
        description: "Bezpośredni cios we Wrota wywołuje piekielny odwet.",
        ranks: [
            { rank: 1, description: "12 raw damage napastnikowi.", parameters: { attackerCooldownMs: 750, directRawDamage: 12, splashRawDamage: 0, splashRadius: 0 } },
            { rank: 2, description: "20 direct i 10 splash w promieniu 45.", parameters: { attackerCooldownMs: 750, directRawDamage: 20, splashRawDamage: 10, splashRadius: 45 } },
            { rank: 3, description: "30 direct i 18 splash w promieniu 60.", parameters: { attackerCooldownMs: 750, directRawDamage: 30, splashRawDamage: 18, splashRadius: 60 } },
        ],
        ascended: { description: "Odwet nakłada burn 10 raw damage/s przez 2 s.", parameters: { burnRawDamagePerSecond: 10, burnDurationMs: 2000 } },
    },
    {
        id: "infernal_pulse",
        name: "Infernal Pulse",
        category: "control",
        role: "Panic reset / obrona bliskiego pola",
        description: "Wrota okresowo wyrzucają falę obrażeń i odrzucenia.",
        ranks: [
            { rank: 1, description: "Co 14 s, zasięg 70 od obrysu Wrót i 20 raw damage.", parameters: { cooldownMs: 14000, radius: 70, rawDamage: 20, regularKnockbackPx: 85, eliteKnockbackPx: 20 } },
            { rank: 2, description: "Co 12 s, zasięg 100 od obrysu Wrót i 35 raw damage.", parameters: { cooldownMs: 12000, radius: 100, rawDamage: 35, regularKnockbackPx: 105, eliteKnockbackPx: 30 } },
            { rank: 3, description: "Co 10 s, zasięg 130 od obrysu Wrót i 50 raw damage.", parameters: { cooldownMs: 10000, radius: 130, rawDamage: 50, regularKnockbackPx: 125, eliteKnockbackPx: 40 } },
        ],
        ascended: { description: "Cooldown ×0,80, zasięg +20 i +15 raw damage.", parameters: { cooldownMultiplier: 0.8, radiusBonus: 20, rawDamageBonus: 15 } },
    },
    {
        id: "demonic_battlements",
        name: "Demonic Battlements",
        category: "damage",
        role: "Stałe wsparcie DPS",
        description: "Niezniszczalne Hellwatchery ostrzeliwują cele blisko Wrót.",
        ranks: [
            { rank: 1, description: "Jeden Hellwatcher: zasięg 320, 18 damage co 1,4 s.", parameters: { hellwatcherCount: 1, range: 320, cooldownMs: 1400, rawDamage: 18, additionalPierceTargets: 0, pierceDamageMultiplier: 0 } },
            { rank: 2, description: "Jeden Hellwatcher: zasięg 350, 22 damage co 1,2 s i jedno przebicie za 55%.", parameters: { hellwatcherCount: 1, range: 350, cooldownMs: 1200, rawDamage: 22, additionalPierceTargets: 1, pierceDamageMultiplier: 0.55 } },
            { rank: 3, description: "Dwa Hellwatchery: zasięg 360, 22 damage co 1,25 s.", parameters: { hellwatcherCount: 2, range: 360, cooldownMs: 1250, rawDamage: 22, additionalPierceTargets: 0, pierceDamageMultiplier: 0 } },
        ],
        ascended: { description: "Każdy bolt zadaje 12 splash damage w promieniu 45.", parameters: { splashRawDamage: 12, splashRadius: 45 } },
    },
    {
        id: "maw_beneath_gate",
        name: "Maw Beneath the Gate",
        category: "damage",
        role: "Okresowa egzekucja / anty-fodder",
        description: "Paszcza po 650 ms rozgryza wskazany obszar pod Wrotami.",
        ranks: [
            { rank: 1, description: "Co 18 s, zasięg 140, jeden regularny albo obrażenia elity/bossa.", parameters: { cooldownMs: 18000, range: 140, telegraphMs: 650, maxRegularDevours: 1, eliteRawDamage: 55, gabrielRawDamage: 60 } },
            { rank: 2, description: "Co 15 s, zasięg 170 i większe obrażenia elity/bossa.", parameters: { cooldownMs: 15000, range: 170, telegraphMs: 650, maxRegularDevours: 1, eliteRawDamage: 75, gabrielRawDamage: 80 } },
            { rank: 3, description: "Co 12 s, zasięg 200, do dwóch regularnych albo 100 damage elity/bossa.", parameters: { cooldownMs: 12000, range: 200, telegraphMs: 650, maxRegularDevours: 2, eliteRawDamage: 100, gabrielRawDamage: 100 } },
        ],
        ascended: { description: "Pozostawia smołę przez 2,5 s w promieniu 90.", parameters: { tarDurationMs: 2500, tarRadius: 90, regularSpeedMultiplier: 0.78, eliteSpeedMultiplier: 0.9 } },
    },
    {
        id: "brand_of_ruin",
        name: "Brand of Ruin",
        category: "damage",
        role: "Synergy z aktywną obroną Lewiatana",
        description: "Przeklęci wrogowie otrzymują więcej obrażeń od Lewiatana i Wrót.",
        ranks: [
            { rank: 1, description: "Promień 150 i +7% otrzymywanych obrażeń.", parameters: { radius: 150, damageTakenMultiplier: 1.07 } },
            { rank: 2, description: "Promień 190 i +10% otrzymywanych obrażeń.", parameters: { radius: 190, damageTakenMultiplier: 1.10 } },
            { rank: 3, description: "Promień 230 i +13% otrzymywanych obrażeń.", parameters: { radius: 230, damageTakenMultiplier: 1.13 } },
        ],
        ascended: { description: "Śmierć przeklętego wybucha za 24 damage w promieniu 60, maksymalnie co 300 ms.", parameters: { explosionRawDamage: 24, explosionRadius: 60, procCooldownMs: 300 } },
    },
] satisfies readonly AnyGateUpgradeDefinition[]);

const gateUpgradeIdSet: ReadonlySet<string> = new Set(gateUpgradeIds);

export function isGateUpgradeId(value: string): value is GateUpgradeId {
    return gateUpgradeIdSet.has(value);
}

export function getGateUpgradeDefinition<Id extends GateUpgradeId>(upgradeId: Id): GateUpgradeDefinition<Id> {
    return gateUpgrades.find((definition) => definition.id === upgradeId) as unknown as GateUpgradeDefinition<Id>;
}
