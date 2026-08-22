import type { EnemyRole } from "../combat/Combat";

export interface CrusadeSpawnWeight {
    readonly role: EnemyRole;
    readonly weight: number;
}

export interface CrusadePhaseDefinition {
    readonly id: "first-crusade" | "consecrated-host" | "inquisition" | "holy-war-machine" | "last-crusade";
    readonly name: string;
    readonly startTimeMs: number;
    readonly endTimeMs: number;
    readonly spawnIntervalMs: Readonly<{ minimum: number; maximum: number }>;
    readonly regularGroupSize: Readonly<{ minimum: number; maximum: number }>;
    readonly openingWaveSize: number;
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
    readonly groupKind: "regular" | "opening-wave";
    readonly placement: "world-edge" | "initial-assault";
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
        spawnIntervalMs: { minimum: 2_100, maximum: 2_600 },
        regularGroupSize: { minimum: 2, maximum: 3 },
        openingWaveSize: 6,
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
        spawnIntervalMs: { minimum: 1_900, maximum: 2_300 },
        regularGroupSize: { minimum: 3, maximum: 3 },
        openingWaveSize: 8,
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 1 },
        ],
        announcement: "THE CONSECRATED HOST",
    },
    {
        id: "inquisition",
        name: "The Inquisition",
        startTimeMs: 360_000,
        endTimeMs: 540_000,
        spawnIntervalMs: { minimum: 1_700, maximum: 2_100 },
        regularGroupSize: { minimum: 3, maximum: 4 },
        openingWaveSize: 10,
        spawns: [
            { role: "penitent", weight: 2 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 1 },
            { role: "priest", weight: 2 },
            { role: "exorcist", weight: 1 },
        ],
        announcement: "THE INQUISITION",
    },
    {
        id: "holy-war-machine",
        name: "The Holy War Machine",
        startTimeMs: 540_000,
        endTimeMs: 720_000,
        spawnIntervalMs: { minimum: 1_500, maximum: 1_800 },
        regularGroupSize: { minimum: 4, maximum: 4 },
        openingWaveSize: 12,
        spawns: [
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 2 },
            { role: "priest", weight: 1 },
            { role: "exorcist", weight: 1 },
            { role: "paladin", weight: 2 },
            { role: "siege-engine", weight: 1 },
        ],
        announcement: "THE HOLY WAR MACHINE",
    },
    {
        id: "last-crusade",
        name: "The Last Crusade",
        startTimeMs: 720_000,
        endTimeMs: 840_000,
        spawnIntervalMs: { minimum: 1_250, maximum: 1_550 },
        regularGroupSize: { minimum: 4, maximum: 5 },
        openingWaveSize: 14,
        spawns: [
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 2 },
            { role: "priest", weight: 2 },
            { role: "exorcist", weight: 2 },
            { role: "paladin", weight: 2 },
            { role: "siege-engine", weight: 1 },
        ],
        announcement: "THE LAST CRUSADE",
    },
] as const;

export function getCrusadePhase(activeTimeMs: number): CrusadePhaseDefinition {
    const safeTime = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    return crusadePhases.find((phase) => safeTime >= phase.startTimeMs && safeTime < phase.endTimeMs)
        ?? crusadePhases[crusadePhases.length - 1]!;
}

export class CrusadeDirector {
    private nextRegularGroupAtMs: number | undefined;
    private nextOpeningPhaseIndex = 0;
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

        while (true) {
            const openingPhase = crusadePhases[this.nextOpeningPhaseIndex];
            const openingAtMs = openingPhase === undefined
                ? Number.POSITIVE_INFINITY
                : openingPhase.startTimeMs === 0 ? 500 : openingPhase.startTimeMs;
            const regularAtMs = this.nextRegularGroupAtMs ?? Number.POSITIVE_INFINITY;
            const nextEventAtMs = Math.min(openingAtMs, regularAtMs);
            if (nextEventAtMs > safeActiveTimeMs || nextEventAtMs >= scheduleEndMs) {
                break;
            }

            if (openingAtMs <= regularAtMs) {
                spawns.push(...this.createOpeningWave(openingPhase!, openingAtMs));
                this.nextOpeningPhaseIndex += 1;
                this.nextRegularGroupAtMs = openingAtMs + this.selectInterval(openingPhase!);
            } else {
                const regularPhase = getCrusadePhase(regularAtMs);
                spawns.push(...this.createRegularGroup(regularPhase, regularAtMs));
                this.nextRegularGroupAtMs = regularAtMs + this.selectInterval(regularPhase);
            }
        }

        return {
            spawns,
            phase,
            ...(phaseChanged ? { announcement: phase.announcement } : {}),
        };
    }

    private createOpeningWave(phase: CrusadePhaseDefinition, scheduledAtMs: number): CrusadeSpawnRequest[] {
        const firstEdgeIndex = this.selectEdgeIndex();
        return Array.from({ length: phase.openingWaveSize }, (_, index) => ({
            scheduledAtMs,
            phaseId: phase.id,
            role: this.selectRole(phase),
            edge: this.edgeAt(firstEdgeIndex + index),
            edgeOffset: this.random.next(),
            groupKind: "opening-wave" as const,
            placement: phase.startTimeMs === 0 ? "initial-assault" as const : "world-edge" as const,
        }));
    }

    private createRegularGroup(phase: CrusadePhaseDefinition, scheduledAtMs: number): CrusadeSpawnRequest[] {
        const groupRange = phase.regularGroupSize.maximum - phase.regularGroupSize.minimum;
        const groupSize = phase.regularGroupSize.minimum + Math.floor(this.random.next() * (groupRange + 1));
        const edge = this.selectEdge();
        const centerOffset = 0.12 + this.random.next() * 0.76;
        return Array.from({ length: groupSize }, (_, index) => ({
            scheduledAtMs,
            phaseId: phase.id,
            role: this.selectRole(phase),
            edge,
            edgeOffset: Math.max(0.05, Math.min(0.95, centerOffset + (index - (groupSize - 1) / 2) * 0.035)),
            groupKind: "regular" as const,
            placement: "world-edge" as const,
        }));
    }

    private selectInterval(phase: CrusadePhaseDefinition): number {
        const intervalRange = phase.spawnIntervalMs.maximum - phase.spawnIntervalMs.minimum;
        return phase.spawnIntervalMs.minimum + Math.floor(this.random.next() * (intervalRange + 1));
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
        return this.edgeAt(this.selectEdgeIndex());
    }

    private selectEdgeIndex(): number {
        return Math.min(3, Math.floor(this.random.next() * 4));
    }

    private edgeAt(index: number): SpawnEdge {
        const edges: readonly SpawnEdge[] = ["top", "right", "bottom", "left"];
        return edges[index % edges.length]!;
    }
}
