export type PauseReason = "hellRootsHarness" | "settings" | "collection" | "manual" | "blur" | "portrait" | "gateDraft" | "gateAscension" | "levelUp" | "corruptionChoice";

export class PauseReasons {
    private readonly activeReasons = new Set<PauseReason>();

    public set(reason: PauseReason, active: boolean): boolean {
        const wasPaused = this.isPaused;

        if (active) {
            this.activeReasons.add(reason);
        } else {
            this.activeReasons.delete(reason);
        }

        return wasPaused !== this.isPaused;
    }

    public toggle(reason: PauseReason): boolean {
        return this.set(reason, !this.activeReasons.has(reason));
    }

    public has(reason: PauseReason): boolean {
        return this.activeReasons.has(reason);
    }

    public get isPaused(): boolean {
        return this.activeReasons.size > 0;
    }

    public get reasons(): readonly PauseReason[] {
        return [...this.activeReasons];
    }
}
