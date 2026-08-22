import type { WorldPoint } from "../combat/Combat";
import { SeededRandom } from "../progression/SeededRandom";
import type { CorruptionCell } from "./CorruptionGrid";
import { CorruptionGrid } from "./CorruptionGrid";
import {
    getGrowthProfile,
    isSecondaryCorruptionKill,
    type CorruptionKillProvenance,
} from "./CorruptionBalance";
import type { CorruptionStage } from "./CorruptionProgression";

export interface CorruptionSourceRequest {
    readonly origin: WorldPoint;
    readonly initialCells: readonly CorruptionCell[];
    readonly stage: CorruptionStage;
    readonly provenance: CorruptionKillProvenance;
}

interface ActiveCorruptionSource {
    remainingMs: number;
    remainingBudget: number;
    accumulatorMs: number;
    readonly intervalMs: number;
    readonly frontier: CorruptionCell[];
}

export interface CorruptionGrowthMetrics {
    readonly advanceCalls: number;
    readonly intervalSteps: number;
    readonly frontierCandidatesInspected: number;
    readonly cellsAdded: number;
}

export class CorruptionGrowth {
    private readonly sources: ActiveCorruptionSource[] = [];
    private advanceCalls = 0;
    private intervalSteps = 0;
    private frontierCandidatesInspected = 0;
    private cellsAdded = 0;

    public constructor(
        private readonly grid: CorruptionGrid,
        seed: number,
        private readonly random = new SeededRandom(seed),
    ) {}

    public get activeSourceCount(): number {
        return this.sources.length;
    }

    public getMetrics(): CorruptionGrowthMetrics {
        return {
            advanceCalls: this.advanceCalls,
            intervalSteps: this.intervalSteps,
            frontierCandidatesInspected: this.frontierCandidatesInspected,
            cellsAdded: this.cellsAdded,
        };
    }

    public enqueue(request: CorruptionSourceRequest): boolean {
        const profile = getGrowthProfile(request.stage);
        if (profile === undefined || isSecondaryCorruptionKill(request.provenance) || request.initialCells.length === 0) {
            return false;
        }
        this.sources.push({
            remainingMs: profile.lifetimeMs,
            remainingBudget: profile.cellBudget,
            accumulatorMs: 0,
            intervalMs: profile.intervalMs,
            frontier: [...request.initialCells],
        });
        return true;
    }

    public advance(deltaMs: number, isSuppressed: (point: WorldPoint) => boolean = () => false): CorruptionCell[] {
        if (!Number.isFinite(deltaMs) || deltaMs <= 0) {
            return [];
        }
        this.advanceCalls += 1;
        const added: CorruptionCell[] = [];
        for (const source of this.sources) {
            const activeDeltaMs = Math.min(deltaMs, Math.max(0, source.remainingMs));
            source.remainingMs -= deltaMs;
            source.accumulatorMs += activeDeltaMs;
            while (source.remainingBudget > 0
                && source.accumulatorMs >= source.intervalMs && source.frontier.length > 0) {
                source.accumulatorMs -= source.intervalMs;
                this.intervalSteps += 1;
                const frontierCandidates = uniqueCells(
                    source.frontier.flatMap((cell) => this.grid.getUncorruptedNeighbors(cell)),
                );
                this.frontierCandidatesInspected += frontierCandidates.length;
                if (frontierCandidates.length === 0) {
                    source.frontier.length = 0;
                    break;
                }
                const candidates = frontierCandidates.filter((cell) => !isSuppressed(cellCenter(cell)));
                if (candidates.length === 0) {
                    source.accumulatorMs = Math.min(source.accumulatorMs, source.intervalMs);
                    break;
                }
                const selected = candidates[Math.floor(this.random.next() * candidates.length)]!;
                const cell = this.grid.addCell(selected.column, selected.row);
                if (cell === undefined) {
                    continue;
                }
                source.frontier.push(cell);
                added.push(cell);
                this.cellsAdded += 1;
                source.remainingBudget -= 1;
            }
        }
        for (let index = this.sources.length - 1; index >= 0; index -= 1) {
            const source = this.sources[index]!;
            if (source.remainingMs <= 0 || source.remainingBudget <= 0 || source.frontier.length === 0) {
                this.sources.splice(index, 1);
            }
        }
        return added;
    }
}

function uniqueCells(cells: readonly CorruptionCell[]): CorruptionCell[] {
    return [...new Map(cells.map((cell) => [`${cell.column}:${cell.row}`, cell])).values()];
}

function cellCenter(cell: CorruptionCell): WorldPoint {
    return { x: cell.x + cell.width / 2, y: cell.y + cell.height / 2 };
}
