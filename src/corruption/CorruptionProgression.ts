export const corruptionThresholds = [0.05, 0.2, 0.4, 0.7] as const;

export type CorruptionStage = "stain" | "blood-soil" | "living-hell" | "infernal-growth" | "hell-claims-all";
export type CorruptionBonusState = "inactive" | "active" | "suppressed";
export type CorruptionSpecialization = "crimson-dominion" | "abyssal-dominion" | "infernal-brood";

export const corruptionSpecializations = [
    "crimson-dominion",
    "abyssal-dominion",
    "infernal-brood",
] as const satisfies readonly CorruptionSpecialization[];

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
    readonly pendingChoice: boolean;
    readonly specialization?: CorruptionSpecialization;
}

export interface CorruptionRunSummary {
    readonly finalCoverage: number;
    readonly maximumCoverage: number;
    readonly highestStage: CorruptionStage;
    readonly specialization?: CorruptionSpecialization;
}

export class CorruptionProgression {
    private currentCoverage = 0;
    private maximumCoverage = 0;
    private bonusState: CorruptionBonusState = "inactive";
    private pendingChoice = false;
    private specialization: CorruptionSpecialization | undefined;

    public constructor(private readonly experiment = false) {
        if (experiment) this.specialization = "abyssal-dominion";
    }

    public updateCoverage(coverage: number): void {
        this.currentCoverage = clampCoverage(coverage);
        this.maximumCoverage = Math.max(this.maximumCoverage, this.currentCoverage);
        if (this.maximumCoverage >= corruptionThresholds[0] && this.specialization === undefined) {
            this.pendingChoice = true;
        }
    }

    public updateBonusState(state: CorruptionBonusState): void {
        this.bonusState = !this.experiment && this.maximumCoverage >= corruptionThresholds[3] && state === "inactive"
            ? "active"
            : state;
    }

    public chooseSpecialization(specialization: CorruptionSpecialization): boolean {
        if (!this.pendingChoice || this.specialization !== undefined
            || !corruptionSpecializations.includes(specialization)) {
            return false;
        }
        this.specialization = specialization;
        this.pendingChoice = false;
        return true;
    }

    public getSnapshot(): CorruptionSnapshot {
        return Object.freeze({
            currentCoverage: this.currentCoverage,
            maximumCoverage: this.maximumCoverage,
            stage: this.experiment ? "blood-soil" : getCorruptionStage(this.maximumCoverage),
            thresholds: Object.freeze(corruptionThresholds.map((coverage) => Object.freeze({
                coverage,
                reached: this.experiment ? coverage === corruptionThresholds[0] : this.maximumCoverage >= coverage,
            }))),
            bonusState: this.bonusState,
            pendingChoice: this.pendingChoice,
            ...(this.specialization === undefined ? {} : { specialization: this.specialization }),
        });
    }

    public getRunSummary(): CorruptionRunSummary {
        return Object.freeze({
            finalCoverage: this.currentCoverage,
            maximumCoverage: this.maximumCoverage,
            highestStage: this.experiment ? "blood-soil" : getCorruptionStage(this.maximumCoverage),
            ...(this.specialization === undefined ? {} : { specialization: this.specialization }),
        });
    }
}

export function isCorruptionEffectActive(
    stage: CorruptionStage,
    corrupted: boolean,
    suppressed: boolean,
): boolean {
    return !suppressed && (corrupted || stage === "hell-claims-all");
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
