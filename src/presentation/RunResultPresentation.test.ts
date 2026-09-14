import { describe, expect, it } from "vitest";

import { attachGateRunSummary, type RunResult } from "../run/RunSession";
import { availableUpgrades } from "../progression/Upgrades";
import { createDefaultRunMetaSelection, createRunMetaConfig } from "../meta/RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";
import {
    getGateRunResultLines,
    getRunResultLines,
    getRunResultDetailsFontSize,
    getRunBuildHighlight,
    getRunResultTip,
    getSettlementLines,
    getRunReportRows,
    runResultLayout,
} from "./RunResultPresentation";

describe("prezentacja wyniku runu", () => {
    it("wyróżnia najczęściej uruchamianą synergię z deterministycznym remisem", () => {
        const counter = { activatedAtMs: 0, triggers: 4, rejected: 0, damage: 10, wardAdded: 0, hatched: 0 };
        const result = createResult({ synergies: [
            { id: "scorched-chains", ...counter },
            { id: "hunger-of-ruin", ...counter },
        ] });

        expect(getRunBuildHighlight(result)).toBe("Najczęstsza synergia · Głód Ruiny · 4 odpaleń");
    });

    it("bez odpalenia synergii wyróżnia dominującą ścieżkę, a remis rozstrzyga pierwsze Awakens", () => {
        const result = createResult({
            build: {
                level: 9,
                pathPoints: { gluttony: 6, abyss: 6, hellspawn: 2 },
                firstAwakenedPath: "abyss",
                awakenedPaths: ["gluttony", "abyss"],
                upgrades: [],
            },
            synergies: [{ id: "living-artillery", activatedAtMs: 0, triggers: 0, rejected: 1,
                damage: 0, wardAdded: 0, hatched: 0 }],
        });

        expect(getRunBuildHighlight(result)).toBe("Dominująca ścieżka · Otchłań · 6 pkt");
    });

    it("oddziela etykiety od wartości bez rozbijania czasu ani gubienia bonusów", () => {
        expect(getRunReportRows([
            "Czas: 08:53   •   Seed: 2255969178",
            "Żar: baza 30   •   Pakty +4   •   Bonusy jednorazowe +50",
            "Wypłata: +84   •   Saldo: 120",
        ])).toEqual([
            { label: "Czas", value: "08:53" }, { label: "Seed", value: "2255969178" },
            { label: "Żar", value: "baza 30 • Pakty +4 • Bonusy jednorazowe +50" },
            { label: "Wypłata", value: "+84" }, { label: "Saldo", value: "120" },
        ]);
    });

    it("zachowuje ciąg dalszy długiego buildu i komunikaty bez etykiet", () => {
        expect(getRunReportRows([
            "Upgrade'y: Devouring Maw 3, Second Mouth 3",
            "  Feast of Flesh 3, Feeding Tentacles 2",
            "", "FORTYFIKACJE WRÓT", "Rangi: Soul Furnace III", "  Hellfire Moat I",
        ])).toEqual([
            { label: "Upgrade'y", value: "Devouring Maw 3, Second Mouth 3\nFeast of Flesh 3, Feeding Tentacles 2" },
            { value: "FORTYFIKACJE WRÓT" },
            { label: "Rangi", value: "Soul Furnace III\nHellfire Moat I" },
        ]);
    });

    it("oddziela dodaną osłonę synergii od absorpcji i bazowych obrażeń", () => {
        const gate = createEmptyGateSummary();
        const result = createResult({ gate, synergies: [{ id: "bastion-feast", triggers: 2, rejected: 0, damage: 36.5, wardAdded: 13, hatched: 0 }] });
        const lines = getGateRunResultLines(result).join("\n");
        expect(lines).toContain("Uczta Bastionu: 2 wyzwoleń");
        expect(lines).toContain("Obrażenia 36.5 • dodana osłona 13");
        expect(lines).not.toContain("Zarodniki Zagłady");
        expect(gate.damageBySource).toEqual({});
    });
    it("pokazuje dokładne rangi Paktów i Potępienie zakończonego runu", () => {
        const selection = {
            ...createDefaultRunMetaSelection(),
            pactRanks: { "broken-bastion": 1, "blood-price": 2, "unbroken-champion": 3 },
        } as const;
        const result = createResult({
            metaConfig: createRunMetaConfig(selection, createRunSeed(42, "replay"), () => "pact-result"),
        });

        expect(getRunResultLines(result)).toContain(
            "Pakty: Bastion 1 · Blood Price 2 · Champion 3   •   Potępienie: 6",
        );
    });

    it("pokazuje bazę, Pakty, bonusy, wypłatę i saldo Żaru", () => {
        const result = createResult({
            settlement: {
                status: "settled",
                receipt: {
                    eligible: true,
                    alreadySettled: false,
                    baseCheckpoint: "03:00",
                    baseEmber: 30,
                    activeCondemnation: 2,
                    rewardedCondemnation: 2,
                    pactBonus: 4,
                    firstTimeBonuses: [{ id: "first-formal-result", amount: 50 }],
                    totalAward: 84,
                    balance: 120,
                    newUnlocks: [],
                },
            },
        });

        expect(getSettlementLines(result)).toEqual([
            "Żar: baza 30   •   Pakty +4   •   Bonusy jednorazowe +50",
            "Wypłata: +84   •   Saldo: 120",
        ]);
    });

    it("pokazuje osobno duplikat, run deweloperski i błąd zapisu", () => {
        const receipt = {
            eligible: true,
            alreadySettled: true,
            baseCheckpoint: "none",
            baseEmber: 0,
            activeCondemnation: 0,
            rewardedCondemnation: 0,
            pactBonus: 0,
            firstTimeBonuses: [],
            totalAward: 0,
            balance: 75,
            newUnlocks: [],
        } as const;
        expect(getSettlementLines(createResult({ settlement: { status: "duplicate", receipt } }))[0])
            .toContain("już rozliczony");
        expect(getSettlementLines(createResult({ settlement: {
            status: "ineligible",
            receipt: { ...receipt, eligible: false, alreadySettled: false },
        } }))[0]).toContain("deweloperski");
        expect(getSettlementLines(createResult({ settlement: {
            status: "save-failed",
            receipt: { ...receipt, alreadySettled: false },
        } }))[0]).toContain("zapis nieudany");
    });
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
        expect(getGateRunResultLines(result)).toEqual([]);
    });

    it("pokazuje komplet lokalnych statystyk Wrót i toleruje nieosiągnięte momenty", () => {
        const result = createResult({
            gate: {
                upgrades: { hellfire_moat: 3, soul_furnace: 2, chains_of_damnation: 1 },
                damageBySource: { hellfire_moat: 123.25, chains_of_damnation: 8 },
                soulFurnaceHealing: 44.5,
                soulWardAbsorbed: 21,
                enemiesPulled: 7,
                enemiesKnockedBack: 4,
                enemiesDevoured: 2,
            },
        });

        const lines = getGateRunResultLines(result).join("\n");
        expect(lines).toContain("Hellfire Moat III");
        expect(lines).toContain("Soul Furnace 0");
        expect(lines).toContain("leczenie 44.5");
        expect(lines).toContain("absorpcja 21");
        expect(lines).toContain("pull 7");
        expect(lines).toContain("knockback 4");
        expect(lines).toContain("devour 2");
        expect(lines).toContain("Ascension 90%: nieosiągnięte");
        expect(lines).toContain("Gabriel nie wszedł");
    });

    it("formatuje czas Ascension i HP Wrót przy wejściu Gabriela", () => {
        const result = createResult({
            gate: {
                upgrades: { brand_of_ruin: 1 },
                damageBySource: { brand_of_ruin: 10 },
                soulFurnaceHealing: 0,
                soulWardAbsorbed: 0,
                enemiesPulled: 0,
                enemiesKnockedBack: 0,
                enemiesDevoured: 0,
                ascendedAtMs: 754_000,
                gateHpAtGabriel: 412.4,
            },
        });

        const lines = getGateRunResultLines(result).join("\n");
        expect(lines).toContain("Ascension 90%: 12:34");
        expect(lines).toContain("412.4/650 HP");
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
        const result = attachGateRunSummary(
            createResult({ reason, outcome }),
            createEmptyGateSummary(),
        );

        expect(getRunResultTip(result)).toMatchObject({ id });
        expect(getRunResultTip(result).text).toContain(copy);
        expect(getGateRunResultLines(result)).not.toEqual([]);
        expect(Object.isFrozen(result.gate)).toBe(true);
    });

    it("utrzymuje najdłuższy realny build w konserwatywnym budżecie wysokości wyniku", () => {
        const result = createResult({
            metaConfig: createRunMetaConfig({ ...createDefaultRunMetaSelection(),
                doctrine: { id: "holy-procession", revision: "doctrines-v3" },
                trial: { id: "T04", revision: "trials-v1" }, equippedTitle: "T05",
            }, createRunSeed(42, "replay")),
            build: {
                level: 19,
                pathPoints: { gluttony: 6, abyss: 6, hellspawn: 6 },
                upgrades: availableUpgrades.map(({ id, name, maxRank }) => ({ id, name, rank: maxRank })),
            },
            souls: { produced: 99_999, collected: 88_888, remaining: 11_111, lost: 0 },
            gate: createEmptyGateSummary(),
            settlement: {
                status: "settled",
                receipt: {
                    eligible: true,
                    alreadySettled: false,
                    baseCheckpoint: "victory",
                    baseEmber: 280,
                    activeCondemnation: 9,
                    rewardedCondemnation: 9,
                    pactBonus: 201,
                    firstTimeBonuses: [
                        { id: "first-formal-result", amount: 50 },
                        { id: "first-awakens-gluttony", amount: 50 },
                        { id: "first-ascendant-gluttony", amount: 80 },
                        { id: "first-victory", amount: 100 },
                    ],
                    totalAward: 761,
                    balance: 9_999,
                    newUnlocks: ["second-circle-entitlement", "crusade-doctrines"],
                    trial: { id: "T04", status: "reward", paths: ["gluttony", "abyss", "hellspawn"] },
                },
            },
        });

        const lines = ["WROTA PIEKŁA UPADŁY", "", ...getRunResultLines(result)];
        const conservativeFontHeight = getRunResultDetailsFontSize(result) + 4;
        const conservativeHeight = lines.length * conservativeFontHeight
            + (lines.length - 1) * runResultLayout.compactDetailsLineSpacing;

        expect(lines.every((line) => line.length <= runResultLayout.compactDetailsMaximumCharactersPerLine)).toBe(true);
        expect(conservativeHeight).toBeLessThanOrEqual(runResultLayout.detailsAvailableHeight);
        const settlementLines = getSettlementLines(result);
        expect(settlementLines).toContain("Odblokowano doktryny krucjaty — sprawdź Kuźnię");
        expect(getSettlementLines({ ...result, settlement: { ...result.settlement!, status: "save-failed" } }))
            .toEqual(["Żar: zapis nieudany — saldo bez zmian"]);
        const settlementHeight = settlementLines.length * (runResultLayout.settlementFontSize + 4)
            + (settlementLines.length - 1) * runResultLayout.settlementLineSpacing;
        expect(settlementHeight).toBeLessThanOrEqual(runResultLayout.settlementAvailableHeight);
        expect(runResultLayout.settlementY - settlementHeight / 2)
            .toBeGreaterThanOrEqual(runResultLayout.detailsCenterY + runResultLayout.detailsAvailableHeight / 2);
    });

    it("utrzymuje najdłuższe podsumowanie Wrót w osobnej kolumnie", () => {
        const result = createResult({
            gate: {
                upgrades: {
                    hellfire_moat: 3,
                    infernal_artillery: 3,
                    chains_of_damnation: 3,
                    soul_furnace: 3,
                },
                damageBySource: {
                    hellfire_moat: 99_999,
                    infernal_artillery: 99_999,
                    chains_of_damnation: 99_999,
                    soul_furnace: 0,
                },
                soulFurnaceHealing: 99_999,
                soulWardAbsorbed: 99_999,
                enemiesPulled: 999,
                enemiesKnockedBack: 999,
                enemiesDevoured: 999,
                ascendedAtMs: 899_999,
                gateHpAtGabriel: 650,
            },
        });
        const lines = getGateRunResultLines(result);
        const conservativeFontHeight = runResultLayout.detailsFontSize + 4;
        const conservativeHeight = lines.length * conservativeFontHeight
            + (lines.length - 1) * runResultLayout.detailsLineSpacing;

        expect(lines.every((line) => line.length <= runResultLayout.gateMaximumCharactersPerLine)).toBe(true);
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

function createEmptyGateSummary(): NonNullable<RunResult["gate"]> {
    return {
        upgrades: {},
        damageBySource: {},
        soulFurnaceHealing: 0,
        soulWardAbsorbed: 0,
        enemiesPulled: 0,
        enemiesKnockedBack: 0,
        enemiesDevoured: 0,
    };
}
