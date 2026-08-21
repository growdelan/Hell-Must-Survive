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

export function resolveRunSeed(isDevelopment: boolean, search: string, fallbackSeed = 1): number {
    if (!isDevelopment) {
        return fallbackSeed;
    }
    const requestedSeed = Number(new URLSearchParams(search).get("seed") ?? fallbackSeed);
    return Number.isFinite(requestedSeed) ? requestedSeed : fallbackSeed;
}
