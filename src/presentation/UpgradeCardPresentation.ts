import { availableUpgrades, isHybridUpgrade, type UpgradeDefinition, type UpgradePath } from "../progression/Upgrades";
import type { UpgradeUnlockedPayload } from "../gameEvents";

const pathOrder: readonly UpgradePath[] = ["gluttony", "abyss", "hellspawn"];
const pathLabels: Readonly<Record<UpgradePath, string>> = {
    gluttony: "GLUTTONY",
    abyss: "ABYSS",
    hellspawn: "HELLSPAWN",
};

export function getUpgradePathLabel(
    card: Pick<UpgradeDefinition, "path" | "requiredPathPoints">,
): string {
    const requiredPaths = pathOrder.filter((path) => (card.requiredPathPoints?.[path] ?? 0) > 0);
    const displayedPaths = requiredPaths.length > 0 ? requiredPaths : [card.path];
    return displayedPaths.map((path) => pathLabels[path]).join(" + ");
}

export function getUpgradeRequirementLabel(
    card: UpgradeDefinition,
    definitions: readonly UpgradeDefinition[] = availableUpgrades,
): string {
    if (isHybridUpgrade(card)) {
        const requirements = pathOrder
            .filter((path) => (card.requiredPathPoints?.[path] ?? 0) > 0)
            .map((path) => `${card.requiredPathPoints![path]} ${pathLabels[path]}`);
        return `HYBRYDA • WYMAGA: ${requirements.join(" + ")}`;
    }
    if (card.core) {
        const unlockedCount = definitions.filter((definition) =>
            definition.prerequisite?.upgradeIds.includes(card.id) && definition.prerequisite.mode === "all"
            && !isHybridUpgrade(definition)).length;
        return `RDZEŃ • ODBLOKOWUJE ${unlockedCount} KART`;
    }
    if (card.prerequisite !== undefined) {
        return `WYMAGA: ${card.prerequisite.label} ✓`;
    }
    return "DZIAŁA NATYCHMIAST";
}

export function getUpgradeUnlockMessage(coreName: string, unlockedNames: readonly string[]): string {
    return unlockedNames.length > 0
        ? `ODBLOKOWANO: ${unlockedNames.join(", ")}`
        : `ODBLOKOWANO: AKTYWNY RDZEŃ ${coreName.toUpperCase()}`;
}

export function mergeUpgradeUnlockPayload(
    pending: UpgradeUnlockedPayload | undefined,
    next: UpgradeUnlockedPayload,
): UpgradeUnlockedPayload {
    if (pending === undefined) {
        return next;
    }
    return {
        coreName: pending.coreName,
        unlockedNames: [...new Set([...pending.unlockedNames, ...next.unlockedNames])],
    };
}
