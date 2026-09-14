import type { EnemyRole, WorldPoint } from "../combat/Combat";

export const corruptionAttackSpeedMultiplier = 1.2;

export interface CorruptionCell {
    readonly column: number;
    readonly row: number;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

export interface CorruptionGridConfig {
    readonly worldWidth: number;
    readonly worldHeight: number;
    readonly cellSize: number;
}

export class CorruptionGrid {
    private mutationRevision = 0;

    public get revision(): number { return this.mutationRevision; }

    private readonly corruptedCells = new Set<number>();
    private readonly columnCount: number;
    private readonly rowCount: number;

    public constructor(private readonly config: CorruptionGridConfig) {
        if (
            !Number.isFinite(config.worldWidth) || config.worldWidth <= 0 ||
            !Number.isFinite(config.worldHeight) || config.worldHeight <= 0 ||
            !Number.isFinite(config.cellSize) || config.cellSize <= 0
        ) {
            throw new Error("CorruptionGrid wymaga dodatnich, skończonych wymiarów.");
        }
        this.columnCount = Math.ceil(config.worldWidth / config.cellSize);
        this.rowCount = Math.ceil(config.worldHeight / config.cellSize);
    }

    public get size(): number {
        return this.corruptedCells.size;
    }

    public get capacity(): number {
        return this.columnCount * this.rowCount;
    }

    public get coverage(): number {
        return this.capacity === 0 ? 0 : this.size / this.capacity;
    }

    public addCircle(origin: WorldPoint, radius: number): CorruptionCell[] {
        if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y) || !Number.isFinite(radius) || radius <= 0) {
            return [];
        }

        const minimumColumn = this.clampColumn(Math.floor((origin.x - radius) / this.config.cellSize));
        const maximumColumn = this.clampColumn(Math.floor((origin.x + radius) / this.config.cellSize));
        const minimumRow = this.clampRow(Math.floor((origin.y - radius) / this.config.cellSize));
        const maximumRow = this.clampRow(Math.floor((origin.y + radius) / this.config.cellSize));
        const added: CorruptionCell[] = [];

        for (let row = minimumRow; row <= maximumRow; row += 1) {
            for (let column = minimumColumn; column <= maximumColumn; column += 1) {
                if (!this.circleIntersectsCell(origin, radius, column, row)) {
                    continue;
                }
                const key = this.getKey(column, row);
                if (this.corruptedCells.has(key)) {
                    continue;
                }
                this.corruptedCells.add(key);
                added.push(this.createCell(column, row));
            }
        }

