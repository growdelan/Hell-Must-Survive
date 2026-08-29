import {
    balanceRunSchemaVersion,
    type BalanceEventTypeV1,
    type BalanceEventV1,
    type BalanceRunMetadataV1,
    type BalanceSnapshotV1,
} from "./BalanceRunTrace";
import type { BalanceTelemetrySink } from "./BalanceTelemetrySink";

export interface BalanceTelemetryRecorderOptions {
    readonly batchSize?: number;
    readonly checkpointIntervalMs?: number;
    readonly warning?: (message: string) => void;
}

export class BalanceTelemetryRecorder {
    private sequence = 0;
    private buffer: BalanceEventV1[] = [];
    private writeQueue = Promise.resolve();
    private degraded = false;
    private warned = false;
    private finished = false;
    private nextSnapshotAtMs = 1_000;
    private nextCheckpointAtMs: number;
    private latestActiveTimeMs = 0;
    private readonly batchSize: number;
    private readonly checkpointIntervalMs: number;
    private readonly warning: (message: string) => void;

    public constructor(
        private metadata: BalanceRunMetadataV1,
        private readonly sink: BalanceTelemetrySink,
        options: BalanceTelemetryRecorderOptions = {},
    ) {
        this.batchSize = options.batchSize ?? 64;
        this.checkpointIntervalMs = options.checkpointIntervalMs ?? 5_000;
        this.nextCheckpointAtMs = this.checkpointIntervalMs;
        this.warning = options.warning ?? ((message) => console.warn(message));
    }

    public get isDegraded(): boolean {
        return this.degraded;
    }

    public start(): void {
        this.enqueue(() => this.sink.start(this.metadata));
        this.record("run-started", 0, { runId: this.metadata.runId, seed: this.metadata.seed });
    }

    public record<T>(type: BalanceEventTypeV1, activeTimeMs: number, payload: T): void {
        if (this.finished || this.degraded) {
            return;
        }
        this.latestActiveTimeMs = Math.max(this.latestActiveTimeMs, activeTimeMs);
        this.buffer.push({
            schemaVersion: balanceRunSchemaVersion,
            sequence: ++this.sequence,
            activeTimeMs,
            type,
            payload,
        });
        if (this.buffer.length >= this.batchSize) {
            this.flush();
        }
    }

    public capture(activeTimeMs: number, createSnapshot: () => BalanceSnapshotV1): void {
        if (this.finished || this.degraded) {
            return;
        }
        while (activeTimeMs >= this.nextSnapshotAtMs) {
            this.record("snapshot", this.nextSnapshotAtMs, createSnapshot());
            this.nextSnapshotAtMs += 1_000;
        }
        if (activeTimeMs >= this.nextCheckpointAtMs) {
            this.checkpoint(activeTimeMs);
            this.nextCheckpointAtMs = activeTimeMs + this.checkpointIntervalMs;
        }
    }

    public checkpoint(activeTimeMs = this.latestActiveTimeMs): void {
        if (this.finished || this.degraded) {
            return;
        }
        this.record("run-checkpoint", activeTimeMs, { sequence: this.sequence + 1 });
        this.flush();
        this.metadata = { ...this.metadata, checkpointSequence: this.sequence, checkpointActiveTimeMs: activeTimeMs };
        this.enqueue(() => this.sink.checkpoint(this.metadata));
    }

    public finish(status: "won" | "lost", endReason: string, activeTimeMs: number, result?: unknown): void {
        if (this.finished || this.degraded) {
            return;
        }
        this.record("run-finished", activeTimeMs, {
            outcome: status,
            reason: endReason,
            ...(result === undefined ? {} : { result }),
        });
        this.flush();
        this.finished = true;
        this.enqueue(() => this.sink.finish({
            schemaVersion: balanceRunSchemaVersion,
            runKey: this.metadata.runKey,
            status,
            outcome: status,
            endReason,
            checkpointSequence: this.sequence,
            checkpointActiveTimeMs: activeTimeMs,
        }));
    }

    public flush(): void {
        if (this.buffer.length === 0 || this.degraded) {
            return;
        }
        const events = this.buffer;
        this.buffer = [];
        this.enqueue(() => this.sink.append({
            schemaVersion: balanceRunSchemaVersion,
            runKey: this.metadata.runKey,
            events,
        }));
    }

    public whenIdle(): Promise<void> {
        return this.writeQueue;
    }

    private enqueue(operation: () => Promise<void>): void {
        this.writeQueue = this.writeQueue.then(operation).catch(() => {
            this.degraded = true;
            this.buffer = [];
            if (!this.warned) {
                this.warned = true;
                this.warning("[BALANCE_TELEMETRY] Zapis lokalnego runu jest niedostępny; gra działa dalej.");
            }
        });
    }
}
