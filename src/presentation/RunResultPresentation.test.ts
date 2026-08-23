import { describe, expect, it } from "vitest";

import type { RunResult } from "../run/RunSession";
import { availableUpgrades } from "../progression/Upgrades";
import { getRunResultLines, getRunResultTip, runResultLayout } from "./RunResultPresentation";

describe("prezentacja wyniku runu", () => {
    it("pokazuje outcome niezależnie, a w szczegółach czas, seed, build, statystyki i oba HP", () => {
        const result = {
            runId: 1,
            outcome: "won",
            reason: "gabriel-defeated",
            seed: 42,
            activeTimeMs: 901_000,
            leviathanHp: 100,
            gateHp: 200,
            enemiesDefeated: 12,
            build: { level: 4, pathPoints: { gluttony: 3, abyss: 0, hellspawn: 0 }, upgrades: [
                { id: "maw", name: "Maw", rank: 2 },
            ] },
            stats: { enemiesDefeated: 12, devouredEnemies: 5 },
            hp: { leviathan: { current: 100, max: 420 }, gate: { current: 200, max: 650 } },
            corruption: {
                finalCoverage: 0.187,
                maximumCoverage: 0.423,
                highestStage: "infernal-growth",
                specialization: "infernal-brood",
            },
            souls: { produced: 480, collected: 420, remaining: 60, lost: 0 },
        } satisfies RunResult;

        expect(getRunResultLines(result).join("\n")).toContain("15:01");
        expect(getRunResultLines(result).join("\n")).toContain("Seed: 42");
        expect(getRunResultLines(result).join("\n")).toContain("Maw 2");
        expect(getRunResultLines(result).join("\n")).toContain("Pożarci: 5");
        expect(getRunResultLines(result).join("\n")).toContain("100/420");
        expect(getRunResultLines(result).join("\n")).toContain("200/650");
        expect(getRunResultLines(result).join("\n")).toContain("Corruption: 18.7%   •   Maksimum: 42.3%");
        expect(getRunResultLines(result).join("\n")).toContain("Infernal Growth   •   Specjalizacja: Infernal Brood");
        expect(getRunResultLines(result).join("\n")).toContain("Souls: 420 zebranych / 480 wyprodukowanych");
        expect(getRunResultLines(result).join("\n")).toContain("Na arenie: 60   •   Utracone: 0");
    });

    it("obsługuje brak upgrade'ów, specjalizacji i bilansu Souls", () => {
        const result = createResult({
            build: { level: 1, pathPoints: { gluttony: 0, abyss: 0, hellspawn: 0 }, upgrades: [] },
            corruption: {
                finalCoverage: 0,
                maximumCoverage: 0,
                highestStage: "stain",
            },
        });

        const lines = getRunResultLines(result).join("\n");
        expect(lines).toContain("Ascendant: brak");
        expect(lines).toContain("Upgrade'y: brak");
        expect(lines).toContain("Specjalizacja: brak");
        expect(lines).toContain("Souls: brak danych");
    });

    it.each([
        {
            reason: "gabriel-defeated" as const,
            outcome: "won" as const,
            id: "victory-replay",
            copy: "Powtórz ten seed",
        },
        {
            reason: "gate-destroyed" as const,
            outcome: "lost" as const,
            id: "protect-gate",
            copy: "wracaj wcześniej do Wrót",
        },
        {
            reason: "leviathan-destroyed" as const,
            outcome: "lost" as const,
            id: "protect-leviathan",
            copy: "opuszczaj telegrafowane strefy",
        },
    ])("wybiera deterministyczną wskazówkę $id", ({ reason, outcome, id, copy }) => {
        const result = createResult({ reason, outcome });

        expect(getRunResultTip(result)).toMatchObject({ id });
        expect(getRunResultTip(result).text).toContain(copy);
    });

    it("utrzymuje najdłuższy realny build w konserwatywnym budżecie wysokości wyniku", () => {
        const result = createResult({
            build: {
                level: 19,
                pathPoints: { gluttony: 6, abyss: 6, hellspawn: 6 },
                upgrades: availableUpgrades.map(({ id, name, maxRank }) => ({ id, name, rank: maxRank })),
            },
            souls: { produced: 99_999, collected: 88_888, remaining: 11_111, lost: 0 },
        });

        const lines = ["WROTA PIEKŁA UPADŁY", "", ...getRunResultLines(result)];
        const conservativeFontHeight = runResultLayout.detailsFontSize + 4;
        const conservativeHeight = lines.length * conservativeFontHeight
            + (lines.length - 1) * runResultLayout.detailsLineSpacing;

        expect(lines.every((line) => line.length <= runResultLayout.detailsMaximumCharactersPerLine)).toBe(true);
        expect(conservativeHeight).toBeLessThanOrEqual(runResultLayout.detailsAvailableHeight);
    });
});

function createResult(overrides: Partial<RunResult> = {}): RunResult {
    return {
        runId: 1,
        outcome: "lost",
        reason: "leviathan-destroyed",
        seed: 42,
        activeTimeMs: 60_000,
        leviathanHp: 0,
        gateHp: 300,
        enemiesDefeated: 4,
        build: { level: 2, pathPoints: { gluttony: 1, abyss: 0, hellspawn: 0 }, upgrades: [] },
        stats: { enemiesDefeated: 4, devouredEnemies: 0 },
        hp: { leviathan: { current: 0, max: 420 }, gate: { current: 300, max: 650 } },
        corruption: { finalCoverage: 0, maximumCoverage: 0, highestStage: "stain" },
        ...overrides,
    };
}
