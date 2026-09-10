import { DoctrineManeuvers } from "./DoctrineManeuvers";
import { baselineDoctrine, doctrineGroupSize, doctrineIntervalScale, doctrinePressureMultiplier, doctrineRoleWeight, type DoctrineConfig, type DoctrineId } from "./CrusadeDoctrines";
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
    readonly regularDelayAfterOpeningMs?: number;
    readonly speedMultiplier: number;
    readonly spawns: readonly CrusadeSpawnWeight[];
    readonly announcement: string;
}

export type SpawnEdge = "top" | "right" | "bottom" | "left";

export interface CrusadeSpawnRequest {
    readonly scheduledAtMs: number;
    readonly phaseId: CrusadePhaseDefinition["id"];
    readonly role: EnemyRole;
    readonly plannedRole?: EnemyRole;
    readonly edge: SpawnEdge;
    readonly edgeOffset: number;
    readonly groupKind: "regular" | "opening-wave" | "peak-wave";
    readonly placement: "world-edge" | "initial-assault";
}

export interface CrusadeDirectorUpdate {
    readonly spawns: readonly CrusadeSpawnRequest[];
    readonly phase: CrusadePhaseDefinition;
    readonly announcement?: string;
    readonly preparedTransition?: CrusadePreparedTransition;
}

export interface CrusadePreparedTransition {
    readonly phase: CrusadePhaseDefinition;
    readonly startsAtMs: number;
}

interface PopulationGateWindow {
    readonly endsAtMs: number;
    readonly maximumActiveEnemies: number;
}

interface PendingSpawnBatch {
    readonly phaseId: CrusadePhaseDefinition["id"];
    readonly groupKind: CrusadeSpawnRequest["groupKind"];
    readonly scheduledAtMs: number;
    readonly spawns: CrusadeSpawnRequest[];
    populationWindowStarted: boolean;
    rolesResolved: boolean;
}

export type CrusadeSpawnBatchResolver = (
    spawns: readonly CrusadeSpawnRequest[],
    immediate: boolean,
) => readonly CrusadeSpawnRequest[];

export interface RandomSource {
    next(): number;
}

export type CrusadeProfileId = "desktop" | "mobile";

const phaseTimes = [
    { id: "first-crusade", name: "The First Crusade", startTimeMs: 0, endTimeMs: 180_000, announcement: "THE FIRST CRUSADE" },
    { id: "consecrated-host", name: "The Consecrated Host", startTimeMs: 180_000, endTimeMs: 360_000, announcement: "THE CONSECRATED HOST" },
    { id: "inquisition", name: "The Inquisition", startTimeMs: 360_000, endTimeMs: 390_000, announcement: "THE INQUISITION" },
    { id: "inquisition", name: "The Inquisition", startTimeMs: 390_000, endTimeMs: 540_000, announcement: "THE INQUISITION" },
    { id: "holy-war-machine", name: "The Holy War Machine", startTimeMs: 540_000, endTimeMs: 720_000, announcement: "THE HOLY WAR MACHINE" },
    { id: "last-crusade", name: "The Last Crusade", startTimeMs: 720_000, endTimeMs: 840_000, announcement: "THE LAST CRUSADE" },
] as const;

