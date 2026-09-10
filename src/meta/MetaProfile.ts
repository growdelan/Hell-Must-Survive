import { decodeTrial, normalizeTrialBook, type TrialBook } from "./TrialBook";
import { authorizeDoctrine } from "./DoctrineAccess";
import { resolveDoctrine } from "../crusade/CrusadeDoctrines";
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
import {
    isAuraCosmeticId,
    isMasteryBadgeId,
    type AuraCosmeticId,
    type MasteryBadgeId,
} from "./Mastery";
import { productionContentRegistry, type ContentRegistry } from "./ContentRegistry";

export const metaProfileSchemaVersion = 1 as const;
export const maximumRecentSettlements = 128;

export interface MetaPathProgress {
    readonly awakened: boolean;
    readonly ascendant: boolean;
    readonly awakensActivations: number;
    readonly ascendantActivations: number;
}

export interface DemonMetaRecord {
    readonly completions: number;
    readonly victories: number;
    readonly highestWinningCondemnation: number;
}

export interface DemonMetaProgress {
    readonly paths: Readonly<Record<"gluttony" | "abyss" | "hellspawn", MetaPathProgress>>;
    readonly purchasedVariants: readonly AwakensVariantId[];
    readonly loadout: RunMetaSelection["awakensVariants"];
    readonly unlockedCosmetics: readonly AuraCosmeticId[];
    readonly masteryMarkers: readonly MasteryBadgeId[];
    readonly record: DemonMetaRecord;
    readonly equippedCosmeticId?: AuraCosmeticId;
}

export interface CircleMetaRecord {
    readonly completions: number;
    readonly victories: number;
    readonly highestWinningCondemnation: number;
    readonly bestActiveTimeMs?: number;
}

export interface MetaProfileV1 {
    readonly trialBook?: TrialBook;
    readonly schemaVersion: 1;
    readonly ember: Readonly<{ balance: number; totalEarned: number; totalSpent: number }>;
    readonly unlockedPactRanks: Readonly<Record<PactId, number>>;
    readonly circleEntitlements: readonly string[];
    readonly demons: Readonly<Record<string, DemonMetaProgress>>;
    readonly doctrineRecords?: Readonly<Record<string, CircleMetaRecord>>;
    readonly circleRecords: Readonly<Record<string, CircleMetaRecord>>;
    readonly completedChallenges: readonly string[];
    readonly masteryMarkers: readonly MasteryBadgeId[];
    readonly recentSettlementIds: readonly string[];
    readonly lastRunSelection: RunMetaSelection;
}

export interface MetaProfileDecodeResult {
    readonly profile: MetaProfileV1;
    readonly warnings: readonly string[];
}

export function createDefaultMetaProfile(registry: ContentRegistry = productionContentRegistry): MetaProfileV1 {
    const selection = createDefaultRunMetaSelection();
    const registeredDemons = [...new Set(registry.entries.map(({ demonId }) => demonId))];
    if (!registeredDemons.includes(defaultDemonId)) registeredDemons.unshift(defaultDemonId);
    return freezeMetaProfile({
        schemaVersion: metaProfileSchemaVersion,
        trialBook: normalizeTrialBook(),
        ember: { balance: 0, totalEarned: 0, totalSpent: 0 },
        unlockedPactRanks: Object.fromEntries(pactIds.map((id) => [id, 0])) as Record<PactId, number>,
        circleEntitlements: [],
        demons: Object.fromEntries(registeredDemons.map((id) => [id, createDefaultDemonProgress(selection)])),
        circleRecords: {},
        completedChallenges: [],
        masteryMarkers: [],
        recentSettlementIds: [],
        lastRunSelection: selection,
    });
}

