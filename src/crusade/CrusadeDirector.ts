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
    readonly speedMultiplier: number;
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
    readonly groupKind: "regular" | "opening-wave" | "peak-wave";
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

export type CrusadeProfileId = "desktop" | "mobile";

const phaseTimes = [
    { id: "first-crusade", name: "The First Crusade", startTimeMs: 0, endTimeMs: 180_000, announcement: "THE FIRST CRUSADE" },
    { id: "consecrated-host", name: "The Consecrated Host", startTimeMs: 180_000, endTimeMs: 360_000, announcement: "THE CONSECRATED HOST" },
    { id: "inquisition", name: "The Inquisition", startTimeMs: 360_000, endTimeMs: 540_000, announcement: "THE INQUISITION" },
    { id: "holy-war-machine", name: "The Holy War Machine", startTimeMs: 540_000, endTimeMs: 720_000, announcement: "THE HOLY WAR MACHINE" },
    { id: "last-crusade", name: "The Last Crusade", startTimeMs: 720_000, endTimeMs: 840_000, announcement: "THE LAST CRUSADE" },
] as const;

const desktopPhases: readonly CrusadePhaseDefinition[] = [
    {
        ...phaseTimes[0],
        spawnIntervalMs: { minimum: 2_000, maximum: 2_400 },
        regularGroupSize: { minimum: 3, maximum: 4 },
        openingWaveSize: 6,
        speedMultiplier: 1,
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 1 },
        ],
    },
    {
        ...phaseTimes[1],
        spawnIntervalMs: { minimum: 1_750, maximum: 2_050 },
        regularGroupSize: { minimum: 4, maximum: 5 },
        openingWaveSize: 10,
        speedMultiplier: 1.03,
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 1 },
        ],
    },
    {
        ...phaseTimes[2],
        spawnIntervalMs: { minimum: 1_450, maximum: 1_750 },
        regularGroupSize: { minimum: 5, maximum: 6 },
        openingWaveSize: 14,
        speedMultiplier: 1.06,
        spawns: [
            { role: "penitent", weight: 2 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 1 },
            { role: "priest", weight: 2 },
            { role: "exorcist", weight: 2 },
        ],
    },
    {
        ...phaseTimes[3],
        spawnIntervalMs: { minimum: 1_150, maximum: 1_400 },
        regularGroupSize: { minimum: 6, maximum: 8 },
        openingWaveSize: 20,
        speedMultiplier: 1.09,
        spawns: [
            { role: "crusader", weight: 1 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 },
            { role: "priest", weight: 2 },
            { role: "exorcist", weight: 2 },
            { role: "paladin", weight: 3 },
            { role: "siege-engine", weight: 1 },
        ],
    },
    {
        ...phaseTimes[4],
        spawnIntervalMs: { minimum: 900, maximum: 1_100 },
        regularGroupSize: { minimum: 8, maximum: 10 },
        openingWaveSize: 28,
        speedMultiplier: 1.12,
        spawns: [
            { role: "crusader", weight: 1 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 },
            { role: "priest", weight: 2 },
            { role: "exorcist", weight: 3 },
            { role: "paladin", weight: 3 },
            { role: "siege-engine", weight: 2 },
        ],
    },
] as const;

const mobilePhases: readonly CrusadePhaseDefinition[] = [
    {
        ...phaseTimes[0], spawnIntervalMs: { minimum: 2_000, maximum: 2_400 },
        regularGroupSize: { minimum: 2, maximum: 3 }, openingWaveSize: 6, speedMultiplier: 1,
        spawns: [{ role: "penitent", weight: 3 }, { role: "crusader", weight: 1 }],
    },
    {
        ...phaseTimes[1], spawnIntervalMs: { minimum: 1_800, maximum: 2_100 },
        regularGroupSize: { minimum: 3, maximum: 4 }, openingWaveSize: 8, speedMultiplier: 1.03,
        spawns: [
            { role: "penitent", weight: 2 }, { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 3 }, { role: "templar", weight: 2 },
        ],
    },
    {
        ...phaseTimes[2], spawnIntervalMs: { minimum: 1_550, maximum: 1_850 },
        regularGroupSize: { minimum: 4, maximum: 5 }, openingWaveSize: 10, speedMultiplier: 1.06,
        spawns: [
            { role: "penitent", weight: 1 }, { role: "crusader", weight: 1 },
            { role: "longbowman", weight: 3 }, { role: "templar", weight: 2 },
            { role: "priest", weight: 3 }, { role: "exorcist", weight: 2 },
        ],
    },
    {
        ...phaseTimes[3], spawnIntervalMs: { minimum: 1_300, maximum: 1_550 },
        regularGroupSize: { minimum: 5, maximum: 6 }, openingWaveSize: 14, speedMultiplier: 1.09,
        spawns: [
            { role: "crusader", weight: 1 }, { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 }, { role: "priest", weight: 2 },
            { role: "exorcist", weight: 3 }, { role: "paladin", weight: 3 },
            { role: "siege-engine", weight: 2 },
        ],
    },
    {
        ...phaseTimes[4], spawnIntervalMs: { minimum: 1_050, maximum: 1_250 },
        regularGroupSize: { minimum: 6, maximum: 7 }, openingWaveSize: 20, speedMultiplier: 1.12,
        spawns: [
            { role: "crusader", weight: 1 }, { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 }, { role: "priest", weight: 2 },
            { role: "exorcist", weight: 3 }, { role: "paladin", weight: 4 },
            { role: "siege-engine", weight: 3 },
        ],
    },
] as const;

