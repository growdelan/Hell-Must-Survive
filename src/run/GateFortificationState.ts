import { isGateUpgradeId, type GateUpgradeId, type GateUpgradeRank } from "../progression/GateUpgrades";

export const maximumGateDrafts = 4;

export interface GateFortificationSnapshot {
    readonly upgrades: Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>;
    readonly draftsCompleted: number;
    readonly ascended: boolean;
}

export class GateFortificationState {
    private readonly upgrades = new Map<GateUpgradeId, GateUpgradeRank>();
    private draftsCompleted = 0;
    private ascended = false;

    public applyUpgrade(upgradeId: string): boolean {
        if (!isGateUpgradeId(upgradeId) || this.draftsCompleted >= maximumGateDrafts) {
            return false;
        }

        const currentRank = this.upgrades.get(upgradeId) ?? 0;
        if (currentRank >= 3) {
            return false;
        }

        this.upgrades.set(upgradeId, (currentRank + 1) as GateUpgradeRank);
        this.draftsCompleted += 1;
        return true;
    }

    public ascend(): boolean {
        if (this.ascended) {
            return false;
        }
        this.ascended = true;
        return true;
    }

    public reset(): void {
        this.upgrades.clear();
        this.draftsCompleted = 0;
        this.ascended = false;
    }

    public getSnapshot(): GateFortificationSnapshot {
        const upgrades = Object.freeze(Object.fromEntries(this.upgrades)) as Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>;
        return Object.freeze({ upgrades, draftsCompleted: this.draftsCompleted, ascended: this.ascended });
    }
}
