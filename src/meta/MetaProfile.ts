import {
    awakensVariantsByPath,
    defaultAwakensVariantId,
    defaultDemonId,
    isAwakensVariantId,
    pactIds,
    type AwakensVariantId,
    type PactId,
    upgradePaths,
} from "./MetaIdentifiers";
import { createDefaultRunMetaSelection, type RunMetaSelection } from "./RunMetaConfig";

export const metaProfileSchemaVersion = 1 as const;
export const maximumRecentSettlements = 128;

export interface MetaPathProgress {
    readonly awakened: boolean;
    readonly ascendant: boolean;
}

export interface DemonMetaProgress {
    readonly paths: Readonly<Record<"gluttony" | "abyss" | "hellspawn", MetaPathProgress>>;
    readonly purchasedVariants: readonly AwakensVariantId[];
    readonly loadout: RunMetaSelection["awakensVariants"];
    readonly unlockedCosmetics: readonly string[];
    readonly equippedCosmeticId?: string;
}

export interface CircleMetaRecord {
    readonly completions: number;
    readonly victories: number;
    readonly highestWinningCondemnation: number;
    readonly bestActiveTimeMs?: number;
}

export interface MetaProfileV1 {
    readonly schemaVersion: 1;
    readonly ember: Readonly<{ balance: number; totalEarned: number; totalSpent: number }>;
    readonly unlockedPactRanks: Readonly<Record<PactId, number>>;
    readonly circleEntitlements: readonly string[];
    readonly demons: Readonly<Record<string, DemonMetaProgress>>;
    readonly circleRecords: Readonly<Record<string, CircleMetaRecord>>;
    readonly completedChallenges: readonly string[];
    readonly masteryMarkers: readonly string[];
    readonly recentSettlementIds: readonly string[];
    readonly lastRunSelection: RunMetaSelection;
}

export interface MetaProfileDecodeResult {
    readonly profile: MetaProfileV1;
    readonly warnings: readonly string[];
}

export function createDefaultMetaProfile(): MetaProfileV1 {
    const selection = createDefaultRunMetaSelection();
    return freezeMetaProfile({
        schemaVersion: metaProfileSchemaVersion,
        ember: { balance: 0, totalEarned: 0, totalSpent: 0 },
        unlockedPactRanks: Object.fromEntries(pactIds.map((id) => [id, 0])) as Record<PactId, number>,
        circleEntitlements: [],
        demons: {
            [defaultDemonId]: {
                paths: Object.fromEntries(
                    upgradePaths.map((path) => [path, { awakened: false, ascendant: false }]),
                ) as Record<(typeof upgradePaths)[number], MetaPathProgress>,
                purchasedVariants: [defaultAwakensVariantId],
                loadout: selection.awakensVariants,
                unlockedCosmetics: [],
            },
        },
        circleRecords: {},
        completedChallenges: [],
        masteryMarkers: [],
        recentSettlementIds: [],
        lastRunSelection: selection,
    });
}

