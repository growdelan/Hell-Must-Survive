import { mkdir, open, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import {
    isBalanceEventV1,
    isBalanceMetadataV1,
    isSafeBalanceRunKey,
    type BalanceEventBatchV1,
    type BalanceRunFinalizationV1,
    type BalanceRunMetadataV1,
} from "../../src/telemetry/BalanceRunTrace.ts";
import { analyzeBalanceRun } from "../../src/telemetry/BalanceRunAnalyzer.ts";

const endpoint = "/__balance-telemetry";
const maximumBodyBytes = 512 * 1024;
const maximumBatchEvents = 256;

export function balanceCollectorPlugin(rootDirectory = process.cwd()): Plugin {
    const artifactsRoot = resolve(rootDirectory, ".playtest/balance-runs");
    return {
        name: "balance-collector",
        apply: "serve",
        configureServer(server) {
            server.middlewares.use(endpoint, async (request, response) => {
                if (request.method !== "POST" || !isSameOrigin(request)) {
                    respond(response, 403, "forbidden");
                    return;
                }
                try {
                    const body = await readJsonBody(request);
                    await handleCollectorOperation(artifactsRoot, body);
                    respond(response, 204, "");
                } catch (error) {
                    respond(response, 400, error instanceof Error ? error.message : "invalid request");
                }
            });
        },
    };
}

export async function handleCollectorOperation(artifactsRoot: string, body: unknown): Promise<void> {
    if (!isRecord(body) || typeof body.operation !== "string") {
        throw new Error("Niepoprawna operacja collectora.");
    }
    if (body.operation === "start") {
        if (!isBalanceMetadataV1(body.payload) || body.payload.status !== "active") {
            throw new Error("Niepoprawne metadane runu.");
        }
        const directory = getRunDirectory(artifactsRoot, body.payload.runKey);
        await mkdir(artifactsRoot, { recursive: true });
        await mkdir(directory);
        await atomicWrite(join(directory, "metadata.json"), JSON.stringify(body.payload, null, 2));
        await writeFile(join(directory, "events.jsonl"), "", { flag: "wx" });
        return;
    }
    if (body.operation === "append") {
        const batch = parseBatch(body.payload);
        const directory = getRunDirectory(artifactsRoot, batch.runKey);
        const handle = await open(join(directory, "events.jsonl"), "a");
        try {
            await handle.writeFile(`${batch.events.map((event) => JSON.stringify(event)).join("\n")}\n`);
            await handle.sync();
        } finally {
            await handle.close();
        }
        return;
    }
    if (body.operation === "checkpoint") {
        if (!isBalanceMetadataV1(body.payload)) {
            throw new Error("Niepoprawny checkpoint.");
        }
        const path = join(getRunDirectory(artifactsRoot, body.payload.runKey), "metadata.json");
        const current = await readMetadata(path);
        ensureMetadataIdentity(current, body.payload);
        await atomicWrite(path, JSON.stringify(body.payload, null, 2));
        return;
    }
    if (body.operation === "finish") {
        const finalization = parseFinalization(body.payload);
        const directory = getRunDirectory(artifactsRoot, finalization.runKey);
        const path = join(directory, "metadata.json");
        const current = await readMetadata(path);
        const finalizedMetadata: BalanceRunMetadataV1 = {
            ...current,
            status: finalization.status,
            outcome: finalization.outcome,
            endReason: finalization.endReason,
            checkpointSequence: finalization.checkpointSequence,
            checkpointActiveTimeMs: finalization.checkpointActiveTimeMs,
        };
        await atomicWrite(path, JSON.stringify(finalizedMetadata, null, 2));
        const summary = analyzeBalanceRun({
            metadata: finalizedMetadata,
            eventsJsonl: await readFile(join(directory, "events.jsonl"), "utf8"),
        });
        await atomicWrite(join(directory, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
        return;
    }
    throw new Error("Nieznana operacja collectora.");
}

function getRunDirectory(artifactsRoot: string, runKey: unknown): string {
    if (!isSafeBalanceRunKey(runKey)) {
        throw new Error("Niebezpieczny runKey.");
    }
    const root = resolve(artifactsRoot);
    const directory = resolve(root, runKey);
    if (dirname(directory) !== root) {
        throw new Error("runKey wychodzi poza katalog artefaktów.");
    }
    return directory;
}

function parseBatch(value: unknown): BalanceEventBatchV1 {
    if (!isRecord(value) || value.schemaVersion !== 1 || !isSafeBalanceRunKey(value.runKey)
        || !Array.isArray(value.events) || value.events.length === 0 || value.events.length > maximumBatchEvents
        || !value.events.every(isBalanceEventV1)) {
        throw new Error("Niepoprawna lub zbyt duża partia zdarzeń.");
    }
    return value as unknown as BalanceEventBatchV1;
}

function parseFinalization(value: unknown): BalanceRunFinalizationV1 {
    if (!isRecord(value) || value.schemaVersion !== 1 || !isSafeBalanceRunKey(value.runKey)
        || (value.status !== "won" && value.status !== "lost") || value.outcome !== value.status
        || typeof value.endReason !== "string" || !Number.isInteger(value.checkpointSequence)
        || typeof value.checkpointActiveTimeMs !== "number" || !Number.isFinite(value.checkpointActiveTimeMs)) {
        throw new Error("Niepoprawna finalizacja runu.");
    }
    return value as unknown as BalanceRunFinalizationV1;
}

async function readMetadata(path: string): Promise<BalanceRunMetadataV1> {
    const value: unknown = JSON.parse(await readFile(path, "utf8"));
    if (!isBalanceMetadataV1(value)) {
        throw new Error("Uszkodzone metadane runu.");
    }
    return value;
}

function ensureMetadataIdentity(current: BalanceRunMetadataV1, next: BalanceRunMetadataV1): void {
    if (current.runKey !== next.runKey || current.runId !== next.runId || current.seed !== next.seed) {
        throw new Error("Checkpoint nie pasuje do rozpoczętego runu.");
    }
}

async function atomicWrite(path: string, contents: string): Promise<void> {
    const temporaryPath = `${path}.tmp`;
    await writeFile(temporaryPath, contents);
    await rename(temporaryPath, path);
}

async function readJsonBody(request: IncomingMessage): Promise<unknown> {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of request) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += buffer.length;
        if (size > maximumBodyBytes) {
            throw new Error("Przekroczono limit żądania.");
        }
        chunks.push(buffer);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function isSameOrigin(request: IncomingMessage): boolean {
    const origin = request.headers.origin;
    const host = request.headers.host;
    return origin === undefined || host !== undefined && new URL(origin).host === host;
}

function respond(response: ServerResponse, status: number, message: string): void {
    response.statusCode = status;
    response.setHeader("content-type", "text/plain; charset=utf-8");
    response.end(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
