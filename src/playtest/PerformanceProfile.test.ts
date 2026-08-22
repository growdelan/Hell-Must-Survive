import { describe, expect, it } from "vitest";

import { FrameBudgetMonitor, performanceProfiles, selectPerformanceProfile } from "./PerformanceProfile";

describe("profile i pomiar wydajności playtestu", () => {
    it("dobiera ograniczony profil mobile dla dotyku lub małego viewportu", () => {
        expect(selectPerformanceProfile(5, 720)).toBe(performanceProfiles.mobile);
        expect(selectPerformanceProfile(0, 640)).toBe(performanceProfiles.mobile);
        expect(selectPerformanceProfile(0, 900)).toBe(performanceProfiles.desktop);
        expect(performanceProfiles.desktop).toMatchObject({
            enemyLimit: 96, soulLimit: 144, broodLimit: 24, enemyProjectileLimit: 96, activeZoneLimit: 24,
        });
        expect(performanceProfiles.mobile).toMatchObject({
            enemyLimit: 60, soulLimit: 96, broodLimit: 18, enemyProjectileLimit: 64, activeZoneLimit: 16,
        });
    });

    it("raportuje średnią, p95 i przekroczenia budżetu", () => {
        const monitor = new FrameBudgetMonitor(60, 4);
        [16, 16, 17, 34].forEach((sample) => monitor.sample(sample));

        expect(monitor.isComplete).toBe(true);
        expect(monitor.report()).toEqual({
            sampleCount: 4,
            averageFps: 48.2,
            percentile95FrameMs: 34,
            framesOverBudget: 2,
        });
    });
});