export function decodeMetaProfile(serialized: string | null): MetaProfileDecodeResult {
    if (serialized === null) {
        return { profile: createDefaultMetaProfile(), warnings: [] };
    }
    let value: unknown;
    try {
        value = JSON.parse(serialized);
    } catch {
        return { profile: createDefaultMetaProfile(), warnings: ["Uszkodzony zapis profilu meta."] };
    }
    if (!isRecord(value) || value.schemaVersion !== metaProfileSchemaVersion) {
        return { profile: createDefaultMetaProfile(), warnings: ["Nieobsługiwana wersja profilu meta."] };
    }
    const defaults = createDefaultMetaProfile();
    const warnings: string[] = [];
    const emberSource = isRecord(value.ember) ? value.ember : {};
    const ember = {
        balance: nonNegativeInteger(emberSource.balance, defaults.ember.balance, warnings),
        totalEarned: nonNegativeInteger(emberSource.totalEarned, defaults.ember.totalEarned, warnings),
        totalSpent: nonNegativeInteger(emberSource.totalSpent, defaults.ember.totalSpent, warnings),
    };
    const ranksSource = isRecord(value.unlockedPactRanks) ? value.unlockedPactRanks : {};
    const unlockedPactRanks = Object.fromEntries(pactIds.map((id) => [
        id,
        boundedInteger(ranksSource[id], 0, 3, defaults.unlockedPactRanks[id], warnings),
    ])) as Record<PactId, number>;
    const demonsSource = isRecord(value.demons) && isRecord(value.demons[defaultDemonId])
        ? value.demons[defaultDemonId]
        : {};
    const pathsSource = isRecord(demonsSource.paths) ? demonsSource.paths : {};
    const paths = Object.fromEntries(upgradePaths.map((path) => {
        const source = isRecord(pathsSource[path]) ? pathsSource[path] : {};
        return [path, { awakened: source.awakened === true, ascendant: source.ascendant === true }];
    })) as Record<(typeof upgradePaths)[number], MetaPathProgress>;
    const purchasedVariants = uniqueStrings(demonsSource.purchasedVariants)
        .filter(isAwakensVariantId);
    if (!purchasedVariants.includes(defaultAwakensVariantId)) purchasedVariants.unshift(defaultAwakensVariantId);
    const unlockedCosmetics = uniqueStrings(demonsSource.unlockedCosmetics);
    const selection = decodeSelection(
        value.lastRunSelection,
        purchasedVariants,
        unlockedPactRanks,
        unlockedCosmetics,
        warnings,
    );
    const profile = freezeMetaProfile({
        schemaVersion: metaProfileSchemaVersion,
        ember,
        unlockedPactRanks,
        circleEntitlements: uniqueStrings(value.circleEntitlements),
        demons: {
            [defaultDemonId]: {
                paths,
                purchasedVariants,
                loadout: selection.awakensVariants,
                unlockedCosmetics,
                ...(typeof demonsSource.equippedCosmeticId === "string"
                    && unlockedCosmetics.includes(demonsSource.equippedCosmeticId)
                    ? { equippedCosmeticId: demonsSource.equippedCosmeticId }
                    : {}),
            },
        },
        circleRecords: decodeCircleRecords(value.circleRecords, warnings),
        completedChallenges: uniqueStrings(value.completedChallenges),
        masteryMarkers: uniqueStrings(value.masteryMarkers),
        recentSettlementIds: uniqueStrings(value.recentSettlementIds).slice(-maximumRecentSettlements),
        lastRunSelection: selection,
    });
    if (purchasedVariants.length !== uniqueStrings(demonsSource.purchasedVariants).length) {
        warnings.push("Pominięto nieznane warianty Awakens.");
    }
    return { profile, warnings: Object.freeze(warnings) };
}

export function encodeMetaProfile(profile: MetaProfileV1): string {
    return JSON.stringify(profile);
}

function decodeSelection(
    value: unknown,
    purchasedVariants: readonly AwakensVariantId[],
    unlockedPactRanks: Readonly<Record<PactId, number>>,
    unlockedCosmetics: readonly string[],
    warnings: string[],
): RunMetaSelection {
    const defaults = createDefaultRunMetaSelection();
    if (!isRecord(value)) return defaults;
    const variants = isRecord(value.awakensVariants) ? value.awakensVariants : {};
    const ranks = isRecord(value.pactRanks) ? value.pactRanks : {};
    return Object.freeze({
        demonId: value.demonId === defaults.demonId ? defaults.demonId : defaults.demonId,
        circleId: value.circleId === defaults.circleId ? defaults.circleId : defaults.circleId,
        arenaId: value.arenaId === defaults.arenaId ? defaults.arenaId : defaults.arenaId,
        awakensVariants: Object.freeze(Object.fromEntries(upgradePaths.map((path) => {
            const variant = variants[path];
            if (isAwakensVariantId(variant)
                && awakensVariantsByPath[path].includes(variant)
                && purchasedVariants.includes(variant)) {
                return [path, variant];
            }
            if (variant !== undefined) warnings.push(`Pominięto nieznany wariant dla ${path}.`);
            return [path, defaults.awakensVariants[path]];
        })) as Record<(typeof upgradePaths)[number], AwakensVariantId>),
        pactRanks: Object.freeze(Object.fromEntries(pactIds.map((id) => [
            id,
            boundedInteger(ranks[id], 0, unlockedPactRanks[id], defaults.pactRanks[id], warnings),
        ])) as Record<PactId, number>),
        ...(typeof value.cosmeticId === "string" && unlockedCosmetics.includes(value.cosmeticId)
            ? { cosmeticId: value.cosmeticId }
            : {}),
    });
}

