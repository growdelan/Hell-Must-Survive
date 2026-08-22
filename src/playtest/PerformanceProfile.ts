export interface PerformanceProfile {
    readonly id: "desktop" | "mobile";
    readonly targetFps: 60 | 30;
    readonly enemyLimit: number;
    readonly soulLimit: number;
    readonly broodLimit: number;
    readonly enemyProjectileLimit: number;
    readonly activeZoneLimit: number;
}

export const performanceProfiles: Readonly<Record<PerformanceProfile["id"], PerformanceProfile>> = {
    desktop: {
        id: "desktop", targetFps: 60, enemyLimit: 96, soulLimit: 144, broodLimit: 24,
        enemyProjectileLimit: 96, activeZoneLimit: 24,
    },
    mobile: {
        id: "mobile", targetFps: 30, enemyLimit: 60, soulLimit: 96, broodLimit: 18,
        enemyProjectileLimit: 64, activeZoneLimit: 16,
    },
};

export function selectPerformanceProfile(maxTouchPoints: number, shortestViewportSide: number): PerformanceProfile {
    return maxTouchPoints > 0 || shortestViewportSide < 700 ? performanceProfiles.mobile : performanceProfiles.desktop;
}

export interface FrameBudgetReport {
    readonly sampleCount: number;
    readonly averageFps: number;
    readonly percentile95FrameMs: number;
    readonly framesOverBudget: number;
}

export class FrameBudgetMonitor {
    private readonly samples: number[] = [];

    public constructor(private readonly targetFps: number, private readonly maxSamples = 1_800) {}

    public sample(deltaMs: number): void {
        if (Number.isFinite(deltaMs) && deltaMs > 0 && this.samples.length < this.maxSamples) {
            this.samples.push(deltaMs);
        }
    }

    public get isComplete(): boolean {
        return this.samples.length >= this.maxSamples;
    }

    public report(): FrameBudgetReport {
        if (this.samples.length === 0) {
            return { sampleCount: 0, averageFps: 0, percentile95FrameMs: 0, framesOverBudget: 0 };
        }
        const sorted = [...this.samples].sort((left, right) => left - right);
        const totalMs = this.samples.reduce((sum, sample) => sum + sample, 0);
        const budgetMs = 1000 / this.targetFps;
        return {
            sampleCount: this.samples.length,
            averageFps: Number((1000 * this.samples.length / totalMs).toFixed(1)),
            percentile95FrameMs: Number(sorted[Math.ceil(sorted.length * 0.95) - 1]!.toFixed(2)),
            framesOverBudget: this.samples.filter((sample) => sample > budgetMs).length,
        };
    }
}
