import type { UpgradePath } from "../progression/Upgrades";

export interface TransformationCue {
    readonly kind: "awakens" | "ascendant";
    readonly path: UpgradePath;
    readonly paths: readonly UpgradePath[];
    readonly startedAtMs: number;
    readonly protectionUntilMs: number;
    readonly healed: number;
    readonly radius: number;
    readonly clearedSlow: boolean;
    readonly recovery: boolean;
    readonly variantName?: string;
    readonly combined?: boolean;
    readonly origin: Readonly<{ x: number; y: number }>;
}

export function transformationFrame(cue: TransformationCue, activeTimeMs: number) {
    const elapsed = Math.max(0, activeTimeMs - cue.startedAtMs);
    const duration = cue.kind === "ascendant" ? 1200 : 900;
    return {
        elapsed,
        progress: Math.min(1, elapsed / duration),
        burst: Math.max(0, 1 - elapsed / 350),
        healing: cue.healed > 0 ? Math.max(0, 1 - elapsed / 550) : 0,
        protected: activeTimeMs < cue.protectionUntilMs,
        visible: elapsed < Math.max(1800, cue.protectionUntilMs - cue.startedAtMs),
    };
}

export function mergeTransformationCue(previous: TransformationCue | undefined, next: TransformationCue): TransformationCue {
    return { ...next, protectionUntilMs: Math.max(next.protectionUntilMs, previous?.protectionUntilMs ?? 0) };
}