function decodeCircleRecords(value: unknown, warnings: string[]): Record<string, CircleMetaRecord> {
    if (!isRecord(value)) return {};
    return Object.fromEntries(Object.entries(value).flatMap(([id, candidate]) => {
        if (!isRecord(candidate)) return [];
        return [[id, Object.freeze({
            completions: nonNegativeInteger(candidate.completions, 0, warnings),
            victories: nonNegativeInteger(candidate.victories, 0, warnings),
            highestWinningCondemnation: boundedInteger(candidate.highestWinningCondemnation, 0, 9, 0, warnings),
            ...(Number.isFinite(candidate.bestActiveTimeMs) && Number(candidate.bestActiveTimeMs) >= 0
                ? { bestActiveTimeMs: Math.floor(Number(candidate.bestActiveTimeMs)) }
                : {}),
        })]];
    }));
}

export function freezeMetaProfile(profile: MetaProfileV1): MetaProfileV1 {
    const demons = Object.fromEntries(Object.entries(profile.demons).map(([id, demon]) => [id, Object.freeze({
        ...demon,
        paths: Object.freeze(Object.fromEntries(Object.entries(demon.paths).map(([path, progress]) => [
            path,
            Object.freeze({ ...progress }),
        ])) as Record<(typeof upgradePaths)[number], MetaPathProgress>),
        purchasedVariants: Object.freeze([...demon.purchasedVariants]),
        loadout: Object.freeze({ ...demon.loadout }),
        unlockedCosmetics: Object.freeze([...demon.unlockedCosmetics]),
    })]));
    return Object.freeze({
        ...profile,
        ember: Object.freeze({ ...profile.ember }),
        unlockedPactRanks: Object.freeze({ ...profile.unlockedPactRanks }),
        circleEntitlements: Object.freeze([...profile.circleEntitlements]),
        demons: Object.freeze(demons),
        circleRecords: Object.freeze(Object.fromEntries(Object.entries(profile.circleRecords).map(([id, record]) => [
            id,
            Object.freeze({ ...record }),
        ]))),
        completedChallenges: Object.freeze([...profile.completedChallenges]),
        masteryMarkers: Object.freeze([...profile.masteryMarkers]),
        recentSettlementIds: Object.freeze([...profile.recentSettlementIds]),
        lastRunSelection: Object.freeze({
            ...profile.lastRunSelection,
            awakensVariants: Object.freeze({ ...profile.lastRunSelection.awakensVariants }),
            pactRanks: Object.freeze({ ...profile.lastRunSelection.pactRanks }),
        }),
    });
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function uniqueStrings(value: unknown): string[] {
    return Array.isArray(value)
        ? [...new Set(value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0))]
        : [];
}

function nonNegativeInteger(value: unknown, fallback: number, warnings: string[]): number {
    return boundedInteger(value, 0, Number.MAX_SAFE_INTEGER, fallback, warnings);
}

function boundedInteger(value: unknown, minimum: number, maximum: number, fallback: number, warnings: string[]): number {
    if (!Number.isFinite(value)) {
        if (value !== undefined) warnings.push("Pominięto nieprawidłową wartość liczbową.");
        return fallback;
    }
    return Math.min(maximum, Math.max(minimum, Math.floor(Number(value))));
}