const desktopPhases: readonly CrusadePhaseDefinition[] = [
    {
        ...phaseTimes[0],
        spawnIntervalMs: { minimum: 3_500, maximum: 4_200 },
        regularGroupSize: { minimum: 2, maximum: 3 },
        openingWaveSize: 4,
        speedMultiplier: 1,
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 1 },
        ],
    },
    {
        ...phaseTimes[1],
        spawnIntervalMs: { minimum: 2_800, maximum: 3_400 },
        regularGroupSize: { minimum: 2, maximum: 3 },
        openingWaveSize: 5,
        speedMultiplier: 1.02,
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 2 },
            { role: "templar", weight: 1 },
        ],
    },
    {
        ...phaseTimes[2],
        spawnIntervalMs: { minimum: 1_900, maximum: 2_200 },
        regularGroupSize: { minimum: 4, maximum: 5 },
        openingWaveSize: 8,
        regularDelayAfterOpeningMs: 3_500,
        speedMultiplier: 1.04,
        spawns: [
            { role: "penitent", weight: 3 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 1 },
            { role: "priest", weight: 1 },
            { role: "exorcist", weight: 1 },
        ],
    },
    {
        ...phaseTimes[3],
        spawnIntervalMs: { minimum: 1_600, maximum: 1_900 },
        regularGroupSize: { minimum: 5, maximum: 6 },
        openingWaveSize: 0,
        speedMultiplier: 1.04,
        spawns: [
            { role: "penitent", weight: 2 },
            { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 1 },
            { role: "priest", weight: 1 },
            { role: "exorcist", weight: 2 },
        ],
    },
    {
        ...phaseTimes[4],
        spawnIntervalMs: { minimum: 1_350, maximum: 1_650 },
        regularGroupSize: { minimum: 5, maximum: 6 },
        openingWaveSize: 12,
        speedMultiplier: 1.07,
        spawns: [
            { role: "crusader", weight: 1 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 },
            { role: "priest", weight: 1 },
            { role: "exorcist", weight: 2 },
            { role: "paladin", weight: 2 },
            { role: "siege-engine", weight: 1 },
        ],
    },
    {
        ...phaseTimes[5],
        spawnIntervalMs: { minimum: 1_150, maximum: 1_400 },
        regularGroupSize: { minimum: 6, maximum: 8 },
        openingWaveSize: 16,
        speedMultiplier: 1.10,
        spawns: [
            { role: "crusader", weight: 1 },
            { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 },
            { role: "priest", weight: 1 },
            { role: "exorcist", weight: 2 },
            { role: "paladin", weight: 3 },
            { role: "siege-engine", weight: 2 },
        ],
    },
] as const;

const mobilePhases: readonly CrusadePhaseDefinition[] = [
    {
        ...phaseTimes[0], spawnIntervalMs: { minimum: 3_700, maximum: 4_400 },
        regularGroupSize: { minimum: 1, maximum: 2 }, openingWaveSize: 3, speedMultiplier: 1,
        spawns: [{ role: "penitent", weight: 3 }, { role: "crusader", weight: 1 }],
    },
    {
        ...phaseTimes[1], spawnIntervalMs: { minimum: 3_200, maximum: 3_800 },
        regularGroupSize: { minimum: 2, maximum: 3 }, openingWaveSize: 4, speedMultiplier: 1.02,
        spawns: [
            { role: "penitent", weight: 2 }, { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 3 }, { role: "templar", weight: 1 },
        ],
    },
    {
        ...phaseTimes[2], spawnIntervalMs: { minimum: 2_000, maximum: 2_300 },
        regularGroupSize: { minimum: 3, maximum: 4 }, openingWaveSize: 7,
        regularDelayAfterOpeningMs: 3_500, speedMultiplier: 1.04,
        spawns: [
            { role: "penitent", weight: 2 }, { role: "crusader", weight: 2 },
            { role: "longbowman", weight: 3 }, { role: "templar", weight: 1 },
            { role: "priest", weight: 1 }, { role: "exorcist", weight: 1 },
        ],
    },
    {
        ...phaseTimes[3], spawnIntervalMs: { minimum: 1_750, maximum: 2_050 },
        regularGroupSize: { minimum: 4, maximum: 5 }, openingWaveSize: 0, speedMultiplier: 1.04,
        spawns: [
            { role: "penitent", weight: 1 }, { role: "crusader", weight: 1 },
            { role: "longbowman", weight: 3 }, { role: "templar", weight: 1 },
            { role: "priest", weight: 2 }, { role: "exorcist", weight: 1 },
        ],
    },
    {
        ...phaseTimes[4], spawnIntervalMs: { minimum: 1_500, maximum: 1_800 },
        regularGroupSize: { minimum: 4, maximum: 5 }, openingWaveSize: 10, speedMultiplier: 1.07,
        spawns: [
            { role: "crusader", weight: 1 }, { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 }, { role: "priest", weight: 1 },
            { role: "exorcist", weight: 2 }, { role: "paladin", weight: 2 },
            { role: "siege-engine", weight: 1 },
        ],
    },
    {
        ...phaseTimes[5], spawnIntervalMs: { minimum: 1_300, maximum: 1_550 },
        regularGroupSize: { minimum: 5, maximum: 6 }, openingWaveSize: 13, speedMultiplier: 1.10,
        spawns: [
            { role: "crusader", weight: 1 }, { role: "longbowman", weight: 3 },
            { role: "templar", weight: 2 }, { role: "priest", weight: 1 },
            { role: "exorcist", weight: 2 }, { role: "paladin", weight: 3 },
            { role: "siege-engine", weight: 2 },
        ],
    },
] as const;

