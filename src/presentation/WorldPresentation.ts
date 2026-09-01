import type { SoulPresentation } from "../progression/Souls";

export interface CorruptionLayerMotion {
    readonly alpha: number;
    readonly tileX: number;
    readonly tileY: number;
}

export function getSoulAnimatedScale(
    baseScale: number,
    presentation: SoulPresentation,
    activeTimeMs: number,
    soulId: number,
): number {
    const phase = activeTimeMs / (presentation.pulseStrength > 0.06 ? 420 : 650) * Math.PI
        + soulId * 0.73;
    return baseScale * presentation.scale * (1 + (Math.sin(phase) + 1) * 0.5 * presentation.pulseStrength);
}

export function advanceLayerReveal(current: number, active: boolean, activeDeltaMs: number): number {
    const target = active ? 1 : 0;
    const step = Math.max(0, activeDeltaMs) / 700;
    return target > current
        ? Math.min(target, current + step)
        : Math.max(target, current - step);
}

export function getCorruptionLayerMotion(
    layerIndex: number,
    baseAlpha: number,
    reveal: number,
    activeTimeMs: number,
): CorruptionLayerMotion {
    const direction = layerIndex % 2 === 0 ? 1 : -1;
    const speed = 0.003 + layerIndex * 0.0015;
    const pulse = 0.94 + Math.sin(activeTimeMs * 0.0015 + layerIndex) * 0.06;
    return {
        alpha: baseAlpha * reveal * pulse,
        tileX: activeTimeMs * speed * direction,
        tileY: activeTimeMs * speed * 0.55 * -direction,
    };
}

export function getArenaMotePosition(
    index: number,
    activeTimeMs: number,
    width: number,
    height: number,
): Readonly<{ x: number; y: number; alpha: number }> {
    const baseX = ((index * 487 + 173) % width + width) % width;
    const baseY = ((index * 283 + 97) % height + height) % height;
    const travel = activeTimeMs * (0.006 + index % 3 * 0.0015);
    return {
        x: (baseX + Math.sin(activeTimeMs * 0.00035 + index) * 28 + width) % width,
        y: (baseY - travel % height + height) % height,
        alpha: 0.045 + (Math.sin(activeTimeMs * 0.001 + index * 0.9) + 1) * 0.018,
    };
}
