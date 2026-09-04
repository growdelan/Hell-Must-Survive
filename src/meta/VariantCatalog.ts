import type { UpgradePath } from "../progression/Upgrades";
import { defaultAwakensVariantId, type AwakensVariantId, type DemonId } from "./MetaIdentifiers";
import { freezeMetaProfile, type MetaProfileV1 } from "./MetaProfile";

export interface AwakensVariantDefinition {
    readonly id: Exclude<AwakensVariantId, "infernal-rebirth">;
    readonly path: UpgradePath;
    readonly tier: 1 | 2;
    readonly cost: 180 | 500;
    readonly name: string;
    readonly mechanic: string;
}

export const awakensVariantCatalog: readonly AwakensVariantDefinition[] = Object.freeze([
    { id: "second-heart", path: "gluttony", tier: 1, cost: 180, name: "Second Heart", mechanic: "Leczy 24% HP i chroni przez 250 ms; bez odepchnięcia." },
    { id: "feeding-frenzy", path: "gluttony", tier: 2, cost: 500, name: "Feeding Frenzy", mechanic: "Leczy 5%; dwa Devour w 8 s mają cooldown krótszy o 40%." },
    { id: "void-shelter", path: "abyss", tier: 1, cost: 180, name: "Void Shelter", mechanic: "Chroni przez 1800 ms; bez leczenia i przemieszczenia." },
    { id: "event-horizon", path: "abyss", tier: 2, cost: 500, name: "Event Horizon", mechanic: "Leczy 5% i przyciąga zwykłych o 90 px, elity o 25 px." },
    { id: "brood-bloom", path: "hellspawn", tier: 1, cost: 180, name: "Brood Bloom", mechanic: "Leczy 5% i próbuje utworzyć do trzech larw." },
    { id: "molting-brood", path: "hellspawn", tier: 2, cost: 500, name: "Molting Brood", mechanic: "Odświeża do czterech pomiotów i daje im +25% tempa przez 8 s." },
]);

export type VariantPurchaseStatus = "purchased" | "already-owned" | "locked" | "insufficient-ember" | "unknown";
export interface VariantPurchaseResult {
    readonly status: VariantPurchaseStatus;
    readonly profile: MetaProfileV1;
}

export function isForgeUnlocked(profile: MetaProfileV1): boolean {
    return profile.completedChallenges.includes("first-formal-result");
}

export function getVariantDefinition(id: AwakensVariantId): AwakensVariantDefinition | undefined {
    return awakensVariantCatalog.find((variant) => variant.id === id);
}

export function isVariantRequirementMet(
    profile: MetaProfileV1,
    demonId: DemonId,
    variant: AwakensVariantDefinition,
): boolean {
    const progress = profile.demons[demonId]?.paths[variant.path];
    if (progress === undefined) return false;
    return variant.tier === 1 ? progress.awakened : progress.ascendant;
}

export function purchaseAwakensVariant(
    profile: MetaProfileV1,
    demonId: DemonId,
    id: AwakensVariantId,
): VariantPurchaseResult {
    const variant = getVariantDefinition(id);
    if (variant === undefined) return { status: "unknown", profile };
    const demon = profile.demons[demonId];
    if (demon === undefined) return { status: "unknown", profile };
    if (demon.purchasedVariants.includes(id)) return { status: "already-owned", profile };
    if (!isVariantRequirementMet(profile, demonId, variant)) return { status: "locked", profile };
    if (profile.ember.balance < variant.cost) return { status: "insufficient-ember", profile };
    return {
        status: "purchased",
        profile: freezeMetaProfile({
            ...profile,
            ember: {
                ...profile.ember,
                balance: profile.ember.balance - variant.cost,
                totalSpent: profile.ember.totalSpent + variant.cost,
            },
            demons: {
                ...profile.demons,
                [demonId]: {
                    ...demon,
                    purchasedVariants: [...demon.purchasedVariants, id],
                },
            },
        }),
    };
}

export type VariantEquipStatus = "equipped" | "not-owned" | "wrong-path";
export interface VariantEquipResult {
    readonly status: VariantEquipStatus;
    readonly profile: MetaProfileV1;
}

export function equipAwakensVariant(
    profile: MetaProfileV1,
    demonId: DemonId,
    path: UpgradePath,
    id: AwakensVariantId,
): VariantEquipResult {
    const demon = profile.demons[demonId];
    if (demon === undefined) return { status: "not-owned", profile };
    const definition = getVariantDefinition(id);
    if (id !== defaultAwakensVariantId && definition?.path !== path) return { status: "wrong-path", profile };
    if (id !== defaultAwakensVariantId && !demon.purchasedVariants.includes(id)) {
        return { status: "not-owned", profile };
    }
    const awakensVariants = Object.freeze({ ...demon.loadout, [path]: id });
    return {
        status: "equipped",
        profile: freezeMetaProfile({
            ...profile,
            demons: { ...profile.demons, [demonId]: { ...demon, loadout: awakensVariants } },
            lastRunSelection: profile.lastRunSelection.demonId === demonId
                ? { ...profile.lastRunSelection, awakensVariants }
                : profile.lastRunSelection,
        }),
    };
}
