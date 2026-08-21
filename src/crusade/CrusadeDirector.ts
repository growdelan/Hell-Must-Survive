import type { EnemyRole } from "../combat/Combat";

export interface CrusadeSpawnWeight {
    readonly role: EnemyRole;
    readonly weight: number;
}

export interface CrusadePhaseDefinition {
    readonly id: "first-crusade" | "consecrated-host";
    readonly name: string;
    readonly startTimeMs: number;
    readonly endTimeMs: number;
    readonly spawnIntervalMs: Readonly<{ minimum: number; maximum: number }>;
    readonly spawns: readonly CrusadeSpawnWeight[];
    readonly announcement: string;
}

export type SpawnEdge = "top" | "right" | "bottom" | "left";

export interface CrusadeSpawnRequest {
    readonly scheduledAtMs: number;
    readonly phaseId: CrusadePhaseDefinition["id"];
    readonly role: EnemyRole;
    readonly edge: SpawnEdge;
    readonly edgeOffset: number;
}

export interface CrusadeDirectorUpdate {
    readonly spawns: readonly CrusadeSpawnRequest[];
    readonly phase: CrusadePhaseDefinition;
    readonly announcement?: string;
}

export interface RandomSource {
    next(): number;
}

export const crusadePhases: readonly CrusadePhaseDefinition[] = [
    {
        id: "first-crusade",
        name: "The First Crusade",
        startTimeMs: 0,
        endTimeMs: 180_000,
        spawnIntervalMs: { minimum: 2_800, maximum: 3_800 },
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 1 },
        ],
        announcement: "THE FIRST CRUSADE",
    },
    {
        id: "consecrated-host",
        name: "The Consecrated Host",
        startTimeMs: 180_000,
        endTimeMs: 360_000,
        spawnIntervalMs: { minimum: 2_000, maximum: 2_900 },
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 1 },
        ],
        announcement: "THE CONSECRATED HOST",
    },
] as const;

export function getCrusadePhase(activeTimeMs: number): CrusadePhaseDefinition {
    const safeTime = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    return crusadePhases.find((phase) => safeTime >= phase.startTimeMs && safeTime < phase.endTimeMs)
        ?? crusadePhases[crusadePhases.length - 1]!;
}

export class CrusadeDirector {
    private nextSpawnAtMs = 1_000;
    private currentPhaseId: CrusadePhaseDefinition["id"] = crusadePhases[0]!.id;
    private lastActiveTimeMs = 0;

    public constructor(private readonly random: RandomSource) {}

    public advance(activeTimeMs: number): CrusadeDirectorUpdate {
        const safeActiveTimeMs = Number.isFinite(activeTimeMs)
            ? Math.max(this.lastActiveTimeMs, activeTimeMs)
            : this.lastActiveTimeMs;
        const phase = getCrusadePhase(safeActiveTimeMs);
        const phaseChanged = phase.id !== this.currentPhaseId;
        this.currentPhaseId = phase.id;
        this.lastActiveTimeMs = safeActiveTimeMs;
        const spawns: CrusadeSpawnRequest[] = [];
        const scheduleEndMs = crusadePhases[crusadePhases.length - 1]!.endTimeMs;

        while (this.nextSpawnAtMs <= safeActiveTimeMs && this.nextSpawnAtMs < scheduleEndMs) {
            const spawnPhase = getCrusadePhase(this.nextSpawnAtMs);
            spawns.push({
                scheduledAtMs: this.nextSpawnAtMs,
                phaseId: spawnPhase.id,
                role: this.selectRole(spawnPhase),
                edge: this.selectEdge(),
                edgeOffset: this.random.next(),
            });
            const intervalRange = spawnPhase.spawnIntervalMs.maximum - spawnPhase.spawnIntervalMs.minimum;
            this.nextSpawnAtMs += spawnPhase.spawnIntervalMs.minimum + Math.floor(this.random.next() * (intervalRange + 1));
        }

        return {
            spawns,
            phase,
            ...(phaseChanged ? { announcement: phase.announcement } : {}),
        };
    }

    private selectRole(phase: CrusadePhaseDefinition): EnemyRole {
        const totalWeight = phase.spawns.reduce((total, spawn) => total + spawn.weight, 0);
        let selection = this.random.next() * totalWeight;
        for (const spawn of phase.spawns) {
            selection -= spawn.weight;
            if (selection < 0) {
                return spawn.role;
            }
        }
        return phase.spawns[phase.spawns.length - 1]!.role;
    }

    private selectEdge(): SpawnEdge {
        const edges: readonly SpawnEdge[] = ["top", "right", "bottom", "left"];
        return edges[Math.min(edges.length - 1, Math.floor(this.random.next() * edges.length))]!;
    }
}
