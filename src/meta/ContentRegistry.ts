import type { MetaProfileV1 } from "./MetaProfile";
import {
    pactIds,
    type ArenaId,
    type CircleId,
    type DemonId,
    type PactId,
} from "./MetaIdentifiers";
import type { RunMetaSelection } from "./RunMetaConfig";

export interface ContentEntry {
    readonly id: string;
    readonly demonId: DemonId;
    readonly circleId: CircleId;
    readonly arenaId: ArenaId;
    readonly name: string;
    readonly supportedPacts: readonly PactId[];
    readonly requiredEntitlement?: string;
}

export interface ContentRegistry {
    readonly entries: readonly ContentEntry[];
}

export const productionContentRegistry: ContentRegistry = Object.freeze({
    entries: Object.freeze([Object.freeze({
        id: "leviathan-hell-gate",
        demonId: "leviathan",
        circleId: "hell-gate",
        arenaId: "hell-gate-arena",
        name: "Lewiatan · Hell Gate",
        supportedPacts: pactIds,
    })]),
});

export function getAvailableContent(profile: MetaProfileV1, registry: ContentRegistry): readonly ContentEntry[] {
    return Object.freeze(registry.entries.filter((entry) => entry.requiredEntitlement === undefined
        || profile.circleEntitlements.includes(entry.requiredEntitlement)));
}

export function shouldShowContentSelector(registry: ContentRegistry): boolean {
    return registry.entries.length >= 2;
}

export function selectContentEntry(profile: MetaProfileV1, entry: ContentEntry): RunMetaSelection {
    const demon = profile.demons[entry.demonId];
    if (demon === undefined) throw new Error(`Brak profilu demona ${entry.demonId}.`);
    const pactRanks = Object.fromEntries(pactIds.map((id) => [
        id,
        entry.supportedPacts.includes(id) ? profile.lastRunSelection.pactRanks[id] : 0,
    ])) as Record<PactId, number>;
    return Object.freeze({
        demonId: entry.demonId,
        circleId: entry.circleId,
        arenaId: entry.arenaId,
        pactRanks: Object.freeze(pactRanks),
        awakensVariants: Object.freeze({ ...demon.loadout }),
        ...(demon.equippedCosmeticId === undefined ? {} : { cosmeticId: demon.equippedCosmeticId }),
    });
}
