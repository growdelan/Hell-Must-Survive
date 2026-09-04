import type { UpgradePath } from "../progression/Upgrades";

export const auraCosmeticByPath = Object.freeze({
    gluttony: "aura-gluttony",
    abyss: "aura-abyss",
    hellspawn: "aura-hellspawn",
} as const satisfies Readonly<Record<UpgradePath, string>>);

export const auraCosmeticIds = Object.freeze(Object.values(auraCosmeticByPath));
export type AuraCosmeticId = typeof auraCosmeticByPath[UpgradePath];

export const masteryBadgeThresholds = [3, 6, 9] as const;
export const masteryBadgeIds = ["condemnation-3", "condemnation-6", "condemnation-9"] as const;
export type MasteryBadgeId = typeof masteryBadgeIds[number];

export function getMasteryBadgeId(condemnation: typeof masteryBadgeThresholds[number]): MasteryBadgeId {
    return `condemnation-${condemnation}` as MasteryBadgeId;
}

export function isAuraCosmeticId(value: unknown): value is AuraCosmeticId {
    return typeof value === "string" && auraCosmeticIds.includes(value as AuraCosmeticId);
}

export function isMasteryBadgeId(value: unknown): value is MasteryBadgeId {
    return typeof value === "string" && masteryBadgeIds.includes(value as MasteryBadgeId);
}

export function getAuraColor(cosmeticId: string | undefined): number | undefined {
    if (cosmeticId === auraCosmeticByPath.gluttony) return 0xd84444;
    if (cosmeticId === auraCosmeticByPath.abyss) return 0x8754d9;
    if (cosmeticId === auraCosmeticByPath.hellspawn) return 0xe88735;
    return undefined;
}
