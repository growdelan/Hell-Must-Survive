import type { EnemyRole } from "../combat/Combat";
import type { CrusadeProfileId } from "./CrusadeDirector";

export type LimitedEnemyRole = "priest" | "exorcist" | "paladin" | "siege-engine";

export interface CrusadePressureLimits {
    readonly roles: Readonly<Record<LimitedEnemyRole, number>>;
    readonly gateAttackers: number;
}

interface PressurePhase {
    readonly startTimeMs: number;
    readonly desktop: CrusadePressureLimits;
    readonly mobile: CrusadePressureLimits;
}

const roleLimits = (
    priest: number,
    exorcist: number,
    paladin: number,
    siegeEngine: number,
): Readonly<Record<LimitedEnemyRole, number>> => Object.freeze({
    priest,
    exorcist,
    paladin,
    "siege-engine": siegeEngine,
});

const pressurePhases: readonly PressurePhase[] = [
    {
        startTimeMs: 0,
        desktop: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 2 },
        mobile: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 2 },
    },
    {
        startTimeMs: 45_000,
        desktop: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 3 },
        mobile: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 3 },
    },
    {
        startTimeMs: 180_000,
        desktop: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 4 },
        mobile: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 4 },
    },
    {
        startTimeMs: 270_000,
        desktop: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 5 },
        mobile: { roles: roleLimits(0, 0, 0, 0), gateAttackers: 4 },
    },
    {
        startTimeMs: 360_000,
        desktop: { roles: roleLimits(2, 2, 0, 0), gateAttackers: 5 },
        mobile: { roles: roleLimits(1, 1, 0, 0), gateAttackers: 5 },
    },
    {
        startTimeMs: 390_000,
        desktop: { roles: roleLimits(3, 3, 0, 0), gateAttackers: 5 },
        mobile: { roles: roleLimits(2, 2, 0, 0), gateAttackers: 5 },
    },
    {
        startTimeMs: 540_000,
        desktop: { roles: roleLimits(3, 3, 3, 1), gateAttackers: 7 },
        mobile: { roles: roleLimits(2, 2, 2, 1), gateAttackers: 6 },
    },
    {
        startTimeMs: 720_000,
        desktop: { roles: roleLimits(4, 4, 4, 2), gateAttackers: 8 },
        mobile: { roles: roleLimits(3, 3, 3, 2), gateAttackers: 7 },
    },
] as const;

export function getCrusadePressureLimits(
    activeTimeMs: number,
    profileId: CrusadeProfileId = "desktop",
): CrusadePressureLimits {
    const safeActiveTimeMs = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    for (let index = pressurePhases.length - 1; index >= 0; index -= 1) {
        const phase = pressurePhases[index]!;
        if (safeActiveTimeMs >= phase.startTimeMs) {
            return phase[profileId];
        }
    }
    return pressurePhases[0]![profileId];
}

export function getRoleLimitReplacement(role: LimitedEnemyRole): EnemyRole {
    return role === "priest" ? "longbowman" : "templar";
}

export function resolveLimitedSpawnRoles(
    requestedRoles: readonly EnemyRole[],
    livingRoles: readonly EnemyRole[],
    activeTimeMs: number,
    profileId: CrusadeProfileId = "desktop",
    bypass = false,
): readonly EnemyRole[] {
    if (bypass) {
        return [...requestedRoles];
    }

    const limits = getCrusadePressureLimits(activeTimeMs, profileId).roles;
    const counts: Record<LimitedEnemyRole, number> = {
        priest: 0,
        exorcist: 0,
        paladin: 0,
        "siege-engine": 0,
    };
    for (const role of livingRoles) {
        if (isLimitedEnemyRole(role)) {
            counts[role] += 1;
        }
    }

    return requestedRoles.map((role) => {
        if (!isLimitedEnemyRole(role)) {
            return role;
        }
        if (counts[role] >= limits[role]) {
            return getRoleLimitReplacement(role);
        }
        counts[role] += 1;
        return role;
    });
}

export function resolveLimitedSpawnRequests<T extends Readonly<{ role: EnemyRole }>>(
    requests: readonly T[],
    livingRoles: readonly EnemyRole[],
    activeTimeMs: number,
    profileId: CrusadeProfileId = "desktop",
    bypass = false,
): readonly (Omit<T, "role"> & Readonly<{ role: EnemyRole }>)[] {
    const roles = resolveLimitedSpawnRoles(
        requests.map((request) => request.role),
        livingRoles,
        activeTimeMs,
        profileId,
        bypass,
    );
    return requests.map((request, index) => ({
        ...request,
        plannedRole: request.role,
        role: roles[index]!,
    }));
}

function isLimitedEnemyRole(role: EnemyRole): role is LimitedEnemyRole {
    return role === "priest" || role === "exorcist" || role === "paladin" || role === "siege-engine";
}