export const crusadeProfiles: Readonly<Record<CrusadeProfileId, readonly CrusadePhaseDefinition[]>> = {
    desktop: desktopPhases,
    mobile: mobilePhases,
};

export const crusadePhases = crusadeProfiles.desktop;

export const lastCrusadePeakWaves = [
    { scheduledAtMs: 750_000, desktopSize: 14, mobileSize: 10 },
    { scheduledAtMs: 790_000, desktopSize: 16, mobileSize: 12 },
    { scheduledAtMs: 815_000, desktopSize: 18, mobileSize: 14 },
] as const;

export const lastCrusadePeakTimesMs = lastCrusadePeakWaves.map((wave) => wave.scheduledAtMs);

export class CrusadePhasePopulationGate {
    private readonly pendingBatches: PendingSpawnBatch[] = [];
    private window: PopulationGateWindow | undefined;
    private drainingBacklog = false;
    private nextBacklogReleaseAtMs: number | undefined;
    private inquisitionRegularBlockedUntilMs = 0;

    public constructor(private readonly profileId: CrusadeProfileId = "desktop", private readonly doctrineId: DoctrineId = "baseline") {}

    public release(
        activeTimeMs: number,
        activeEnemyCount: number,
        enemyLimit: number,
        spawns: readonly CrusadeSpawnRequest[],
        resolveBatch: CrusadeSpawnBatchResolver = (batch) => batch,
    ): readonly CrusadeSpawnRequest[] {
        const safeActiveTimeMs = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
        const safeActiveEnemyCount = Number.isFinite(activeEnemyCount) ? Math.max(0, Math.floor(activeEnemyCount)) : 0;
        const safeEnemyLimit = Number.isFinite(enemyLimit) ? Math.max(0, Math.floor(enemyLimit)) : 0;
        this.enqueue(spawns);
        if (!this.drainingBacklog && this.pendingBatches.some((batch) => this.isNamedOpening(batch))) {
            this.drainingBacklog = true;
        }
        if (!this.drainingBacklog) {
            return this.takeAllPending(resolveBatch);
        }

        const batch = this.pendingBatches[0];
        if (batch === undefined) {
            if (this.window !== undefined && safeActiveTimeMs <= this.window.endsAtMs) {
                return [];
            }
            this.resetDrain();
            return [];
        }
        if (this.isNamedOpening(batch) && !batch.populationWindowStarted) {
            batch.populationWindowStarted = true;
            this.window = {
                endsAtMs: safeActiveTimeMs + 5_000,
                maximumActiveEnemies: Math.floor(safeActiveEnemyCount * 1.3),
            };
            this.nextBacklogReleaseAtMs = undefined;
        }
        if (batch.groupKind === "regular"
            && batch.phaseId === "inquisition"
            && safeActiveTimeMs < this.inquisitionRegularBlockedUntilMs) {
            return [];
        }
        this.resolveBatchRoles(batch, resolveBatch);

        if (this.window !== undefined && safeActiveTimeMs <= this.window.endsAtMs) {
            const maximumActiveEnemies = Math.min(this.window.maximumActiveEnemies, safeEnemyLimit);
            const availableSlots = Math.max(0, maximumActiveEnemies - safeActiveEnemyCount);
            return this.releaseFromBatch(batch, availableSlots, safeActiveTimeMs);
        }

        this.window = undefined;
        if (this.nextBacklogReleaseAtMs !== undefined && safeActiveTimeMs < this.nextBacklogReleaseAtMs) {
            return [];
        }

        const phase = getCrusadePhase(safeActiveTimeMs, this.profileId);
        const availableSlots = Math.max(0, safeEnemyLimit - safeActiveEnemyCount);
        const releaseCount = Math.min(availableSlots, doctrineGroupSize(this.doctrineId, phase.regularGroupSize.maximum, phase.startTimeMs));
        this.nextBacklogReleaseAtMs = safeActiveTimeMs + phase.spawnIntervalMs.minimum
            * doctrineIntervalScale(this.doctrineId, phase.startTimeMs, phase.regularGroupSize.minimum, phase.regularGroupSize.maximum)
            * (this.doctrineId === "baseline" ? 1 : 0.75);
        return this.releaseFromBatch(batch, releaseCount, safeActiveTimeMs);
    }

