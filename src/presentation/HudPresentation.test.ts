import { describe, expect, it } from "vitest";

import type { RunSnapshotPayload } from "../gameEvents";
import { getChoiceExitPlan, getHudReactions, shouldAnimateGateWarning } from "./HudPresentation";

function snapshot(overrides: Partial<RunSnapshotPayload> = {}): RunSnapshotPayload {
    return {
        leviathanHp: 100,
        gateHp: 500,
        souls: 20,
        level: 2,
        crusadePhaseName: "Pierwsza fala",
        corruption: {
            currentCoverage: 0.1,
            stage: "blood-soil",
        },
        ...overrides,
    } as RunSnapshotPayload;
}

describe("reakcje animowanego HUD", () => {
    it("nie reaguje przy pierwszym snapshotcie ani na zmianę samego czasu", () => {
        const current = snapshot();
        expect(Object.values(getHudReactions(undefined, current))).not.toContain(true);
        expect(Object.values(getHudReactions(current, snapshot({ activeTimeMs: 1_000 })))).not.toContain(true);
    });

    it("wskazuje wyłącznie pola, których prezentacja ma zareagować", () => {
        const previous = snapshot();
        const reactions = getHudReactions(previous, snapshot({
            gateHp: 450,
            level: 3,
            corruption: { ...previous.corruption, currentCoverage: 0.2, stage: "living-hell" },
        }));

        expect(reactions).toEqual({
            leviathanHp: false,
            gateHp: true,
            souls: false,
            level: true,
            phase: false,
            corruption: true,
        });
    });

    it("wyróżnia wybraną kartę podczas nieblokującego wyjścia modala", () => {
        expect(getChoiceExitPlan(4, 1)).toEqual({ selected: true, yOffset: -12, scaleMultiplier: 1.04 });
        expect(getChoiceExitPlan(1, 1)).toEqual({ selected: false, yOffset: 12, scaleMultiplier: 0.98 });
    });

    it("animuje nowy alarm Wrót i progi, ale nie restartuje ciągłego ostrzeżenia", () => {
        expect(shouldAnimateGateWarning({ direction: "góra", underAttack: true }, false)).toBe(true);
        expect(shouldAnimateGateWarning({ direction: "góra", underAttack: true }, true)).toBe(false);
        expect(shouldAnimateGateWarning({ direction: "góra", thresholds: [50] }, true)).toBe(true);
        expect(shouldAnimateGateWarning({ direction: "góra", offscreen: true }, false)).toBe(false);
    });
});
