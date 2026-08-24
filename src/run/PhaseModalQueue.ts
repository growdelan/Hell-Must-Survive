export type PhaseModalKind = "gateDraft" | "corruptionChoice" | "transformation" | "levelUp" | "notification";

const phaseModalPriority: readonly PhaseModalKind[] = [
    "gateDraft",
    "corruptionChoice",
    "transformation",
    "levelUp",
    "notification",
];

export class PhaseModalQueue {
    private readonly pending = new Set<PhaseModalKind>();
    private handledTransformationCount = 0;

    public enqueue(kind: PhaseModalKind): void {
        this.pending.add(kind);
    }

    public complete(kind: PhaseModalKind): boolean {
        return this.pending.delete(kind);
    }

    public synchronize(state: Readonly<{
        corruptionChoice: boolean;
        transformationCount: number;
        levelUp: boolean;
        notification: boolean;
    }>): void {
        if (state.corruptionChoice) {
            this.enqueue("corruptionChoice");
        }
        const transformationCount = Math.max(0, Math.floor(state.transformationCount));
        if (transformationCount === 0) {
            this.handledTransformationCount = 0;
            this.pending.delete("transformation");
        } else if (transformationCount > this.handledTransformationCount) {
            this.enqueue("transformation");
        }
        if (state.levelUp) {
            this.enqueue("levelUp");
        }
        if (state.notification) {
            this.enqueue("notification");
        }
    }

    public completeTransformation(transformationCount: number): void {
        this.handledTransformationCount = Math.max(
            this.handledTransformationCount,
            Math.max(0, Math.floor(transformationCount)),
        );
        this.pending.delete("transformation");
    }

    public clear(): void {
        this.pending.clear();
        this.handledTransformationCount = 0;
    }

    public get next(): PhaseModalKind | undefined {
        return phaseModalPriority.find((kind) => this.pending.has(kind));
    }

}

export const gateDraftBoundariesMs = [180_000, 360_000, 540_000, 720_000] as const;

export class GateDraftSelectionHandoff {
    private waitingForAnimation = false;

    public begin(): void {
        this.waitingForAnimation = true;
    }

    public complete(nextModal: PhaseModalKind | undefined): boolean {
        if (!this.waitingForAnimation || nextModal !== "gateDraft") {
            return false;
        }
        this.waitingForAnimation = false;
        return true;
    }

    public reset(): void {
        this.waitingForAnimation = false;
    }
}

export function clampAdvanceToGateDraft(
    activeTimeMs: number,
    deltaMs: number,
    draftsCompleted: number,
): Readonly<{ deltaMs: number; boundaryMs?: number }> {
    const safeActiveTimeMs = Number.isFinite(activeTimeMs) ? Math.max(0, activeTimeMs) : 0;
    const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
    const boundaryMs = gateDraftBoundariesMs[Math.max(0, Math.floor(draftsCompleted))];
    if (boundaryMs === undefined || safeActiveTimeMs >= boundaryMs || safeActiveTimeMs + safeDeltaMs < boundaryMs) {
        return { deltaMs: safeDeltaMs };
    }
    return { deltaMs: boundaryMs - safeActiveTimeMs, boundaryMs };
}