    private enqueue(spawns: readonly CrusadeSpawnRequest[]): void {
        for (const spawn of spawns) {
            const previous = this.pendingBatches[this.pendingBatches.length - 1];
            if (previous !== undefined
                && previous.scheduledAtMs === spawn.scheduledAtMs
                && previous.phaseId === spawn.phaseId
                && previous.groupKind === spawn.groupKind) {
                previous.spawns.push(spawn);
                continue;
            }
            this.pendingBatches.push({
                phaseId: spawn.phaseId,
                groupKind: spawn.groupKind,
                scheduledAtMs: spawn.scheduledAtMs,
                spawns: [spawn],
                populationWindowStarted: false,
                rolesResolved: false,
            });
        }
    }

    private releaseFromBatch(
        batch: PendingSpawnBatch,
        limit: number,
        activeTimeMs: number,
    ): readonly CrusadeSpawnRequest[] {
        const released = batch.spawns.splice(0, Math.max(0, limit));
        if (batch.spawns.length > 0) {
            return released;
        }
        this.pendingBatches.shift();
        if (this.isInquisitionOpening(batch)) {
            this.inquisitionRegularBlockedUntilMs = activeTimeMs + 3_500;
        }
        if (this.pendingBatches.length === 0
            && (this.window === undefined || activeTimeMs > this.window.endsAtMs)) {
            this.resetDrain();
        }
        return released;
    }

    private takeAllPending(resolveBatch: CrusadeSpawnBatchResolver): readonly CrusadeSpawnRequest[] {
        return this.pendingBatches.splice(0).flatMap((batch) => {
            this.resolveBatchRoles(batch, resolveBatch);
            return batch.spawns;
        });
    }

    private resolveBatchRoles(batch: PendingSpawnBatch, resolveBatch: CrusadeSpawnBatchResolver): void {
        if (batch.rolesResolved) {
            return;
        }
        batch.rolesResolved = true;
        batch.spawns.splice(0, batch.spawns.length, ...resolveBatch(batch.spawns, !this.drainingBacklog));
    }

    private resetDrain(): void {
        this.drainingBacklog = false;
        this.window = undefined;
        this.nextBacklogReleaseAtMs = undefined;
    }

    private isNamedOpening(batch: PendingSpawnBatch): boolean {
        return batch.groupKind === "opening-wave" && batch.scheduledAtMs > 500;
    }

