import { describe, expect, it } from "vitest";

import {
    FrameBudgetMonitor,
    meetsPerformanceMeasurementHypothesis,
    meetsPerformanceHypothesis,
    performanceMeasurementContracts,
    performanceProfiles,
    resolvePerformanceMeasurementMode,
    selectPerformanceProfile,
} from "./PerformanceProfile";

describe("profile i pomiar wydajności playtestu", () => {
    it("dobiera ograniczony profil mobile dla dotyku lub małego viewportu", () => {
        expect(selectPerformanceProfile(5, 720)).toBe(performanceProfiles.mobile);
        expect(selectPerformanceProfile(0, 640)).toBe(performanceProfiles.mobile);
        expect(selectPerformanceProfile(0, 900)).toBe(performanceProfiles.desktop);
        expect(performanceProfiles.desktop).toMatchObject({
            enemyLimit: 96, soulLimit: 144, broodLimit: 24, enemyProjectileLimit: 96, activeZoneLimit: 24,
            corruptionImpLimit: 6, corruptionRiftLimit: 4, corruptionSpikesLimit: 6,
        });
        expect(performanceProfiles.mobile).toMatchObject({
            enemyLimit: 60, soulLimit: 96, broodLimit: 18, enemyProjectileLimit: 64, activeZoneLimit: 16,
            corruptionImpLimit: 4, corruptionRiftLimit: 2, corruptionSpikesLimit: 3,
        });
    });

    it("raportuje średnią, p95 i przekroczenia budżetu", () => {
        const monitor = new FrameBudgetMonitor(60, 83);
        [16, 16, 17, 34].forEach((sample) => monitor.sample(sample));

        expect(monitor.isComplete).toBe(true);
        expect(monitor.report()).toEqual({
            sampleCount: 4,
            elapsedMs: 83,
            averageFps: 48.2,
            percentile95FrameMs: 34,
            framesOverBudget: 2,
        });
    });

    it("kończy 30-sekundowe okno według czasu także przy 30 FPS na profilu 60 FPS", () => {
        const monitor = new FrameBudgetMonitor(60, 30_000);
        for (let frame = 0; frame < 900; frame += 1) {
            monitor.sample(1_000 / 30);
        }

        expect(monitor.isComplete).toBe(true);
        expect(monitor.report()).toMatchObject({
            sampleCount: 900,
            elapsedMs: 30_000,
            averageFps: 30,
        });
        expect(monitor.report().averageFps).toBeLessThan(60);
        expect(meetsPerformanceHypothesis(monitor.report(), 60, true)).toBe(false);
    });

    it("odrzuca szybki raport, jeżeli reprezentatywny stan nie trwał przez całe okno", () => {
        const monitor = new FrameBudgetMonitor(60, 32);
        monitor.sample(16);
        monitor.sample(16);

        expect(meetsPerformanceHypothesis(monitor.report(), 60, true)).toBe(true);
        expect(meetsPerformanceHypothesis(monitor.report(), 60, false)).toBe(false);
    });

    it("rozdziela pomiary M13, M29 i końcówkę Gate M59", () => {
        expect(resolvePerformanceMeasurementMode(true, "?measurePerformance=1")).toBe("standard");
        expect(resolvePerformanceMeasurementMode(true, "?measureCorruptionPerformance=1")).toBe("corruption");
        expect(resolvePerformanceMeasurementMode(true, "?measureGatePerformance=1")).toBe("gate");
        expect(resolvePerformanceMeasurementMode(
            true,
            "?measurePerformance=1&measureCorruptionPerformance=1",
        )).toBe("corruption");
        expect(resolvePerformanceMeasurementMode(
            true,
            "?measureCorruptionPerformance=1&measureGatePerformance=1",
        )).toBe("gate");
        expect(resolvePerformanceMeasurementMode(false, "?measureCorruptionPerformance=1")).toBeUndefined();

        expect(performanceMeasurementContracts.standard).toEqual({
            mode: "standard",
            startAtMs: 720_000,
            reportTag: "M13_PERF",
            requiresRepresentativeCorruption: false,
            requiresRepresentativeGate: false,
            completion: { sampleCount: 600 },
        });
        expect(performanceMeasurementContracts.corruption).toEqual({
            mode: "corruption",
            startAtMs: 830_000,
            reportTag: "M29_PERF",
            requiresRepresentativeCorruption: true,
            requiresRepresentativeGate: false,
            completion: 30_000,
        });
        expect(performanceMeasurementContracts.gate).toEqual({
            mode: "gate",
            startAtMs: 830_000,
            reportTag: "M59_PERF",
            requiresRepresentativeCorruption: true,
            requiresRepresentativeGate: true,
            completion: 30_000,
        });
    });

    it("zachowuje limit 600 próbek starego pomiaru niezależnie od czasu klatki", () => {
        const monitor = new FrameBudgetMonitor(60, performanceMeasurementContracts.standard.completion);
        for (let frame = 0; frame < 599; frame += 1) {
            monitor.sample(34);
        }
        expect(monitor.isComplete).toBe(false);
        monitor.sample(34);
        expect(monitor.isComplete).toBe(true);
        expect(monitor.report()).toMatchObject({ sampleCount: 600, averageFps: 29.4 });
    });

    it("nie nakłada stanu Corruption na hipotezę M13, ale wymaga go dla M29", () => {
        const monitor = new FrameBudgetMonitor(60, 32);
        monitor.sample(16);
        monitor.sample(16);
        const report = monitor.report();

        expect(meetsPerformanceMeasurementHypothesis("standard", report, 60, false)).toBe(true);
        expect(meetsPerformanceMeasurementHypothesis("corruption", report, 60, false)).toBe(false);
        expect(meetsPerformanceMeasurementHypothesis("corruption", report, 60, true)).toBe(true);
    });
});
