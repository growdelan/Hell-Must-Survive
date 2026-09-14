import type { WorldPoint } from "../combat/Combat";
import type { GateBounds } from "../combat/LateEnemyBehaviors";
import { CorruptionGrid, type CorruptionCell } from "../corruption/CorruptionGrid";

export interface HellRootsConnection {
    readonly gridRevision: number;
    readonly suppressionRevision: number;
    readonly topologicalConnected: boolean;
    readonly operationalConnected: boolean;
    readonly organSuppressed: boolean;
    readonly path: readonly CorruptionCell[];
}

export const hellRootsParameters = Object.freeze({
    balanceRevision: "hell-roots-1",
    contactRadius: 32,
    enterRadius: 72,
    exitRadius: 96,
    dwellMs: 150,
    refreshMs: 100,
});

const center = (cell: CorruptionCell): WorldPoint => ({ x: cell.x + cell.width / 2, y: cell.y + cell.height / 2 });

export class HellRootsConnectivity {
    private grid?: CorruptionGrid;
    private cacheKey = "";
    private cached?: HellRootsConnection;
    public computations = 0;
    private geometryKey = "";
    private geometryGrid?: CorruptionGrid;
    private cells: CorruptionCell[] = [];
    private all = new Map<number, CorruptionCell>();
    private stride = 1;
    private sources: CorruptionCell[] = [];
    private topology: CorruptionCell[] = [];

    public resolve(grid: CorruptionGrid, gate: GateBounds, organ: WorldPoint, suppressionRevision: number,
        suppressed: (point: WorldPoint) => boolean): HellRootsConnection {
        if (![gate.x, gate.y, gate.width, gate.height, organ.x, organ.y, suppressionRevision].every(Number.isFinite)
            || gate.width <= 0 || gate.height <= 0 || !Number.isSafeInteger(suppressionRevision) || suppressionRevision < 0) {
            throw new Error("Niepoprawna geometria lub rewizja sieci.");
        }
        const cacheKey = [grid.revision, suppressionRevision, gate.x, gate.y, gate.width, gate.height, organ.x, organ.y].join(":");
        if (this.grid === grid && this.cacheKey === cacheKey && this.cached !== undefined) return this.cached;
        const geometryKey = [grid.revision, gate.x, gate.y, gate.width, gate.height, organ.x, organ.y].join(":");
        const geometryChanged = this.geometryGrid !== grid || this.geometryKey !== geometryKey;
        if (geometryChanged) {
            this.cells = grid.getCells().sort((a, b) => a.row - b.row || a.column - b.column);
            this.stride = this.cells.reduce((maximum, cell) => Math.max(maximum, cell.column + 1), 1);
            this.all = new Map(this.cells.map(cell => [cell.row * this.stride + cell.column, cell]));
            this.sources = this.cells.filter(cell => cell.x <= gate.x + gate.width / 2 && cell.x + cell.width >= gate.x - gate.width / 2
                && cell.y <= gate.y + gate.height / 2 && cell.y + cell.height >= gate.y - gate.height / 2);
            this.geometryKey = geometryKey; this.geometryGrid = grid;
        }
        const all = this.all; const sources = this.sources;
        const key = (column: number, row: number): number => row * this.stride + column;
        const receives = (cell: CorruptionCell): boolean => {
            const x = Math.max(cell.x, Math.min(organ.x, cell.x + cell.width));
            const y = Math.max(cell.y, Math.min(organ.y, cell.y + cell.height));
            return (organ.x - x) ** 2 + (organ.y - y) ** 2 <= hellRootsParameters.contactRadius ** 2;
        };
        const search = (operational: boolean): CorruptionCell[] => {
            const parents = new Map<number, number | undefined>();
            const queue: CorruptionCell[] = [];
            const allowed = (cell: CorruptionCell): boolean => !operational || !suppressed(center(cell));
            for (const cell of sources) {
                if (!allowed(cell)) continue;
                parents.set(key(cell.column, cell.row), undefined);
                queue.push(cell);
            }
            for (let index = 0; index < queue.length; index += 1) {
                const cell = queue[index]!;
                if (receives(cell)) {
                    const path: CorruptionCell[] = [];
                    let current: number | undefined = key(cell.column, cell.row);
                    while (current !== undefined) {
                        path.push(all.get(current)!);
                        current = parents.get(current);
                    }
                    return path.reverse();
                }
                for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
                    const column = cell.column + dx; const row = cell.row + dy;
                    if (column < 0 || column >= this.stride || row < 0) continue;
                    const nextKey = key(column, row);
                    const next = all.get(nextKey);
                    if (next === undefined || parents.has(nextKey) || !allowed(next)) continue;
                    parents.set(nextKey, key(cell.column, cell.row));
                    queue.push(next);
                }
            }
            return [];
        };
        if (geometryChanged) this.topology = search(false);
        const topology = this.topology;
        const organSuppressed = suppressed(organ);
        const operational = organSuppressed || topology.length === 0 ? [] : search(true);
        this.computations += 1;
        this.grid = grid;
        this.cacheKey = cacheKey;
        this.cached = Object.freeze({ gridRevision: grid.revision, suppressionRevision,
            topologicalConnected: topology.length > 0, operationalConnected: operational.length > 0, organSuppressed,
            path: Object.freeze((operational.length > 0 ? operational : topology).map(cell => Object.freeze(cell))),
        });
        return this.cached;
    }
}

export interface SuppressionCircle extends WorldPoint { readonly radius: number; readonly id?: string | number }
export class HellRootsSuppression {
    private fingerprint = "";
    private currentRevision = 0;
    public get revision(): number { return this.currentRevision; }

    public synchronize(circles: readonly SuppressionCircle[]): number {
        const fingerprint = circles.map(circle => {
            if (![circle.x, circle.y, circle.radius].every(Number.isFinite) || circle.radius < 0) {
                throw new Error("Niepoprawna strefa tłumienia.");
            }
            return `${circle.id ?? ""}:${circle.x}:${circle.y}:${circle.radius}`;
        }).sort().join("|");
        if (fingerprint !== this.fingerprint) {
            this.fingerprint = fingerprint;
            this.currentRevision += 1;
        }
        return this.currentRevision;
    }
}