    private isInquisitionOpening(batch: PendingSpawnBatch): boolean {
        return this.isNamedOpening(batch) && batch.phaseId === "inquisition";
    }
}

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
    public readonly maneuvers: DoctrineManeuvers;
    private readonly phases: readonly CrusadePhaseDefinition[];
    private readonly peakRandom: RandomSource;
    private nextRegularGroupAtMs: number | undefined;
    private nextOpeningPhaseIndex = 0;
    private nextPeakIndex = 0;
    private currentPhaseId: CrusadePhaseDefinition["id"] = "first-crusade";
    private lastActiveTimeMs = 0;
    private preparedOpeningPhaseIndex: number | undefined;

    public constructor(
        private readonly random: RandomSource,
        private readonly profileId: CrusadeProfileId = "desktop",
        public readonly doctrine: DoctrineConfig = baselineDoctrine,
        rootSeed = 1,
    ) {
        this.maneuvers = new DoctrineManeuvers(doctrine.id, rootSeed);
        this.phases = crusadeProfiles[profileId];
        this.peakRandom = new DeterministicRandom(Math.floor(random.next() * 0x1_0000_0000));
    }

    public advance(activeTimeMs: number): CrusadeDirectorUpdate {
        return this.advanceInternal(activeTimeMs, false);
    }

    public prepareAdvance(activeTimeMs: number): CrusadeDirectorUpdate {
        return this.advanceInternal(activeTimeMs, true);
    }

    public commitPreparedTransition(): CrusadeDirectorUpdate | undefined {
        const phaseIndex = this.preparedOpeningPhaseIndex;
        if (phaseIndex === undefined) {
            return undefined;
        }
        const phase = this.phases[phaseIndex]!;
        this.preparedOpeningPhaseIndex = undefined;
        this.currentPhaseId = phase.id;
        this.nextOpeningPhaseIndex = phaseIndex + 1;
        const spawns = phase.openingWaveSize > 0
            ? this.createOpeningWave(phase, phase.startTimeMs)
            : [];
        if (phase.openingWaveSize > 0) {
            this.nextRegularGroupAtMs = phase.startTimeMs
                + (phase.regularDelayAfterOpeningMs ?? this.selectInterval(phase));
        }
        return { spawns, phase, announcement: phase.announcement };
    }

    public cancelPreparedTransition(): void {
        this.preparedOpeningPhaseIndex = undefined;
    }

    private advanceInternal(activeTimeMs: number, prepareNamedTransition: boolean): CrusadeDirectorUpdate {
        const previousPhaseId = this.currentPhaseId;
        const safeActiveTimeMs = Number.isFinite(activeTimeMs)
            ? Math.max(this.lastActiveTimeMs, activeTimeMs)
            : this.lastActiveTimeMs;
        const scheduledPhase = getCrusadePhase(safeActiveTimeMs, this.profileId);
        const committedPhase = this.phases.find((phase) => phase.id === this.currentPhaseId) ?? this.phases[0]!;
        const phase = prepareNamedTransition && this.preparedOpeningPhaseIndex !== undefined
            ? committedPhase
            : scheduledPhase;
        const phaseChanged = phase.id !== this.currentPhaseId;
        if (this.preparedOpeningPhaseIndex === undefined) {
            this.currentPhaseId = phase.id;
        }
        this.lastActiveTimeMs = safeActiveTimeMs;
        const spawns: CrusadeSpawnRequest[] = [];
        const scheduleEndMs = this.phases[this.phases.length - 1]!.endTimeMs;

        while (true) {
            const openingPhase = this.phases[this.nextOpeningPhaseIndex];
            const openingAtMs = openingPhase === undefined
                ? Number.POSITIVE_INFINITY
                : openingPhase.startTimeMs === 0 ? 500 : openingPhase.startTimeMs;
            const regularAtMs = this.nextRegularGroupAtMs ?? Number.POSITIVE_INFINITY;
            const peak = lastCrusadePeakWaves[this.nextPeakIndex];
            const peakAtMs = peak?.scheduledAtMs ?? Number.POSITIVE_INFINITY;
            const nextEventAtMs = Math.min(openingAtMs, regularAtMs, peakAtMs);
            if (nextEventAtMs > safeActiveTimeMs || nextEventAtMs >= scheduleEndMs) {
                break;
            }

            const openingTransitionWindowMs = openingPhase?.regularDelayAfterOpeningMs ?? 0;
            if (regularAtMs < openingAtMs && regularAtMs > openingAtMs - openingTransitionWindowMs) {
                this.nextRegularGroupAtMs = openingAtMs;
                continue;
            }

            if (openingAtMs <= regularAtMs) {
                if (prepareNamedTransition && openingPhase!.startTimeMs > 0 && openingPhase!.openingWaveSize > 0) {
                    this.preparedOpeningPhaseIndex = this.nextOpeningPhaseIndex;
                    break;
                }
                if (openingPhase!.openingWaveSize > 0) {
                    spawns.push(...this.createOpeningWave(openingPhase!, openingAtMs));
                }
                this.nextOpeningPhaseIndex += 1;
                if (openingPhase!.openingWaveSize > 0) {
                    this.nextRegularGroupAtMs = openingAtMs
                        + (openingPhase!.regularDelayAfterOpeningMs ?? this.selectInterval(openingPhase!));
                }
            } else if (peakAtMs <= regularAtMs) {
                spawns.push(...this.createPeakWave(peak!));
                this.nextPeakIndex += 1;
            } else {
                const regularPhase = getCrusadePhase(regularAtMs, this.profileId);
                spawns.push(...this.createRegularGroup(regularPhase, regularAtMs));
                this.nextRegularGroupAtMs = regularAtMs + this.selectInterval(regularPhase);
            }
        }

        if (this.preparedOpeningPhaseIndex !== undefined) {
            this.currentPhaseId = previousPhaseId;
        }
        const visiblePhase = this.preparedOpeningPhaseIndex === undefined
            ? phase
            : this.phases.find((candidate) => candidate.id === previousPhaseId) ?? this.phases[0]!;
        return {
            spawns,
            phase: visiblePhase,
            ...(phaseChanged && this.preparedOpeningPhaseIndex === undefined ? { announcement: phase.announcement } : {}),
            ...(this.preparedOpeningPhaseIndex === undefined ? {} : {
                preparedTransition: {
                    phase: this.phases[this.preparedOpeningPhaseIndex]!,
                    startsAtMs: this.phases[this.preparedOpeningPhaseIndex]!.startTimeMs,
                },
            }),
        };
    }

    private createPeakWave(peak: (typeof lastCrusadePeakWaves)[number]): CrusadeSpawnRequest[] {
        const phase = this.phases[this.phases.length - 1]!;
        const size = this.profileId === "desktop" ? peak.desktopSize : peak.mobileSize;
        const firstEdgeIndex = this.selectEdgeIndex(this.peakRandom);
        return Array.from({ length: Math.ceil(size * doctrinePressureMultiplier(this.doctrine.id, peak.scheduledAtMs)) }, (_, index) => ({
            scheduledAtMs: peak.scheduledAtMs,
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
        return Array.from({ length: Math.ceil(phase.openingWaveSize * doctrinePressureMultiplier(this.doctrine.id, phase.startTimeMs)) }, (_, index) => ({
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
        const baseSize = phase.regularGroupSize.minimum + Math.floor(this.random.next() * (groupRange + 1));
        const groupSize = doctrineGroupSize(this.doctrine.id, baseSize, phase.startTimeMs);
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
        const interval = phase.spawnIntervalMs.minimum + Math.floor(this.random.next() * (intervalRange + 1));
        return interval * doctrineIntervalScale(this.doctrine.id, phase.startTimeMs, phase.regularGroupSize.minimum, phase.regularGroupSize.maximum);
    }

    private selectRole(phase: CrusadePhaseDefinition, random: RandomSource = this.random): EnemyRole {
        const totalWeight = phase.spawns.reduce((total, spawn) => total + spawn.weight * doctrineRoleWeight(this.doctrine.id, spawn.role, phase.startTimeMs), 0);
        let selection = random.next() * totalWeight;
        for (const spawn of phase.spawns) {
            selection -= spawn.weight * doctrineRoleWeight(this.doctrine.id, spawn.role, phase.startTimeMs);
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
