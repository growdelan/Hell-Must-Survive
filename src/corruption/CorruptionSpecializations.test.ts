import { describe, expect, it } from "vitest";

import { resolveDevour } from "../progression/DevouringMaw";
import { resolveBeneathAllThings, resolveTentacleAttack } from "../progression/Abyss";
import { resolveEndlessMaw, resolveSecondMouth } from "../progression/Gluttony";
import { resolveInfernalSpines } from "../progression/Hellspawn";
import { corruptionChoicePayload } from "./CorruptionChoices";
import {
    getAbyssalEnemySpeedMultiplier,
    getCrimsonRegeneration,
    getCrimsonLeviathanDamageMultiplier,
    getCrimsonStainRadiusMultiplier,
    getDirectAttackRangeMultiplier,
    resolveCrimsonDeathHealing,
    resolveInfernalFireDamage,
    shouldSpawnInfernalImp,
} from "./CorruptionSpecializations";

describe("specjalizacje Corruption przy Blood Soil", () => {
    it("publikuje dokładnie trzy zawsze legalne opcje bez akcji dodatkowych", () => {
        expect(corruptionChoicePayload.options.map((option) => option.id)).toEqual([
            "crimson-dominion",
            "abyssal-dominion",
            "infernal-brood",
        ]);
        expect(Object.keys(corruptionChoicePayload)).toEqual(["options"]);
    });

    it("Crimson nalicza 0,3% maksymalnego HP/s tylko dla aktywnego bonusu", () => {
        expect(getCrimsonRegeneration(500, 2_000, "crimson-dominion", "active")).toBe(3);
        expect(getCrimsonRegeneration(500, 2500, "crimson-dominion", "suppressed")).toBe(0);
        expect(getCrimsonRegeneration(500, 2500, "abyssal-dominion", "active")).toBe(0);
    });

    it("Abyssal rozszerza legalny dystans bezpośredniego ataku o 15% i jest tłumiony lokalnie", () => {
        const target = { id: 1, x: 170, y: 0, hp: 100, targetClass: "regular" as const };
        expect(resolveDevour({ x: 0, y: 0 }, { x: 1, y: 0 }, [target], 1)).toEqual([]);
        const multiplier = getDirectAttackRangeMultiplier("abyssal-dominion", "active");
        expect(multiplier).toBe(1.15);
        expect(resolveDevour({ x: 0, y: 0 }, { x: 1, y: 0 }, [target], 1, multiplier)).toHaveLength(1);
        expect(getDirectAttackRangeMultiplier("abyssal-dominion", "suppressed")).toBe(1);
    });

    it("Abyssal obejmuje pozostały katalog bezpośrednich ataków", () => {
        const multiplier = getDirectAttackRangeMultiplier("abyssal-dominion", "active");
        const regular = (id: number, x: number) => ({
            id,
            x,
            y: 0,
            hp: 100,
            targetClass: "regular" as const,
        });
        expect(resolveSecondMouth({ x: 0, y: 0 }, { x: 1, y: 0 }, [regular(1, -160)], 1)).toEqual([]);
        expect(resolveSecondMouth({ x: 0, y: 0 }, { x: 1, y: 0 }, [regular(1, -160)], 1, multiplier)).toHaveLength(1);
        expect(resolveEndlessMaw({ x: 0, y: 0 }, [regular(2, 280)])).toEqual([]);
        expect(resolveEndlessMaw({ x: 0, y: 0 }, [regular(2, 280)], multiplier)).toHaveLength(1);
        const ranks = { grasp: 1, manyArmed: 0, drag: 0, reach: 0, eyes: 0 };
        expect(resolveTentacleAttack({ x: 0, y: 0 }, [regular(3, 230)], ranks)).toEqual([]);
        expect(resolveTentacleAttack({ x: 0, y: 0 }, [regular(3, 230)], ranks, multiplier)).toHaveLength(1);
        expect(resolveBeneathAllThings({ x: 0, y: 0 }, [regular(4, 450)]).hits).toEqual([]);
        expect(resolveBeneathAllThings({ x: 0, y: 0 }, [regular(4, 450)], multiplier).hits).toHaveLength(1);
        expect(resolveInfernalSpines({ x: 0, y: 0 }, [regular(5, 160)], 1)).toEqual([]);
        expect(resolveInfernalSpines({ x: 0, y: 0 }, [regular(5, 160)], 1, multiplier)).toHaveLength(1);
    });

    it("Infernal zadaje 6 surowych obrażeń/s wyłącznie legalnym aktywnym celom", () => {
        const targets = [
            { id: 1, x: 10, y: 0, hp: 20 },
            { id: 2, x: 20, y: 0, hp: 20 },
        ];
        expect(resolveInfernalFireDamage(
            targets,
            500,
            "infernal-brood",
            (point) => point.x === 10,
        )).toEqual([{ targetId: 1, damage: 3 }]);
        expect(resolveInfernalFireDamage(targets, 1000, "crimson-dominion", () => true)).toEqual([]);
    });
});

