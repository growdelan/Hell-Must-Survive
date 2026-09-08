import { isGateUpgradeId, type GateUpgradeId, type GateUpgradeRank } from "../progression/GateUpgrades";

export const maximumGateDrafts = 4;

export interface GateFortificationSnapshot {
    readonly upgrades: Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>;
    readonly draftsCompleted: number;
    readonly ascended: boolean;
    readonly ascendedAtMs?: number;
}

export class GateFortificationState {
    private readonly upgrades = new Map<GateUpgradeId, GateUpgradeRank>();
    private draftsCompleted = 0;
    private ascended = false;
    private ascendedAtMs: number | undefined;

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

    public initializeDevelopmentPreset(ranks: Readonly<Record<string, number>>): void {
        if (!(import.meta as ImportMeta & { readonly env?: { readonly DEV?: boolean } }).env?.DEV) return;
        for (const [id, rank] of Object.entries(ranks)) {
            if (isGateUpgradeId(id) && Number.isInteger(rank) && rank >= 1 && rank <= 3) this.upgrades.set(id, rank as GateUpgradeRank);
        }
        this.draftsCompleted = Math.min(maximumGateDrafts, [...this.upgrades.values()].reduce((sum, rank) => sum + rank, 0));
    }

    public ascend(activeTimeMs: number): boolean {
        if (this.ascended) {
            return false;
        }
        this.ascended = true;
        this.ascendedAtMs = Math.max(0, Number.isFinite(activeTimeMs) ? activeTimeMs : 0);
        return true;
    }

    public reset(): void {
        this.upgrades.clear();
        this.draftsCompleted = 0;
        this.ascended = false;
        this.ascendedAtMs = undefined;
    }

    public getSnapshot(): GateFortificationSnapshot {
        const upgrades = Object.freeze(Object.fromEntries(this.upgrades)) as Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>;
        return Object.freeze({
            upgrades,
            draftsCompleted: this.draftsCompleted,
            ascended: this.ascended,
            ...(this.ascendedAtMs === undefined ? {} : { ascendedAtMs: this.ascendedAtMs }),
        });
    }
}
