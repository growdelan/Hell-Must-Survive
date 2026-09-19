// Private harness measurements are bounded and never participate in simulation.
export interface HellRootsMeasurement {
    condition: string;
    sourceFingerprint: string;
    renderer: string;
    frameMs: number[];
    networkMs: number[];
    resources?: Record<string, number>;
}
export const hellRootsMeasurements: HellRootsMeasurement[] = [];
export function beginHellRootsMeasurement(condition: string, renderer: string): HellRootsMeasurement {
    const measurement = { condition, renderer, sourceFingerprint: __SOURCE_FINGERPRINT__, frameMs: [], networkMs: [] };
    hellRootsMeasurements.push(measurement);
    if (hellRootsMeasurements.length > 24) hellRootsMeasurements.shift();
    return measurement;
}
export function recordHellRootsMeasurement(samples: number[], ms: number): void {
    if (samples.length < 3600 && Number.isFinite(ms) && ms >= 0) samples.push(ms);
}
