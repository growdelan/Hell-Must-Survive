export class RunEndRecordingGuard {
    private recorded = false;

    public claim(): boolean {
        if (this.recorded) {
            return false;
        }
        this.recorded = true;
        return true;
    }

    public reset(): void {
        this.recorded = false;
    }
}
