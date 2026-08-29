import { describe, expect, it, vi } from "vitest";
import { BalanceTelemetryRecorder } from "./BalanceTelemetryRecorder";
import type { BalanceTelemetrySink } from "./BalanceTelemetrySink";
import type { BalanceEventBatchV1, BalanceRunFinalizationV1, BalanceRunMetadataV1 } from "./BalanceRunTrace";

function metadata(): BalanceRunMetadataV1 {
    return {
        schemaVersion: 1,
        runKey: "20260829010000000-test001",
        runId: 1,
        seed: 42,
        seedSource: "random",
        profile: "desktop",
        viewport: { width: 1280, height: 720 },
        deviceClass: "desktop",
        appVersion: "0.6.0",
        sourceRevision: "abc",
        sourceDirty: false,
        sourceFingerprint: "abc123",
        balanceRevision: "test",
        startedAt: "2026-08-29T01:00:00.000Z",
        status: "active",
        checkpointSequence: 0,
        checkpointActiveTimeMs: 0,
    };
}

class RecordingSink implements BalanceTelemetrySink {
    public starts: BalanceRunMetadataV1[] = [];
    public batches: BalanceEventBatchV1[] = [];
    public checkpoints: BalanceRunMetadataV1[] = [];
    public finishes: BalanceRunFinalizationV1[] = [];
    public async start(value: BalanceRunMetadataV1): Promise<void> { this.starts.push(value); }
    public async append(value: BalanceEventBatchV1): Promise<void> { this.batches.push(value); }
    public async checkpoint(value: BalanceRunMetadataV1): Promise<void> { this.checkpoints.push(value); }
    public async finish(value: BalanceRunFinalizationV1): Promise<void> { this.finishes.push(value); }
}

describe("BalanceTelemetryRecorder", () => {
    it("zachowuje monotoniczną sekwencję przez batching, checkpoint i finalizację", async () => {
        const sink = new RecordingSink();
        const recorder = new BalanceTelemetryRecorder(metadata(), sink, { batchSize: 2 });
        recorder.start();
        recorder.record("souls-changed", 250, { produced: 2 });
        recorder.checkpoint(500);
        recorder.finish("won", "gabriel-defeated", 750);
        await recorder.whenIdle();

        const events = sink.batches.flatMap(({ events }) => events);
        expect(events.map(({ sequence }) => sequence)).toEqual([1, 2, 3, 4]);
        expect(events.map(({ type }) => type)).toEqual([
            "run-started", "souls-changed", "run-checkpoint", "run-finished",
        ]);
        expect(sink.checkpoints[0]).toMatchObject({ checkpointSequence: 3, checkpointActiveTimeMs: 500 });
        expect(sink.finishes[0]).toMatchObject({ status: "won", checkpointSequence: 4 });
    });

    it("przechodzi w degraded po awarii sinka i ostrzega tylko raz", async () => {
        const warning = vi.fn();
        const sink = new RecordingSink();
        sink.start = async () => { throw new Error("offline"); };
        const recorder = new BalanceTelemetryRecorder(metadata(), sink, { warning });
        recorder.start();
        await recorder.whenIdle();
        recorder.record("souls-changed", 1, {});
        recorder.checkpoint(1);

        expect(recorder.isDegraded).toBe(true);
        expect(warning).toHaveBeenCalledTimes(1);
        expect(sink.batches).toEqual([]);
    });
});