describe("specjalizacje Corruption przy Living Hell", () => {
    it("Crimson zwiększa powierzchnię o 30% i leczy 0,35% najwyżej raz na 750 ms", () => {
        const radiusMultiplier = getCrimsonStainRadiusMultiplier("crimson-dominion", "living-hell", true);
        expect(radiusMultiplier ** 2).toBeCloseTo(1.30);
        expect(getCrimsonStainRadiusMultiplier("crimson-dominion", "living-hell", false)).toBe(1);
        expect(resolveCrimsonDeathHealing(2_000, 2_000, 1_250, "crimson-dominion", "living-hell", true)).toBe(7);
        expect(resolveCrimsonDeathHealing(2_000, 2_000, 1_251, "crimson-dominion", "living-hell", true)).toBe(0);
        expect(resolveCrimsonDeathHealing(600, 2_000, 1_000, "crimson-dominion", "living-hell", false)).toBe(0);
    });

    it("Abyssal spowalnia zwykłych o 12%, elity o 6%, a Gabriel pozostaje odporny", () => {
        expect(getAbyssalEnemySpeedMultiplier("regular", "abyssal-dominion", "living-hell", true)).toBe(0.88);
        expect(getAbyssalEnemySpeedMultiplier("elite", "abyssal-dominion", "living-hell", true)).toBe(0.94);
        expect(getAbyssalEnemySpeedMultiplier("boss", "abyssal-dominion", "living-hell", true)).toBe(1);
        expect(getAbyssalEnemySpeedMultiplier("regular", "abyssal-dominion", "living-hell", false)).toBe(1);
    });

    it("Infernal Brood używa progu 15%, Exorcism i provenance blokują proc", () => {
        expect(shouldSpawnInfernalImp(0.149, "infernal-brood", "living-hell", true, false)).toBe(true);
        expect(shouldSpawnInfernalImp(0.15, "infernal-brood", "living-hell", true, false)).toBe(false);
        expect(shouldSpawnInfernalImp(0.01, "infernal-brood", "living-hell", false, false)).toBe(false);
        expect(shouldSpawnInfernalImp(0.01, "infernal-brood", "living-hell", true, true)).toBe(false);
    });
});

describe("specjalizacje Corruption przy Infernal Growth", () => {
    it("Crimson redukuje wyłącznie aktywne obrażenia Lewiatana od progu 40%", () => {
        expect(getCrimsonLeviathanDamageMultiplier("crimson-dominion", "living-hell", "active")).toBe(1);
        expect(getCrimsonLeviathanDamageMultiplier("crimson-dominion", "infernal-growth", "active")).toBe(0.88);
        expect(getCrimsonLeviathanDamageMultiplier("crimson-dominion", "infernal-growth", "suppressed")).toBe(1);
        expect(getCrimsonLeviathanDamageMultiplier("abyssal-dominion", "infernal-growth", "active")).toBe(1);
    });
});

describe("specjalizacje Corruption przy Hell Claims All", () => {
    it("Crimson używa dokładnych finałowych wartości i nadal podlega tłumieniu", () => {
        expect(getCrimsonRegeneration(500, 1_000, "crimson-dominion", "active", "hell-claims-all")).toBe(2.5);
        expect(getCrimsonRegeneration(500, 1_000, "crimson-dominion", "suppressed", "hell-claims-all")).toBe(0);
        expect(getCrimsonStainRadiusMultiplier("crimson-dominion", "hell-claims-all", true) ** 2).toBeCloseTo(1.55);
        expect(resolveCrimsonDeathHealing(
            600, 2_000, 1_000, "crimson-dominion", "hell-claims-all", true,
        )).toBe(3.6);
        expect(getCrimsonLeviathanDamageMultiplier(
            "crimson-dominion", "hell-claims-all", "active",
        )).toBe(0.78);
        expect(getCrimsonLeviathanDamageMultiplier(
            "crimson-dominion", "hell-claims-all", "suppressed",
        )).toBe(1);
    });

    it("Abyssal używa +30% zasięgu i mnożników prędkości 0,80/0,90 bez wpływu na bossa", () => {
        expect(getDirectAttackRangeMultiplier(
            "abyssal-dominion", "active", "hell-claims-all",
        )).toBe(1.3);
        expect(getDirectAttackRangeMultiplier(
            "abyssal-dominion", "suppressed", "hell-claims-all",
        )).toBe(1);
        expect(getAbyssalEnemySpeedMultiplier(
            "regular", "abyssal-dominion", "hell-claims-all", true,
        )).toBe(0.80);
        expect(getAbyssalEnemySpeedMultiplier(
            "elite", "abyssal-dominion", "hell-claims-all", true,
        )).toBe(0.90);
        expect(getAbyssalEnemySpeedMultiplier(
            "boss", "abyssal-dominion", "hell-claims-all", true,
        )).toBe(1);
    });

    it("Infernal używa ognia 12/s i szansy Impa 30% bez wtórnych proców", () => {
        expect(resolveInfernalFireDamage(
            [{ id: 1, x: 0, y: 0, hp: 20 }],
            500,
            "infernal-brood",
            () => true,
            "hell-claims-all",
        )).toEqual([{ targetId: 1, damage: 6 }]);
        expect(shouldSpawnInfernalImp(
            0.299, "infernal-brood", "hell-claims-all", true, false,
        )).toBe(true);
        expect(shouldSpawnInfernalImp(
            0.3, "infernal-brood", "hell-claims-all", true, false,
        )).toBe(false);
        expect(shouldSpawnInfernalImp(
            0.1, "infernal-brood", "hell-claims-all", true, true,
        )).toBe(false);
    });
});
