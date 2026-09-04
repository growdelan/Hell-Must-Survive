import { createDefaultMetaProfile, freezeMetaProfile, type MetaProfileV1 } from "./MetaProfile";
import { MetaProfileStorage } from "./MetaProfileStorage";
import type { RunMetaSelection } from "./RunMetaConfig";
import type { RunResult } from "../run/RunSession";
import { settleRun, type RunSettlementOutcome } from "./Settlement";

export interface MetaProfileControllerState {
    readonly profile: MetaProfileV1;
    readonly persistent: boolean;
    readonly warnings: readonly string[];
}

export class MetaProfileController {
    private state: MetaProfileControllerState;

    public constructor(private readonly storage: MetaProfileStorage) {
        this.state = Object.freeze(storage.load());
    }

    public getState(): MetaProfileControllerState {
        return this.state;
    }

    public getRunSelection(): RunMetaSelection {
        return this.state.profile.lastRunSelection;
    }

    public replaceProfile(nextProfile: MetaProfileV1): boolean {
        const snapshot = freezeMetaProfile(nextProfile);
        if (!this.storage.save(snapshot)) {
            this.state = Object.freeze({
                ...this.state,
                persistent: false,
                warnings: Object.freeze([...this.state.warnings, "Nie udało się zapisać profilu meta."]),
            });
            return false;
        }
        this.state = Object.freeze({ profile: snapshot, persistent: true, warnings: Object.freeze([]) });
        return true;
    }

    public settle(result: RunResult): RunSettlementOutcome {
        const settlement = settleRun(this.state.profile, result);
        if (!settlement.receipt.eligible) {
            return Object.freeze({ status: "ineligible", receipt: settlement.receipt });
        }
        if (settlement.receipt.alreadySettled) {
            return Object.freeze({ status: "duplicate", receipt: settlement.receipt });
        }
        if (!this.replaceProfile(settlement.profile)) {
            return Object.freeze({
                status: "save-failed",
                receipt: Object.freeze({ ...settlement.receipt, totalAward: 0, balance: this.state.profile.ember.balance }),
            });
        }
        return Object.freeze({ status: "settled", receipt: settlement.receipt });
    }

    public reset(): boolean {
        if (!this.storage.reset()) {
            this.state = Object.freeze({
                ...this.state,
                persistent: false,
                warnings: Object.freeze([...this.state.warnings, "Nie udało się zresetować profilu meta."]),
            });
            return false;
        }
        this.state = Object.freeze({
            profile: createDefaultMetaProfile(),
            persistent: true,
            warnings: Object.freeze([]),
        });
        return true;
    }
}
