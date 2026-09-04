import { createDefaultMetaProfile, freezeMetaProfile, type MetaProfileV1 } from "./MetaProfile";
import { MetaProfileStorage } from "./MetaProfileStorage";
import type { RunMetaSelection } from "./RunMetaConfig";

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
