import { describe, expect, it } from "vitest";

import { resolveDevour } from "../progression/DevouringMaw";
import { resolveBeneathAllThings, resolveTentacleAttack } from "../progression/Abyss";
import { resolveEndlessMaw, resolveSecondMouth } from "../progression/Gluttony";
import { resolveInfernalSpines } from "../progression/Hellspawn";
import { corruptionChoicePayload } from "./CorruptionChoices";
import {
    getCrimsonRegeneration,
    getDirectAttackRangeMultiplier,
    resolveInfernalFireDamage,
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

    it("Crimson nalicza 0,4% maksymalnego HP/s tylko dla aktywnego bonusu", () => {
        expect(getCrimsonRegeneration(500, 2500, "crimson-dominion", "active")).toBe(5);
        expect(getCrimsonRegeneration(500, 2500, "crimson-dominion", "suppressed")).toBe(0);
        expect(getCrimsonRegeneration(500, 2500, "abyssal-dominion", "active")).toBe(0);
    });

    it("Abyssal rozszerza legalny dystans bezpośredniego ataku o 15% i jest tłumiony lokalnie", () => {
        const target = { id: 1, x: 150, y: 0, hp: 100, targetClass: "regular" as const };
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
        expect(resolveSecondMouth({ x: 0, y: 0 }, { x: 1, y: 0 }, [regular(1, -140)], 1)).toEqual([]);
        expect(resolveSecondMouth({ x: 0, y: 0 }, { x: 1, y: 0 }, [regular(1, -140)], 1, multiplier)).toHaveLength(1);
        expect(resolveEndlessMaw({ x: 0, y: 0 }, [regular(2, 280)])).toEqual([]);
        expect(resolveEndlessMaw({ x: 0, y: 0 }, [regular(2, 280)], multiplier)).toHaveLength(1);
        const ranks = { grasp: 1, manyArmed: 0, drag: 0, reach: 0, eyes: 0 };
        expect(resolveTentacleAttack({ x: 0, y: 0 }, [regular(3, 230)], ranks)).toEqual([]);
        expect(resolveTentacleAttack({ x: 0, y: 0 }, [regular(3, 230)], ranks, multiplier)).toHaveLength(1);
        expect(resolveBeneathAllThings({ x: 0, y: 0 }, [regular(4, 450)]).hits).toEqual([]);
        expect(resolveBeneathAllThings({ x: 0, y: 0 }, [regular(4, 450)], multiplier).hits).toHaveLength(1);
        expect(resolveInfernalSpines({ x: 0, y: 0 }, [regular(5, 140)], 1)).toEqual([]);
        expect(resolveInfernalSpines({ x: 0, y: 0 }, [regular(5, 140)], 1, multiplier)).toHaveLength(1);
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
