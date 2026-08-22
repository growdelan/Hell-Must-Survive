import type { UpgradeDefinition, UpgradePath } from "../progression/Upgrades";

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