        if (added.length > 0) this.mutationRevision += 1;
        return added;
    }

    public addCell(column: number, row: number): CorruptionCell | undefined {
        if (!Number.isInteger(column) || !Number.isInteger(row)
            || column < 0 || column >= this.columnCount || row < 0 || row >= this.rowCount) {
            return undefined;
        }
        const key = this.getKey(column, row);
        if (this.corruptedCells.has(key)) {
            return undefined;
        }
        this.corruptedCells.add(key);
        this.mutationRevision += 1;
        return this.createCell(column, row);
    }

    public getUncorruptedNeighbors(cell: Pick<CorruptionCell, "column" | "row">): CorruptionCell[] {
        return [
            { column: cell.column - 1, row: cell.row },
            { column: cell.column + 1, row: cell.row },
            { column: cell.column, row: cell.row - 1 },
            { column: cell.column, row: cell.row + 1 },
        ].flatMap(({ column, row }) => {
            if (column < 0 || column >= this.columnCount || row < 0 || row >= this.rowCount
                || this.corruptedCells.has(this.getKey(column, row))) {
                return [];
            }
            return [this.createCell(column, row)];
        });
    }

    public isCorrupted(point: WorldPoint): boolean {
        if (
            !Number.isFinite(point.x) || !Number.isFinite(point.y) ||
            point.x < 0 || point.y < 0 ||
            point.x >= this.config.worldWidth || point.y >= this.config.worldHeight
        ) {
            return false;
        }

        const column = Math.floor(point.x / this.config.cellSize);
        const row = Math.floor(point.y / this.config.cellSize);
        return this.corruptedCells.has(this.getKey(column, row));
    }

    public removeCircle(origin: WorldPoint, radius: number): CorruptionCell[] {
        if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y) || !Number.isFinite(radius) || radius <= 0) {
            return [];
        }
        const removed: CorruptionCell[] = [];
        for (const key of [...this.corruptedCells]) {
            const column = key % this.columnCount;
            const row = Math.floor(key / this.columnCount);
            if (this.circleIntersectsCell(origin, radius, column, row)) {
                this.corruptedCells.delete(key);
                removed.push(this.createCell(column, row));
            }
        }
        if (removed.length > 0) this.mutationRevision += 1;
        return removed;
    }

    public getCells(): CorruptionCell[] {
        return [...this.corruptedCells].map((key) => {
            return this.createCell(key % this.columnCount, Math.floor(key / this.columnCount));
        });
    }

    public findNearestCorruptedPoint(point: WorldPoint, maxDistance: number): WorldPoint | undefined {
        if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || !Number.isFinite(maxDistance) || maxDistance < 0) {
            return undefined;
        }
        const minimumColumn = this.clampColumn(Math.floor((point.x - maxDistance) / this.config.cellSize));
        const maximumColumn = this.clampColumn(Math.floor((point.x + maxDistance) / this.config.cellSize));
        const minimumRow = this.clampRow(Math.floor((point.y - maxDistance) / this.config.cellSize));
        const maximumRow = this.clampRow(Math.floor((point.y + maxDistance) / this.config.cellSize));
        let nearest: WorldPoint | undefined;
        let nearestDistanceSquared = maxDistance ** 2;

        for (let row = minimumRow; row <= maximumRow; row += 1) {
            for (let column = minimumColumn; column <= maximumColumn; column += 1) {
                if (!this.corruptedCells.has(this.getKey(column, row))) {
                    continue;
                }
                const cell = this.createCell(column, row);
                const candidate = { x: cell.x + cell.width / 2, y: cell.y + cell.height / 2 };
                const candidateDistanceSquared = (candidate.x - point.x) ** 2 + (candidate.y - point.y) ** 2;
                if (candidateDistanceSquared <= nearestDistanceSquared) {
                    nearest = candidate;
                    nearestDistanceSquared = candidateDistanceSquared;
                }
            }
        }
        return nearest;
    }

    private circleIntersectsCell(origin: WorldPoint, radius: number, column: number, row: number): boolean {
        const left = column * this.config.cellSize;
        const top = row * this.config.cellSize;
        const right = Math.min(left + this.config.cellSize, this.config.worldWidth);
        const bottom = Math.min(top + this.config.cellSize, this.config.worldHeight);
        const closestX = Math.max(left, Math.min(origin.x, right));
        const closestY = Math.max(top, Math.min(origin.y, bottom));
        return (origin.x - closestX) ** 2 + (origin.y - closestY) ** 2 <= radius ** 2;
    }

    private createCell(column: number, row: number): CorruptionCell {
        const x = column * this.config.cellSize;
        const y = row * this.config.cellSize;
        return {
            column,
            row,
            x,
            y,
            width: Math.min(this.config.cellSize, this.config.worldWidth - x),
            height: Math.min(this.config.cellSize, this.config.worldHeight - y),
        };
    }

    private clampColumn(column: number): number {
        return Math.max(0, Math.min(this.columnCount - 1, column));
    }

    private clampRow(row: number): number {
        return Math.max(0, Math.min(this.rowCount - 1, row));
    }

    private getKey(column: number, row: number): number {
        return row * this.columnCount + column;
    }
}

export function getEnemyCorruptionRadius(role: EnemyRole): number {
    return role === "penitent" ? 58 : role === "siege-engine" ? 105 : 82;
}
