import type { GateBounds } from "../combat/LateEnemyBehaviors";

export interface InfernalPulseVisualGeometry {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly cornerRadius: number;
}

export interface InfernalPulseVisualState {
    readonly expansionProgress: number;
    readonly alpha: number;
}

export const infernalPulseVfxDurationMs = 760;

export function getInfernalPulseVisualState(progress: number): InfernalPulseVisualState {
    const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    const expansionProgress = Math.min(1, safeProgress / 0.58);
    const fadeProgress = Math.max(0, (safeProgress - 0.58) / 0.42);
    return {
        expansionProgress,
        alpha: 1 - fadeProgress * 0.7,
    };
}

export function getInfernalPulseVisualGeometry(
    gate: GateBounds,
    range: number,
    progress: number,
): InfernalPulseVisualGeometry {
    const safeRange = Number.isFinite(range) ? Math.max(0, range) : 0;
    const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    const currentRange = safeRange * safeProgress;
    return {
        x: gate.x - gate.width / 2 - currentRange,
        y: gate.y - gate.height / 2 - currentRange,
        width: gate.width + currentRange * 2,
        height: gate.height + currentRange * 2,
        cornerRadius: currentRange,
    };
}
