import type { DevourHit } from "./DevouringMaw";
import type { AwakensVariantId } from "../meta/MetaIdentifiers";
import type { UpgradePath } from "./Upgrades";
import { transformationRecoveryProfiles, type TransformationRecoveryProfile } from "./TransformationRecovery";

export interface AwakensVariantPlan {
    readonly variantId: AwakensVariantId;
    readonly recovery: TransformationRecoveryProfile;
    readonly effect?: "feeding-frenzy" | "brood-bloom" | "molting-brood";
}


export function resolveAwakensVariantPlan(path: UpgradePath, variantId: AwakensVariantId): AwakensVariantPlan {
    const valid = (path === "gluttony" && ["second-heart", "feeding-frenzy"].includes(variantId))
        || (path === "abyss" && ["void-shelter", "event-horizon"].includes(variantId))
        || (path === "hellspawn" && ["brood-bloom", "molting-brood"].includes(variantId));
    if (valid) {
        return Object.freeze({
            variantId,
            recovery: Object.freeze({
                ...transformationRecoveryProfiles.awakens,
                healingFraction: variantId === "second-heart" ? 0.30 : 0.12,
                protectionMs: variantId === "void-shelter" ? 2_000 : 900,
            }),
            effect: variantId === "feeding-frenzy" || variantId === "brood-bloom" || variantId === "molting-brood"
                ? variantId : undefined,
        });
    }
    return Object.freeze({ variantId: "infernal-rebirth", recovery: transformationRecoveryProfiles.awakens });
}

export function getAwakensDevourOutcome(
    variantId: AwakensVariantId | undefined,
    hits: readonly DevourHit[],
    cooldownMs: number,
    maxHp: number,
): Readonly<{ hits: readonly DevourHit[]; cooldownMs: number; healing: number }> {
    const empowered = variantId === "feeding-frenzy";
    return {
        hits: empowered ? hits.map((hit) => ({
            ...hit,
            damage: hit.damage * (hit.targetClass !== "regular" ? 1.3 : 1),
        })) : hits,
        cooldownMs: cooldownMs * (empowered ? 0.75 : 1),
        healing: empowered && hits.length > 0 ? maxHp * 0.02 : 0,
    };
}
