import { resolveHellRootsContext, type HellRootsContext } from "./HellRootsContext";

let override: HellRootsContext | undefined;
export function setHellRootsContext(context: HellRootsContext): void {
    if (import.meta.env.DEV || import.meta.env.VITE_HELL_ROOTS_PRIVATE === "1") override = Object.freeze({ ...context });
}
export function getHellRootsContext(): HellRootsContext {
    if (override !== undefined) return override;
    const experimentAllowed = import.meta.env.DEV || import.meta.env.VITE_HELL_ROOTS_PRIVATE === "1";
    const enabled = import.meta.env.VITE_HELL_ROOTS_ENABLED !== "0";
    return resolveHellRootsContext(experimentAllowed, window.location.search, enabled);
}

import { HellRootsTelemetry } from "./HellRootsTelemetry";
import type { HellRootsFixture } from "./HellRootsFixture";
import { hellRootsParameters } from "./HellRootsConnectivity";
let telemetry: HellRootsTelemetry | undefined;
export const hellRootsTester = { participantId: "technical-smoke", inputKind: "unobserved", deviceLabel: "" };
export function getHellRootsTelemetry(): HellRootsTelemetry {
    telemetry ??= new HellRootsTelemetry(crypto.randomUUID());
    return telemetry;
}
export function startHellRootsAttempt(context: HellRootsContext, seed: number, fixture?: HellRootsFixture): HellRootsTelemetry | undefined {
    if (context.mode === "off") return undefined;
    const buffer = getHellRootsTelemetry();
    const started = buffer.start({ schemaVersion: 1, experimentId: context.experiment ? "hell-roots-e0" : "hell-roots-v1",
        attemptId: crypto.randomUUID(), sessionId: buffer.sessionId, participantId: hellRootsTester.participantId,
        condition: context.mode, seed, fixtureRevision: fixture?.revision ?? "normal-run",
        balanceRevision: hellRootsParameters.balanceRevision, appVersion: __APP_VERSION__, gitCommit: __SOURCE_REVISION__,
        sourceDirty: __SOURCE_DIRTY__, sourceFingerprint: __SOURCE_FINGERPRINT__, presetHash: fixture?.presetHash ?? "normal-run",
        inputKind: hellRootsTester.inputKind, viewport: { width: window.innerWidth, height: window.innerHeight }, moderatorHelp: false,
        ...(hellRootsTester.deviceLabel ? { deviceLabel: hellRootsTester.deviceLabel } : {}) });
    return started ? buffer : undefined;
}
