import { describe, expect, it } from "vitest";

import {
    getDevelopmentScenarioEvidencePolicy,
    playtestScenarios,
    resolveDevelopmentRunPolicy,
    resolveDevelopmentScenario,
    resolveDevelopmentScenarioMode,
} from "./PlaytestScenarios";

describe("macierz przyspieszonych scenariuszy playtestowych", () => {
    it("obejmuje trzy czyste i trzy hybrydowe buildy startujące przed bossem", () => {
        const scenarios = Object.values(playtestScenarios);

        expect(scenarios).toHaveLength(6);
        expect(scenarios.filter((scenario) => scenario.expectedPaths.length === 1)).toHaveLength(3);
        expect(scenarios.filter((scenario) => scenario.expectedPaths.length === 2)).toHaveLength(3);
        expect(scenarios.every((scenario) => scenario.startingActiveTimeMs >= 839_000)).toBe(true);
        expect(scenarios.every((scenario) => Object.keys(scenario.initialUpgradeRanks).length >= 5)).toBe(true);
    });

    it("nie udostępnia presetów w buildzie produkcyjnym", () => {
        expect(resolveDevelopmentScenario(false, "?playtestScenario=pure-abyss")).toBeUndefined();
        expect(resolveDevelopmentScenario(true, "?playtestScenario=pure-abyss")).toBe(playtestScenarios["pure-abyss"]);
        expect(resolveDevelopmentScenario(true, "?playtestScenario=unknown")).toBeUndefined();
    });

    it("nie pozwala trybowi walidacji włączyć ochrony ani wymuszonego zabicia bossa", () => {
        const validation = resolveDevelopmentScenarioMode(
            true,
            "?playtestScenario=pure-abyss&protectRun=1&autoCompleteScenario=1",
        );
        const navigation = resolveDevelopmentScenarioMode(
            true,
            "?playtestScenario=pure-abyss&navigationSmoke=1",
        );

        expect(validation).toMatchObject({ kind: "validation", protectsRun: false, forcesBossDefeat: false });
        expect(navigation).toMatchObject({ kind: "navigation", protectsRun: true, forcesBossDefeat: true });
        expect(resolveDevelopmentScenarioMode(false, "?playtestScenario=pure-abyss&navigationSmoke=1")).toBeUndefined();
    });

    it("utrzymuje produkcyjne bazowe HP i brak cheatów w walidacji scenariusza i normalnego runu", () => {
        const scenario = resolveDevelopmentRunPolicy(
            true,
            "?playtestScenario=pure-abyss&protectRun=1&autoCompleteScenario=1&leviathanHp=9999&gateHp=9999",
        );
        const normal = resolveDevelopmentRunPolicy(
            true,
            "?normalValidation=1&protectRun=1&normalRun=1&leviathanHp=9999&gateHp=9999",
        );

        expect(scenario).toEqual({
            kind: "scenario-validation", leviathanMaxHp: 420, gateMaxHp: 650,
            protectsRun: false, forcesBossDefeat: false,
        });
        expect(normal).toEqual({
            kind: "normal-validation", leviathanMaxHp: 420, gateMaxHp: 650,
            protectsRun: false, forcesBossDefeat: false,
        });
        expect(resolveDevelopmentRunPolicy(false, "?normalValidation=1")).toBeUndefined();
    });

    it("raportuje antycamping jako walidację z możliwą porażką i liczonymi obrażeniami", () => {
        const antiCamping = resolveDevelopmentScenarioMode(
            true,
            "?playtestScenario=pure-gluttony&antiCamping=1",
        )!;
        const navigation = resolveDevelopmentScenarioMode(
            true,
            "?playtestScenario=pure-gluttony&navigationSmoke=1",
        )!;

        expect(getDevelopmentScenarioEvidencePolicy(antiCamping)).toEqual({
            validationKind: "anti-camping-validation",
            countsIncomingDamage: true,
            lossRemainedPossible: true,
        });
        expect(getDevelopmentScenarioEvidencePolicy(navigation)).toEqual({
            validationKind: "navigation-harness",
            countsIncomingDamage: false,
            lossRemainedPossible: false,
        });
    });
});
