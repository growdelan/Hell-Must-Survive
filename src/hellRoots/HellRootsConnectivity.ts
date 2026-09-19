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
    private connections = new Map<string, HellRootsConnection>();
    private cells = new Map<string, CorruptionCell>();
    private topology = new Map<string, string | undefined>();
    private operational = new Map<string, string | undefined>();
    public computations = 0;

    public resolve(grid: CorruptionGrid, gate: GateBounds, organ: WorldPoint, suppressionRevision: number,
        suppressed: (point: WorldPoint) => boolean): HellRootsConnection {
        if (![gate.x, gate.y, gate.width, gate.height, organ.x, organ.y, suppressionRevision].every(Number.isFinite)
            || gate.width <= 0 || gate.height <= 0 || !Number.isSafeInteger(suppressionRevision) || suppressionRevision < 0) {
            throw new Error("Niepoprawna geometria lub rewizja sieci.");
        }
        const key = [grid.revision, suppressionRevision, gate.x, gate.y, gate.width, gate.height].join(":");
        if (this.grid !== grid || this.cacheKey !== key) {
            const sorted = grid.getCells().sort((a, b) => a.row - b.row || a.column - b.column);
            this.cells = new Map(sorted.map(cell => [`${cell.column}:${cell.row}`, cell]));
            const sources = sorted.filter(cell => cell.x <= gate.x + gate.width / 2 && cell.x + cell.width >= gate.x - gate.width / 2
                && cell.y <= gate.y + gate.height / 2 && cell.y + cell.height >= gate.y - gate.height / 2);
            const search = (operational: boolean): Map<string, string | undefined> => {
                const parents = new Map<string, string | undefined>();
                const queue: CorruptionCell[] = [];
                const allowed = (cell: CorruptionCell): boolean => !operational || !suppressed(center(cell));
                for (const cell of sources) {
                    if (!allowed(cell)) continue;
                    parents.set(`${cell.column}:${cell.row}`, undefined);
                    queue.push(cell);
                }
                for (let index = 0; index < queue.length; index += 1) {
                    const cell = queue[index]!;
                    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
                        const nextKey = `${cell.column + dx}:${cell.row + dy}`;
                        const next = this.cells.get(nextKey);
                        if (!next || parents.has(nextKey) || !allowed(next)) continue;
                        parents.set(nextKey, `${cell.column}:${cell.row}`);
                        queue.push(next);
                    }
                }
                return parents;
            };
            this.topology = search(false);
            this.operational = search(true);
            this.connections.clear();
            this.grid = grid;
            this.cacheKey = key;
            this.computations += 1;
        }
        const organKey = `${organ.x}:${organ.y}`;
        const cached = this.connections.get(organKey);
        if (cached) return cached;
        const pathTo = (parents: Map<string, string | undefined>): CorruptionCell[] => {
            for (const key of parents.keys()) {
                const cell = this.cells.get(key)!;
                const x = Math.max(cell.x, Math.min(organ.x, cell.x + cell.width));
                const y = Math.max(cell.y, Math.min(organ.y, cell.y + cell.height));
                if ((organ.x - x) ** 2 + (organ.y - y) ** 2 > hellRootsParameters.contactRadius ** 2) continue;
                const path: CorruptionCell[] = [];
                let cursor: string | undefined = key;
                while (cursor !== undefined) {
                    path.push(this.cells.get(cursor)!);
                    cursor = parents.get(cursor);
                }
                return path.reverse();
            }
            return [];
        };
        const topology = pathTo(this.topology);
        const organSuppressed = suppressed(organ);
        const operational = organSuppressed ? [] : pathTo(this.operational);
        const result = Object.freeze({ gridRevision: grid.revision, suppressionRevision,
            topologicalConnected: topology.length > 0, operationalConnected: operational.length > 0, organSuppressed,
            path: Object.freeze((operational.length > 0 ? operational : topology).map(cell => Object.freeze(cell))) });
        this.connections.set(organKey, result);
        return result;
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
