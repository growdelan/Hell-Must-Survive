import { describe, expect, it } from "vitest";

import { RunSession } from "../run/RunSession";
import {
    createDeterministicProgressionValidationTraces,
    getMedianAwakensMs,
    isCanonicalBuildComplete,
} from "./ProgressionTrace";

describe("deterministyczne ślady progresji M19", () => {
    it("utrzymuje wspólne okno Awakens, Ascendant czystych buildów i ukończenie wszystkich presetów", () => {
        const traces = createDeterministicProgressionValidationTraces();

        expect(traces).toHaveLength(6);
        expect(traces.every((trace) => trace.milestones.firstLevelUpMs! <= 60_000)).toBe(true);
        expect(traces.every((trace) => trace.milestones.awakensMs! >= 240_000)).toBe(true);
        expect(getMedianAwakensMs(traces)).toBeGreaterThanOrEqual(270_000);
        expect(getMedianAwakensMs(traces)).toBeLessThanOrEqual(330_000);
        const pureTraces = traces.filter((trace) => trace.buildId.startsWith("pure-"));
        const hybridTraces = traces.filter((trace) => trace.buildId.startsWith("hybrid-"));
        expect(pureTraces.every((trace) => trace.ascendantRequirement.kind === "required"
            && trace.milestones.ascendantMs! >= trace.ascendantRequirement.earliestMs
            && trace.milestones.ascendantMs! <= trace.ascendantRequirement.latestMs)).toBe(true);
        expect(hybridTraces.every((trace) => trace.ascendantRequirement.kind === "not-required"
            && trace.ascendantRequirement.reason === "canonical-hybrid"
            && trace.milestones.ascendantMs === undefined)).toBe(true);
        expect(traces.every((trace) => trace.milestones.canonicalBuildMs! >= 780_000)).toBe(true);
    });

    it("zapisuje czas aktywny oddzielnie od level-upu oraz bazową i końcową nagrodę", () => {
        const trace = createDeterministicProgressionValidationTraces()[0]!;
        const levelUp = trace.states.find((state) => state.phase === "levelUp")!;
        const resumed = trace.states.find((state) => state.phase === "playing"
            && state.activeTimeMs === levelUp.activeTimeMs)!;

        expect(resumed.wallTimeMs).toBeGreaterThan(levelUp.wallTimeMs);
        expect(trace.states.some((state) => state.phase === "paused")).toBe(true);
        expect(trace.rewards[0]).toEqual({ activeTimeMs: 10_000, baseSouls: 20, finalSouls: 13 });
        expect(trace.rewards.every((reward) => reward.finalSouls
            === Math.max(1, Math.floor(reward.baseSouls * 0.65)))).toBe(true);
    });

    it("korzysta z legalnych ofert i zachowuje gwarancję hybrydy do trzeciej oferty", () => {
        const hybridTraces = createDeterministicProgressionValidationTraces()
            .filter((trace) => trace.buildId.startsWith("hybrid-"));
        const hybridIds = ["feeding-tentacles", "brood-feast", "tentacled-brood"];

        for (const [index, trace] of hybridTraces.entries()) {
            const hybridId = hybridIds[index]!;
            const eligibleChoices = trace.upgrades.filter((choice) => Object.values(choice.pathPoints)
                .filter((points) => points >= 3).length >= 2);
            expect(eligibleChoices.findIndex((choice) => choice.selectedId === hybridId)).toBeGreaterThanOrEqual(0);
            expect(eligibleChoices.findIndex((choice) => choice.selectedId === hybridId)).toBeLessThan(3);
            expect(trace.upgrades.every((choice) => choice.offeredIds.includes(choice.selectedId))).toBe(true);
        }
    });

    it("rozpoznaje literalne definicje pełnego czystego i hybrydowego buildu", () => {
        const pure = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: {
                "devouring-maw": 3,
                "feast-of-flesh": 3,
                "bottomless-stomach": 3,
                "ruptured-belly": 3,
                "second-mouth": 3,
            },
        });
        const hybrid = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: {
                "devouring-maw": 3,
                "feast-of-flesh": 3,
                "grasp-of-the-abyss": 3,
                "many-armed-horror": 3,
                "feeding-tentacles": 1,
            },
        });

        expect(isCanonicalBuildComplete(pure.getSnapshot(), "pure-gluttony")).toBe(true);
        expect(isCanonicalBuildComplete(hybrid.getSnapshot(), "hybrid-feeding-tentacles")).toBe(true);
        expect(pure.getSnapshot().level).toBe(16);
        expect(hybrid.getSnapshot().level).toBe(14);
    });
});