export const crusadeProfiles: Readonly<Record<CrusadeProfileId, readonly CrusadePhaseDefinition[]>> = {
    desktop: desktopPhases,
    mobile: mobilePhases,
};

export const crusadePhases = crusadeProfiles.desktop;

export const lastCrusadePeakTimesMs = [750_000, 790_000, 830_000] as const;

export function getCrusadePhase(
    activeTimeMs: number,
    profileId: CrusadeProfileId = "desktop",
): CrusadePhaseDefinition {
    const safeTime = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    const phases = crusadeProfiles[profileId];
    return phases.find((phase) => safeTime >= phase.startTimeMs && safeTime < phase.endTimeMs)
        ?? phases[phases.length - 1]!;
}

export class CrusadeDirector {
    private readonly phases: readonly CrusadePhaseDefinition[];
    private readonly peakRandom: RandomSource;
    private nextRegularGroupAtMs: number | undefined;
    private nextOpeningPhaseIndex = 0;
    private nextPeakIndex = 0;
    private currentPhaseId: CrusadePhaseDefinition["id"] = "first-crusade";
    private lastActiveTimeMs = 0;

    public constructor(
        private readonly random: RandomSource,
        private readonly profileId: CrusadeProfileId = "desktop",
    ) {
        this.phases = crusadeProfiles[profileId];
        this.peakRandom = new DeterministicRandom(Math.floor(random.next() * 0x1_0000_0000));
    }

    public advance(activeTimeMs: number): CrusadeDirectorUpdate {
        const safeActiveTimeMs = Number.isFinite(activeTimeMs)
            ? Math.max(this.lastActiveTimeMs, activeTimeMs)
            : this.lastActiveTimeMs;
        const phase = getCrusadePhase(safeActiveTimeMs, this.profileId);
        const phaseChanged = phase.id !== this.currentPhaseId;
        this.currentPhaseId = phase.id;
        this.lastActiveTimeMs = safeActiveTimeMs;
        const spawns: CrusadeSpawnRequest[] = [];
        const scheduleEndMs = this.phases[this.phases.length - 1]!.endTimeMs;

        while (true) {
            const openingPhase = this.phases[this.nextOpeningPhaseIndex];
            const openingAtMs = openingPhase === undefined
                ? Number.POSITIVE_INFINITY
                : openingPhase.startTimeMs === 0 ? 500 : openingPhase.startTimeMs;
            const regularAtMs = this.nextRegularGroupAtMs ?? Number.POSITIVE_INFINITY;
            const peakAtMs = lastCrusadePeakTimesMs[this.nextPeakIndex] ?? Number.POSITIVE_INFINITY;
            const nextEventAtMs = Math.min(openingAtMs, regularAtMs, peakAtMs);
            if (nextEventAtMs > safeActiveTimeMs || nextEventAtMs >= scheduleEndMs) {
                break;
            }

            if (openingAtMs <= regularAtMs) {
                spawns.push(...this.createOpeningWave(openingPhase!, openingAtMs));
                this.nextOpeningPhaseIndex += 1;
                this.nextRegularGroupAtMs = openingAtMs + this.selectInterval(openingPhase!);
            } else if (peakAtMs <= regularAtMs) {
                spawns.push(...this.createPeakWave(peakAtMs));
                this.nextPeakIndex += 1;
            } else {
                const regularPhase = getCrusadePhase(regularAtMs, this.profileId);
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

    private createPeakWave(scheduledAtMs: number): CrusadeSpawnRequest[] {
        const phase = this.phases[this.phases.length - 1]!;
        const size = this.profileId === "desktop" ? 28 : 20;
        const firstEdgeIndex = this.selectEdgeIndex(this.peakRandom);
        return Array.from({ length: size }, (_, index) => ({
            scheduledAtMs,
            phaseId: phase.id,
            role: this.selectRole(phase, this.peakRandom),
            edge: this.edgeAt(firstEdgeIndex + index),
            edgeOffset: this.peakRandom.next(),
            groupKind: "peak-wave" as const,
            placement: "world-edge" as const,
        }));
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

    private selectRole(phase: CrusadePhaseDefinition, random: RandomSource = this.random): EnemyRole {
        const totalWeight = phase.spawns.reduce((total, spawn) => total + spawn.weight, 0);
        let selection = random.next() * totalWeight;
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

    private selectEdgeIndex(random: RandomSource = this.random): number {
        return Math.min(3, Math.floor(random.next() * 4));
    }

    private edgeAt(index: number): SpawnEdge {
        const edges: readonly SpawnEdge[] = ["top", "right", "bottom", "left"];
        return edges[index % edges.length]!;
    }
}

class DeterministicRandom implements RandomSource {
    public constructor(private state: number) {}

    public next(): number {
        this.state = (Math.imul(this.state, 1_664_525) + 1_013_904_223) >>> 0;
        return this.state / 0x1_0000_0000;
    }
}
