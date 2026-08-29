import type { BalanceEventBatchV1, BalanceRunFinalizationV1, BalanceRunMetadataV1 } from "./BalanceRunTrace";

export interface BalanceTelemetrySink {
    start(metadata: BalanceRunMetadataV1): Promise<void>;
    append(batch: BalanceEventBatchV1): Promise<void>;
    checkpoint(metadata: BalanceRunMetadataV1): Promise<void>;
    finish(finalization: BalanceRunFinalizationV1): Promise<void>;
}

export class NoopBalanceTelemetrySink implements BalanceTelemetrySink {
    public async start(_metadata: BalanceRunMetadataV1): Promise<void> {}
    public async append(_batch: BalanceEventBatchV1): Promise<void> {}
    public async checkpoint(_metadata: BalanceRunMetadataV1): Promise<void> {}
    public async finish(_finalization: BalanceRunFinalizationV1): Promise<void> {}
}

export class LocalBalanceTelemetrySink implements BalanceTelemetrySink {
    public constructor(private readonly endpoint = "/__balance-telemetry") {}

    public start(metadata: BalanceRunMetadataV1): Promise<void> {
        return this.send("start", metadata);
    }

    public append(batch: BalanceEventBatchV1): Promise<void> {
        return this.send("append", batch);
    }

    public checkpoint(metadata: BalanceRunMetadataV1): Promise<void> {
        return this.send("checkpoint", metadata);
    }

    public finish(finalization: BalanceRunFinalizationV1): Promise<void> {
        return this.send("finish", finalization);
    }

    private async send(operation: string, payload: unknown): Promise<void> {
        const response = await fetch(this.endpoint, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ operation, payload }),
            credentials: "same-origin",
            keepalive: operation === "checkpoint" || operation === "finish",
        });
        if (!response.ok) {
            throw new Error(`Collector odrzucił operację ${operation}: ${response.status}.`);
        }
    }
}
