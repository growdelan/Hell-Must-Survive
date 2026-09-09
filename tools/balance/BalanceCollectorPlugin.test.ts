import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { handleCollectorOperation } from "./BalanceCollectorPlugin";
import { recoverJsonLines, type BalanceRunMetadataV1 } from "../../src/telemetry/BalanceRunTrace";

const runKey = "20260829010000000-test001";
const metadata: BalanceRunMetadataV1 = {
    schemaVersion: 1,
    runKey,
    runId: 1,
    seed: 7,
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

describe("BalanceCollectorPlugin", () => {
    it("zapisuje lifecycle artefaktu i finalizuje metadane atomowo", async () => {
        const root = await mkdtemp(join(tmpdir(), "balance-collector-"));
        await handleCollectorOperation(root, { operation: "start", payload: metadata });
        await handleCollectorOperation(root, { operation: "append", payload: {
            schemaVersion: 1,
            runKey,
            events: [
                { schemaVersion: 1, sequence: 1, activeTimeMs: 0, type: "run-started", payload: {} },
                { schemaVersion: 1, sequence: 2, activeTimeMs: 6, type: "doctrine-maneuvers", payload: {
                    doctrine: { id: "iron-siege", revision: "doctrines-v3" },
                    summaries: [{ status: "released", releasedCount: 6 }],
                } },
            ],
        } });
        await handleCollectorOperation(root, { operation: "finish", payload: {
            schemaVersion: 1,
            runKey,
            status: "won",
            outcome: "won",
            endReason: "gabriel-defeated",
            checkpointSequence: 2,
            checkpointActiveTimeMs: 10,
        } });

        expect(JSON.parse(await readFile(join(root, runKey, "metadata.json"), "utf8"))).toMatchObject({
            status: "won",
            outcome: "won",
        });
        const recovered = recoverJsonLines(await readFile(join(root, runKey, "events.jsonl"), "utf8"));
        expect(recovered.truncated).toBe(false);
        expect(recovered.events).toHaveLength(2);
        expect(recovered.events[1]).toMatchObject({ type: "doctrine-maneuvers", payload: {
            doctrine: { id: "iron-siege", revision: "doctrines-v3" }, summaries: [{ status: "released", releasedCount: 6 }],
        } });
        expect(JSON.parse(await readFile(join(root, runKey, "summary.json"), "utf8"))).toMatchObject({
            runKey,
            status: "won",
        });
        await expect(handleCollectorOperation(root, { operation: "start", payload: metadata }))
            .rejects.toMatchObject({ code: "EEXIST" });
    });

    it("odrzuca traversal oraz zbyt dużą partię", async () => {
        const root = await mkdtemp(join(tmpdir(), "balance-collector-"));
        await expect(handleCollectorOperation(root, {
            operation: "start",
            payload: { ...metadata, runKey: "../../escape" },
        })).rejects.toThrow("Niepoprawne metadane");
        await expect(handleCollectorOperation(root, {
            operation: "append",
            payload: { schemaVersion: 1, runKey, events: Array.from({ length: 257 }, () => ({})) },
        })).rejects.toThrow("zbyt duża partia");
    });
});
