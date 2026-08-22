export const corruptionThresholds = [0.05, 0.2, 0.4, 0.7] as const;

export type CorruptionStage = "stain" | "blood-soil" | "living-hell" | "infernal-growth" | "hell-claims-all";
export type CorruptionBonusState = "inactive" | "active" | "suppressed";

export interface CorruptionThresholdSnapshot {
    readonly coverage: number;
    readonly reached: boolean;
}

export interface CorruptionSnapshot {
    readonly currentCoverage: number;
    readonly maximumCoverage: number;
    readonly stage: CorruptionStage;
    readonly thresholds: readonly CorruptionThresholdSnapshot[];
    readonly bonusState: CorruptionBonusState;
}

export interface CorruptionRunSummary {
    readonly finalCoverage: number;
    readonly maximumCoverage: number;
    readonly highestStage: CorruptionStage;
}

export class CorruptionProgression {
    private currentCoverage = 0;
    private maximumCoverage = 0;
    private bonusState: CorruptionBonusState = "inactive";

    public updateCoverage(coverage: number): void {
        this.currentCoverage = clampCoverage(coverage);
        this.maximumCoverage = Math.max(this.maximumCoverage, this.currentCoverage);
    }

    public updateBonusState(state: CorruptionBonusState): void {
        this.bonusState = state;
    }

    public getSnapshot(): CorruptionSnapshot {
        return Object.freeze({
            currentCoverage: this.currentCoverage,
            maximumCoverage: this.maximumCoverage,
            stage: getCorruptionStage(this.maximumCoverage),
            thresholds: Object.freeze(corruptionThresholds.map((coverage) => Object.freeze({
                coverage,
                reached: this.maximumCoverage >= coverage,
            }))),
            bonusState: this.bonusState,
        });
    }

    public getRunSummary(): CorruptionRunSummary {
        return Object.freeze({
            finalCoverage: this.currentCoverage,
            maximumCoverage: this.maximumCoverage,
            highestStage: getCorruptionStage(this.maximumCoverage),
        });
    }
}

export function getCorruptionStage(maximumCoverage: number): CorruptionStage {
    const coverage = clampCoverage(maximumCoverage);
    if (coverage >= 0.7) {
        return "hell-claims-all";
    }
    if (coverage >= 0.4) {
        return "infernal-growth";
    }
    if (coverage >= 0.2) {
        return "living-hell";
    }
    if (coverage >= 0.05) {
        return "blood-soil";
    }
    return "stain";
}

function clampCoverage(coverage: number): number {
    return Number.isFinite(coverage) ? Math.max(0, Math.min(1, coverage)) : 0;
}
