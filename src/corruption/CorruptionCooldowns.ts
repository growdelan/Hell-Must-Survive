import { corruptionAttackSpeedMultiplier } from "./CorruptionGrid";

export const directCorruptionAttackIds = [
    "auto-attack",
    "devour",
    "second-mouth",
    "tentacles",
    "beneath-all-things",
    "infernal-spines",
] as const;

export type DirectCorruptionAttackId = typeof directCorruptionAttackIds[number];
export type DirectAttackCooldowns = Record<DirectCorruptionAttackId, number>;

export function advanceDirectAttackCooldowns(
    cooldowns: Readonly<DirectAttackCooldowns>,
    deltaMs: number,
    bonusActive: boolean,
): DirectAttackCooldowns {
    const elapsed = Math.max(0, Number.isFinite(deltaMs) ? deltaMs : 0)
        * (bonusActive ? corruptionAttackSpeedMultiplier : 1);
    return Object.fromEntries(directCorruptionAttackIds.map((id) => [id, cooldowns[id] - elapsed])) as
        unknown as DirectAttackCooldowns;
}
