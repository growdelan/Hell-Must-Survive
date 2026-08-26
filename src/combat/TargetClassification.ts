import type { EnemyRole } from "./Combat";

export type TargetClass = "regular" | "elite" | "boss";
export type CombatTargetRole = EnemyRole | "gabriel";

const eliteRoles: ReadonlySet<EnemyRole> = new Set(["templar", "paladin", "siege-engine"]);

export function resolveTargetClass(role: CombatTargetRole): TargetClass {
    if (role === "gabriel") {
        return "boss";
    }
    return eliteRoles.has(role) ? "elite" : "regular";
}
