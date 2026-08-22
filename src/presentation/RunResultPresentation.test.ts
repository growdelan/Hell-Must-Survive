import { describe, expect, it } from "vitest";

import type { RunResult } from "../run/RunSession";
import { getRunResultLines } from "./RunResultPresentation";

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
        } satisfies RunResult;

        expect(getRunResultLines(result).join("\n")).toContain("15:01");
        expect(getRunResultLines(result).join("\n")).toContain("Seed: 42");
        expect(getRunResultLines(result).join("\n")).toContain("Maw 2");
        expect(getRunResultLines(result).join("\n")).toContain("Pożarci: 5");
        expect(getRunResultLines(result).join("\n")).toContain("100/420");
        expect(getRunResultLines(result).join("\n")).toContain("200/650");
        expect(getRunResultLines(result).join("\n")).toContain("Corruption: 18.7%   •   Maksimum: 42.3%");
        expect(getRunResultLines(result).join("\n")).toContain("Infernal Growth   •   Specjalizacja: Infernal Brood");
    });
});
