import { describe, expect, it } from "vitest";

import { gateUpgradeIds, gateUpgrades, getGateUpgradeDefinition, isGateUpgradeId } from "./GateUpgrades";

describe("Gate Upgrades", () => {
    it("zawiera dokładnie dziewięć unikalnych, typowanych kart z rangami I-III", () => {
        expect(gateUpgrades.map((definition) => definition.id)).toEqual(gateUpgradeIds);
        expect(new Set(gateUpgrades.map((definition) => definition.id))).toHaveLength(9);
        expect(gateUpgrades.every((definition) => definition.ranks.map((rank) => rank.rank).join() === "1,2,3"))
            .toBe(true);
        expect(gateUpgrades.map(({ category }) => category)).toEqual([
            "damage", "damage", "control", "sustain", "damage", "control", "damage", "damage", "damage",
        ]);
        expect(isGateUpgradeId("soul_furnace")).toBe(true);
        expect(isGateUpgradeId("unknown")).toBe(false);
    });

    it("odwzorowuje wszystkie aktualne kanoniczne wartości rang", () => {
        expect(gateUpgrades.map((definition) => definition.ranks.map((rank) => rank.parameters))).toEqual([
            [
                { radius: 90, rawDamagePerSecond: 12, tickMs: 500, burnDurationMs: 0, burnDamageMultiplier: 0 },
                { radius: 105, rawDamagePerSecond: 20, tickMs: 500, burnDurationMs: 0, burnDamageMultiplier: 0 },
                { radius: 120, rawDamagePerSecond: 30, tickMs: 500, burnDurationMs: 2000, burnDamageMultiplier: 0.5 },
            ],
            [
                { cooldownMs: 4500, range: 420, directRawDamage: 55, splashRawDamage: 30, splashRadius: 70 },
                { cooldownMs: 4000, range: 440, directRawDamage: 70, splashRawDamage: 40, splashRadius: 80 },
                { cooldownMs: 3500, range: 460, directRawDamage: 90, splashRawDamage: 50, splashRadius: 90 },
            ],
            [
                { cooldownMs: 7500, maxTargets: 1, radius: 260, rawDamage: 16, regularPullPx: 90, elitePullPx: 20 },
                { cooldownMs: 6500, maxTargets: 2, radius: 280, rawDamage: 22, regularPullPx: 110, elitePullPx: 30 },
                { cooldownMs: 5500, maxTargets: 3, radius: 300, rawDamage: 30, regularPullPx: 130, elitePullPx: 40 },
            ],
            [
                { radius: 220, healMaxHpRatio: 0.0025, throttleMs: 800, soulWardMaxHpRatio: 0, soulWardDecayDelayMs: 4000, soulWardDecayMaxHpRatioPerSecond: 0.015 },
                { radius: 260, healMaxHpRatio: 0.0035, throttleMs: 700, soulWardMaxHpRatio: 0, soulWardDecayDelayMs: 4000, soulWardDecayMaxHpRatioPerSecond: 0.015 },
                { radius: 300, healMaxHpRatio: 0.005, throttleMs: 600, soulWardMaxHpRatio: 0.06, soulWardDecayDelayMs: 4000, soulWardDecayMaxHpRatioPerSecond: 0.015 },
            ],
            [
                { attackerCooldownMs: 750, directRawDamage: 12, splashRawDamage: 0, splashRadius: 0 },
                { attackerCooldownMs: 750, directRawDamage: 20, splashRawDamage: 10, splashRadius: 45 },
                { attackerCooldownMs: 750, directRawDamage: 30, splashRawDamage: 18, splashRadius: 60 },
            ],
            [
                { cooldownMs: 14000, radius: 70, rawDamage: 20, regularKnockbackPx: 85, eliteKnockbackPx: 20 },
                { cooldownMs: 12000, radius: 100, rawDamage: 35, regularKnockbackPx: 105, eliteKnockbackPx: 30 },
                { cooldownMs: 10000, radius: 130, rawDamage: 50, regularKnockbackPx: 125, eliteKnockbackPx: 40 },
            ],
            [
                { hellwatcherCount: 1, range: 320, cooldownMs: 1400, rawDamage: 18, additionalPierceTargets: 0, pierceDamageMultiplier: 0 },
                { hellwatcherCount: 1, range: 350, cooldownMs: 1200, rawDamage: 22, additionalPierceTargets: 1, pierceDamageMultiplier: 0.55 },
                { hellwatcherCount: 2, range: 360, cooldownMs: 1250, rawDamage: 22, additionalPierceTargets: 0, pierceDamageMultiplier: 0 },
            ],
            [
                { cooldownMs: 18000, range: 140, telegraphMs: 650, maxRegularDevours: 1, eliteRawDamage: 55, gabrielRawDamage: 60 },
                { cooldownMs: 15000, range: 170, telegraphMs: 650, maxRegularDevours: 1, eliteRawDamage: 75, gabrielRawDamage: 80 },
                { cooldownMs: 12000, range: 200, telegraphMs: 650, maxRegularDevours: 2, eliteRawDamage: 100, gabrielRawDamage: 100 },
            ],
            [
                { radius: 150, damageTakenMultiplier: 1.07 },
                { radius: 190, damageTakenMultiplier: 1.10 },
                { radius: 230, damageTakenMultiplier: 1.13 },
            ],
        ]);
    });

    it("odwzorowuje wszystkie kanoniczne parametry Ascended", () => {
        expect(gateUpgrades.map((definition) => definition.ascended.parameters)).toEqual([
            { radius: 145, rawDamagePerSecond: 38, burnDurationMs: 3000, burnDamageMultiplier: 0.6 },
            { projectileCount: 2, secondaryDamageMultiplier: 0.7 },
            { regularSpeedMultiplier: 0.75, eliteSpeedMultiplier: 0.9, slowDurationMs: 1500 },
            { soulWardMaxHpRatio: 0.10, soulWardDecayDelayMs: 5000 },
            { burnRawDamagePerSecond: 10, burnDurationMs: 2000 },
            { cooldownMultiplier: 0.8, radiusBonus: 20, rawDamageBonus: 15 },
            { splashRawDamage: 12, splashRadius: 45 },
            { tarDurationMs: 2500, tarRadius: 90, regularSpeedMultiplier: 0.78, eliteSpeedMultiplier: 0.9 },
            { explosionRawDamage: 24, explosionRadius: 60, procCooldownMs: 300 },
        ]);
    });

    it("jest głęboko niemutowalnym, pojedynczym źródłem danych", () => {
        const definition = getGateUpgradeDefinition("hellfire_moat");

        expect(Object.isFrozen(gateUpgrades)).toBe(true);
        expect(Object.isFrozen(definition)).toBe(true);
        expect(Object.isFrozen(definition.ranks)).toBe(true);
        expect(Object.isFrozen(definition.ranks[0].parameters)).toBe(true);
        expect(Object.isFrozen(definition.ascended.parameters)).toBe(true);
        expect(definition.ranks[0].parameters.radius).toBe(90);

        if (false) {
            // @ts-expect-error Katalog nie może udostępniać mutujących metod tablicy.
            gateUpgrades.push(definition);
            // @ts-expect-error Pola definicji pozostają readonly także przed uruchomieniem kodu.
            gateUpgrades[0].name = "Changed";
            // @ts-expect-error Krotka rang nie może być rozszerzana.
            gateUpgrades[0].ranks.push(definition.ranks[0]);
        }
    });
});
