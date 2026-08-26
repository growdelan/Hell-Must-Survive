export class SeededRandom {
    private state: number;

    public constructor(seed: number) {
        this.state = (Number.isFinite(seed) ? seed : 1) >>> 0;
        if (this.state === 0) {
            this.state = 0x6d2b79f5;
        }
    }

    public next(): number {
        let value = this.state;
        value ^= value << 13;
        value ^= value >>> 17;
        value ^= value << 5;
        this.state = value >>> 0;
        return this.state / 0x100000000;
    }

    public shuffle<T>(values: readonly T[]): T[] {
        const result = [...values];
        for (let index = result.length - 1; index > 0; index -= 1) {
            const swapIndex = Math.floor(this.next() * (index + 1));
            [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
        }
        return result;
    }
}

export const runSeedDomains = ["offers", "crusade", "abilities", "corruption", "spawn", "gate"] as const;

export type RunSeedDomain = typeof runSeedDomains[number];
export type RunSeedSource = "crypto" | "fallback" | "development" | "replay";

export interface RunSeed {
    readonly root: number;
    readonly source: RunSeedSource;
    readonly streams: Readonly<Record<RunSeedDomain, number>>;
}

interface RandomValuesSource {
    getRandomValues(values: Uint32Array): Uint32Array;
}

export interface RunSeedEntropy {
    readonly crypto?: RandomValuesSource | null;
    readonly now?: () => number;
    readonly highResolutionNow?: () => number;
}

let fallbackRunCounter = 0;

export function deriveSeed(rootSeed: number, domain: string): number {
    let hash = normalizeSeed(rootSeed) ?? 1;
    for (let index = 0; index < domain.length; index += 1) {
        hash ^= domain.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x7feb352d) >>> 0;
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x846ca68b) >>> 0;
    hash ^= hash >>> 16;
    return hash === 0 ? 0x6d2b79f5 : hash;
}

export function createRunSeed(rootSeed: number, source: RunSeedSource): RunSeed {
    const root = normalizeSeed(rootSeed) ?? 1;
    return Object.freeze({
        root,
        source,
        streams: Object.freeze(Object.fromEntries(
            runSeedDomains.map((domain) => [domain, deriveSeed(root, domain)]),
        ) as Record<RunSeedDomain, number>),
    });
}

export function resolveRunSeed(
    isDevelopment: boolean,
    search: string,
    replaySeed?: number,
    entropy: RunSeedEntropy = {},
): RunSeed {
    const replay = normalizeSeed(replaySeed);
    if (replay !== undefined) {
        return createRunSeed(replay, "replay");
    }
    if (isDevelopment) {
        const requested = normalizeSeed(Number(new URLSearchParams(search).get("seed")));
        if (requested !== undefined) {
            return createRunSeed(requested, "development");
        }
    }

    const cryptoSource = entropy.crypto === undefined ? globalThis.crypto : entropy.crypto;
    if (cryptoSource != null) {
        const values = new Uint32Array(1);
        for (let attempt = 0; attempt < 4; attempt += 1) {
            cryptoSource.getRandomValues(values);
            if (values[0] !== 0) {
                return createRunSeed(values[0]!, "crypto");
            }
        }
    }

    fallbackRunCounter += 1;
    const now = entropy.now?.() ?? Date.now();
    const highResolutionNow = entropy.highResolutionNow?.() ?? globalThis.performance?.now() ?? 0;
    return createRunSeed(
        deriveSeed((Math.floor(now) ^ Math.floor(highResolutionNow * 1_000)) >>> 0, `fallback-${fallbackRunCounter}`),
        "fallback",
    );
}

function normalizeSeed(seed: number | undefined): number | undefined {
    if (seed === undefined || !Number.isFinite(seed)) {
        return undefined;
    }
    const normalized = Math.trunc(seed) >>> 0;
    return normalized === 0 ? undefined : normalized;
}
