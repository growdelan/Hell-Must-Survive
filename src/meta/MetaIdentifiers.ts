import type { UpgradePath } from "../progression/Upgrades";

export const demonIds = ["leviathan"] as const;
export const circleIds = ["hell-gate"] as const;
export const arenaIds = ["hell-gate-arena"] as const;
export const pactIds = ["broken-bastion", "blood-price", "unbroken-champion"] as const;
export const awakensVariantIds = [
    "infernal-rebirth",
    "second-heart",
    "feeding-frenzy",
    "void-shelter",
    "event-horizon",
    "brood-bloom",
    "molting-brood",
] as const;

export type DemonId = typeof demonIds[number];
export type CircleId = typeof circleIds[number];
export type ArenaId = typeof arenaIds[number];
export type PactId = typeof pactIds[number];
export type AwakensVariantId = typeof awakensVariantIds[number];

export const defaultDemonId: DemonId = "leviathan";
export const defaultCircleId: CircleId = "hell-gate";
export const defaultArenaId: ArenaId = "hell-gate-arena";
export const defaultAwakensVariantId: AwakensVariantId = "infernal-rebirth";
export const upgradePaths = ["gluttony", "abyss", "hellspawn"] as const satisfies readonly UpgradePath[];
export const awakensVariantsByPath: Readonly<Record<UpgradePath, readonly AwakensVariantId[]>> = Object.freeze({
    gluttony: Object.freeze<AwakensVariantId[]>(["infernal-rebirth", "second-heart", "feeding-frenzy"]),
    abyss: Object.freeze<AwakensVariantId[]>(["infernal-rebirth", "void-shelter", "event-horizon"]),
    hellspawn: Object.freeze<AwakensVariantId[]>(["infernal-rebirth", "brood-bloom", "molting-brood"]),
});

export function isDemonId(value: unknown): value is DemonId {
    return typeof value === "string" && demonIds.includes(value as DemonId);
}

export function isCircleId(value: unknown): value is CircleId {
    return typeof value === "string" && circleIds.includes(value as CircleId);
}

export function isArenaId(value: unknown): value is ArenaId {
    return typeof value === "string" && arenaIds.includes(value as ArenaId);
}

export function isPactId(value: unknown): value is PactId {
    return typeof value === "string" && pactIds.includes(value as PactId);
}

export function isAwakensVariantId(value: unknown): value is AwakensVariantId {
    return typeof value === "string" && awakensVariantIds.includes(value as AwakensVariantId);
}
