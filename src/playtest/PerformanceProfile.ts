export interface PerformanceProfile {
    readonly id: "desktop" | "mobile";
    readonly targetFps: 60 | 30;
    readonly enemyLimit: number;
    readonly soulLimit: number;
    readonly broodLimit: number;
    readonly enemyProjectileLimit: number;
    readonly activeZoneLimit: number;
    readonly corruptionImpLimit: number;
    readonly corruptionRiftLimit: number;
    readonly corruptionSpikesLimit: number;
}

export const performanceProfiles: Readonly<Record<PerformanceProfile["id"], PerformanceProfile>> = {
    desktop: {
        id: "desktop", targetFps: 60, enemyLimit: 96, soulLimit: 144, broodLimit: 24,
        enemyProjectileLimit: 96, activeZoneLimit: 24,
        corruptionImpLimit: 6, corruptionRiftLimit: 4, corruptionSpikesLimit: 6,
    },
    mobile: {
        id: "mobile", targetFps: 30, enemyLimit: 60, soulLimit: 96, broodLimit: 18,
        enemyProjectileLimit: 64, activeZoneLimit: 16,
        corruptionImpLimit: 4, corruptionRiftLimit: 2, corruptionSpikesLimit: 3,
    },
};

export function selectPerformanceProfile(maxTouchPoints: number, shortestViewportSide: number): PerformanceProfile {
    return maxTouchPoints > 0 || shortestViewportSide < 700 ? performanceProfiles.mobile : performanceProfiles.desktop;
}

export type PerformanceMeasurementMode = "standard" | "corruption" | "gate";

export interface PerformanceMeasurementContract {
    readonly mode: PerformanceMeasurementMode;
    readonly startAtMs: number;
    readonly reportTag: "M13_PERF" | "M29_PERF" | "M59_PERF";
    readonly requiresRepresentativeCorruption: boolean;
    readonly requiresRepresentativeGate: boolean;
    readonly completion: number | { readonly sampleCount: number };
}

export const performanceMeasurementContracts: Readonly<Record<
    PerformanceMeasurementMode,
    PerformanceMeasurementContract
>> = Object.freeze({
    standard: Object.freeze({
        mode: "standard", startAtMs: 720_000, reportTag: "M13_PERF",
        requiresRepresentativeCorruption: false, requiresRepresentativeGate: false,
        completion: Object.freeze({ sampleCount: 600 }),
    }),
    corruption: Object.freeze({
        mode: "corruption", startAtMs: 830_000, reportTag: "M29_PERF",
        requiresRepresentativeCorruption: true, requiresRepresentativeGate: false, completion: 30_000,
    }),
    gate: Object.freeze({
        mode: "gate", startAtMs: 830_000, reportTag: "M59_PERF",
        requiresRepresentativeCorruption: true, requiresRepresentativeGate: true, completion: 30_000,
    }),
});

export function resolvePerformanceMeasurementMode(
    isDevelopment: boolean,
    search: string,
): PerformanceMeasurementMode | undefined {
    if (!isDevelopment) {
        return undefined;
    }
    const params = new URLSearchParams(search);
    if (params.get("measureGatePerformance") === "1") {
        return "gate";
    }
    if (params.get("measureCorruptionPerformance") === "1") {
        return "corruption";
    }
    return params.get("measurePerformance") === "1" ? "standard" : undefined;
}

export interface FrameBudgetReport {
    readonly sampleCount: number;
    readonly elapsedMs: number;
    readonly averageFps: number;
    readonly percentile95FrameMs: number;
    readonly framesOverBudget: number;
}

export class FrameBudgetMonitor {
    private readonly samples: number[] = [];
    private elapsedMs = 0;

    public constructor(
        private readonly targetFps: number,
        private readonly completion: number | { readonly sampleCount: number } = 30_000,
    ) {}

    public sample(deltaMs: number): void {
        if (Number.isFinite(deltaMs) && deltaMs > 0 && !this.isComplete) {
            this.samples.push(deltaMs);
            this.elapsedMs += deltaMs;
        }
    }

    public get isComplete(): boolean {
        return typeof this.completion === "number"
            ? this.elapsedMs >= this.completion - 0.001
            : this.samples.length >= this.completion.sampleCount;
    }

    public get hasSamples(): boolean {
        return this.samples.length > 0;
    }

    public report(): FrameBudgetReport {
        if (this.samples.length === 0) {
            return { sampleCount: 0, elapsedMs: 0, averageFps: 0, percentile95FrameMs: 0, framesOverBudget: 0 };
        }
        const sorted = [...this.samples].sort((left, right) => left - right);
        const totalMs = this.samples.reduce((sum, sample) => sum + sample, 0);
        const budgetMs = 1000 / this.targetFps;
        return {
            sampleCount: this.samples.length,
            elapsedMs: Number(totalMs.toFixed(2)),
            averageFps: Number((1000 * this.samples.length / totalMs).toFixed(1)),
            percentile95FrameMs: Number(sorted[Math.ceil(sorted.length * 0.95) - 1]!.toFixed(2)),
            framesOverBudget: this.samples.filter((sample) => sample > budgetMs).length,
        };
    }
}

export function meetsPerformanceHypothesis(
    report: FrameBudgetReport,
    targetFps: number,
    representativeStateThroughout: boolean,
): boolean {
    return representativeStateThroughout && report.averageFps >= targetFps;
}

export function meetsPerformanceMeasurementHypothesis(
    mode: PerformanceMeasurementMode,
    report: FrameBudgetReport,
    targetFps: number,
    representativeStateThroughout: boolean,
): boolean {
    return report.averageFps >= targetFps
        && (mode === "standard" || representativeStateThroughout);
}