export function decodeMetaProfile(
    serialized: string | null,
    registry: ContentRegistry = productionContentRegistry,
): MetaProfileDecodeResult {
    if (serialized === null) {
        return { profile: createDefaultMetaProfile(registry), warnings: [] };
    }
    let value: unknown;
    try {
        value = JSON.parse(serialized);
    } catch {
        return { profile: createDefaultMetaProfile(registry), warnings: ["Uszkodzony zapis profilu meta."] };
    }
    if (!isRecord(value) || value.schemaVersion !== metaProfileSchemaVersion) {
        return { profile: createDefaultMetaProfile(registry), warnings: ["Nieobsługiwana wersja profilu meta."] };
    }
    const defaults = createDefaultMetaProfile(registry);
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
    const circleEntitlements = uniqueStrings(value.circleEntitlements);
    const demonsSource = isRecord(value.demons) ? value.demons : {};
    const registeredDemonIds = [...new Set(registry.entries.map(({ demonId }) => demonId))];
    if (!registeredDemonIds.includes(defaultDemonId)) registeredDemonIds.unshift(defaultDemonId);
    const demons = Object.fromEntries(registeredDemonIds.map((id) => [
        id,
        decodeDemonProgress(isRecord(demonsSource[id]) ? demonsSource[id] : {}, warnings),
    ])) as Record<string, DemonMetaProgress>;
    const unknownDemonIds = Object.keys(demonsSource).filter((id) => !registeredDemonIds.includes(id));
    if (unknownDemonIds.length > 0) warnings.push("Pominięto niezarejestrowane profile demonów.");
    const selection = decodeSelection(
        value.lastRunSelection,
        demons,
        unlockedPactRanks,
        circleEntitlements,
        registry,
        warnings,
    );
    const selectedDemon = demons[selection.demonId]!;
    const { equippedCosmeticId: _equippedCosmeticId, ...selectedDemonWithoutCosmetic } = selectedDemon;
    demons[selection.demonId] = {
        ...selectedDemonWithoutCosmetic,
        loadout: selection.awakensVariants,
        ...(selection.cosmeticId === undefined ? {} : { equippedCosmeticId: selection.cosmeticId }),
    };
    const profile = freezeMetaProfile({
        schemaVersion: metaProfileSchemaVersion,
        trialBook: normalizeTrialBook(value.trialBook),
        ember,
        unlockedPactRanks,
        circleEntitlements,
        demons,
        circleRecords: decodeCircleRecords(value.circleRecords, warnings),
        ...(value.doctrineRecords === undefined ? {} : { doctrineRecords: decodeCircleRecords(value.doctrineRecords, warnings) }),
        completedChallenges: uniqueStrings(value.completedChallenges),
        masteryMarkers: uniqueStrings(value.masteryMarkers).filter(isMasteryBadgeId),
        recentSettlementIds: uniqueStrings(value.recentSettlementIds).slice(-maximumRecentSettlements),
        lastRunSelection: selection,
    });
    return { profile: selection.doctrine === undefined ? profile : freezeMetaProfile({ ...profile, lastRunSelection: authorizeDoctrine(selection, profile) }), warnings: Object.freeze(warnings) };
}

export function encodeMetaProfile(profile: MetaProfileV1): string {
    return JSON.stringify(profile);
}

function createDefaultDemonProgress(selection = createDefaultRunMetaSelection()): DemonMetaProgress {
    return {
        paths: Object.fromEntries(upgradePaths.map((path) => [path, {
            awakened: false,
            ascendant: false,
            awakensActivations: 0,
            ascendantActivations: 0,
        }])) as Record<(typeof upgradePaths)[number], MetaPathProgress>,
        purchasedVariants: [defaultAwakensVariantId],
        loadout: selection.awakensVariants,
        unlockedCosmetics: [],
        masteryMarkers: [],
        record: { completions: 0, victories: 0, highestWinningCondemnation: 0 },
    };
}

function decodeDemonProgress(source: Record<string, unknown>, warnings: string[]): DemonMetaProgress {
    const defaults = createDefaultDemonProgress();
    const pathsSource = isRecord(source.paths) ? source.paths : {};
    const paths = Object.fromEntries(upgradePaths.map((path) => {
        const candidate = isRecord(pathsSource[path]) ? pathsSource[path] : {};
        return [path, {
            awakened: candidate.awakened === true,
            ascendant: candidate.ascendant === true,
            awakensActivations: nonNegativeInteger(candidate.awakensActivations, 0, warnings),
            ascendantActivations: nonNegativeInteger(candidate.ascendantActivations, 0, warnings),
        }];
    })) as Record<(typeof upgradePaths)[number], MetaPathProgress>;
    const rawVariants = uniqueStrings(source.purchasedVariants);
    const purchasedVariants = rawVariants.filter(isAwakensVariantId);
    if (!purchasedVariants.includes(defaultAwakensVariantId)) purchasedVariants.unshift(defaultAwakensVariantId);
    if (purchasedVariants.length !== rawVariants.length) warnings.push("Pominięto nieznane warianty Awakens.");
    const rawCosmetics = uniqueStrings(source.unlockedCosmetics);
    const unlockedCosmetics = rawCosmetics.filter(isAuraCosmeticId);
    if (unlockedCosmetics.length !== rawCosmetics.length) warnings.push("Pominięto nieznane kosmetyki.");
    const rawMarkers = uniqueStrings(source.masteryMarkers);
    const masteryMarkers = rawMarkers.filter(isMasteryBadgeId);
    if (masteryMarkers.length !== rawMarkers.length) warnings.push("Pominięto nieznane odznaki mistrzostwa.");
    const loadoutSource = isRecord(source.loadout) ? source.loadout : {};
    const loadout = Object.freeze(Object.fromEntries(upgradePaths.map((path) => {
        const id = loadoutSource[path];
        return [path, isAwakensVariantId(id) && awakensVariantsByPath[path].includes(id)
            && purchasedVariants.includes(id) ? id : defaults.loadout[path]];
    })) as Record<(typeof upgradePaths)[number], AwakensVariantId>);
    const recordSource = isRecord(source.record) ? source.record : {};
    return {
        paths,
        purchasedVariants,
        loadout,
        unlockedCosmetics,
        masteryMarkers,
        record: {
            completions: nonNegativeInteger(recordSource.completions, 0, warnings),
            victories: nonNegativeInteger(recordSource.victories, 0, warnings),
            highestWinningCondemnation: boundedInteger(recordSource.highestWinningCondemnation, 0, 9, 0, warnings),
        },
        ...(isAuraCosmeticId(source.equippedCosmeticId) && unlockedCosmetics.includes(source.equippedCosmeticId)
            ? { equippedCosmeticId: source.equippedCosmeticId }
            : {}),
    };
}

function decodeSelection(
    value: unknown,
    demons: Readonly<Record<string, DemonMetaProgress>>,
    unlockedPactRanks: Readonly<Record<PactId, number>>,
    circleEntitlements: readonly string[],
    registry: ContentRegistry,
    warnings: string[],
): RunMetaSelection {
    const defaults = createDefaultRunMetaSelection();
    if (!isRecord(value)) return defaults;
    const content = registry.entries.find((entry) => entry.demonId === value.demonId
        && entry.circleId === value.circleId && entry.arenaId === value.arenaId
        && (entry.requiredEntitlement === undefined || circleEntitlements.includes(entry.requiredEntitlement)))
        ?? registry.entries[0];
    if (content === undefined) return defaults;
    const demon = demons[content.demonId] ?? demons[defaultDemonId]!;
    const variants = isRecord(value.awakensVariants) ? value.awakensVariants : {};
    const ranks = isRecord(value.pactRanks) ? value.pactRanks : {};
    return Object.freeze({
        ...(decodeTrial(value.trial) === undefined ? (value.trial === undefined ? {} : { trialWarning: "Zdjęto nieobsługiwaną próbę." }) : { trial: decodeTrial(value.trial)! }),
        demonId: content.demonId,
        circleId: content.circleId,
        arenaId: content.arenaId,
        awakensVariants: Object.freeze(Object.fromEntries(upgradePaths.map((path) => {
            const variant = variants[path];
            if (isAwakensVariantId(variant)
                && awakensVariantsByPath[path].includes(variant)
                && demon.purchasedVariants.includes(variant)) {
                return [path, variant];
            }
            if (variant !== undefined) warnings.push(`Pominięto nieznany wariant dla ${path}.`);
            return [path, demon.loadout[path]];
        })) as Record<(typeof upgradePaths)[number], AwakensVariantId>),
        ...(value.doctrine === undefined ? {} : { doctrine: resolveDoctrine(value.doctrine).config }),
        ...(resolveDoctrine(value.doctrine).warning === undefined ? {} : { doctrineWarning: resolveDoctrine(value.doctrine).warning }),
        pactRanks: Object.freeze(Object.fromEntries(pactIds.map((id) => [
            id,
            content.supportedPacts.includes(id)
                ? boundedInteger(ranks[id], 0, unlockedPactRanks[id], defaults.pactRanks[id], warnings)
                : 0,
        ])) as Record<PactId, number>),
        ...(isAuraCosmeticId(value.cosmeticId) && demon.unlockedCosmetics.includes(value.cosmeticId)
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
        masteryMarkers: Object.freeze([...demon.masteryMarkers]),
        record: Object.freeze({ ...demon.record }),
    })]));
    return Object.freeze({
        ...profile,
        ...(profile.trialBook === undefined ? {} : { trialBook: normalizeTrialBook(profile.trialBook) }),
        ember: Object.freeze({ ...profile.ember }),
        unlockedPactRanks: Object.freeze({ ...profile.unlockedPactRanks }),
        circleEntitlements: Object.freeze([...profile.circleEntitlements]),
        demons: Object.freeze(demons),
        ...(profile.doctrineRecords === undefined ? {} : { doctrineRecords: Object.freeze(Object.fromEntries(
            Object.entries(profile.doctrineRecords).map(([key, record]) => [key, Object.freeze({ ...record })]),
        )) }),
        circleRecords: Object.freeze(Object.fromEntries(Object.entries(profile.circleRecords).map(([id, record]) => [
            id,
            Object.freeze({ ...record }),
        ]))),
        completedChallenges: Object.freeze([...profile.completedChallenges]),
        masteryMarkers: Object.freeze([...profile.masteryMarkers]),
        recentSettlementIds: Object.freeze([...profile.recentSettlementIds]),
        lastRunSelection: Object.freeze({
            ...profile.lastRunSelection,
            ...(profile.lastRunSelection.trial === undefined ? {} : { trial: decodeTrial(profile.lastRunSelection.trial) }),
            ...(profile.lastRunSelection.doctrine === undefined ? {} : { doctrine: Object.freeze({ ...profile.lastRunSelection.doctrine }) }),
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
