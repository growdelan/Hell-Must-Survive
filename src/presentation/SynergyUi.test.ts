import { describe, expect, it } from "vitest";
import { formatSynergyFirstUse, resolveSynergyUseState, selectSynergyGuide } from "./SynergyUi";

describe("komunikacja użycia synergii", () => {
    it("nie wyświetla stałej instrukcji Paszczy Otchłani nad areną", () => {
        const counter = { id: "abyssal-maw" as const, activatedAtMs: 1, triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 };
        expect(selectSynergyGuide([counter], 0)).toBeUndefined();
        expect(selectSynergyGuide([counter], 60000)).toBeUndefined();
    });
    it("rozróżnia składanie, gotowość i rzeczywiste odpalenie", () => {
        expect(resolveSynergyUseState(false)).toEqual({ phase: "collecting", conditionsMet: 0, triggers: 0 });
        expect(resolveSynergyUseState(true, { activatedAtMs: 1000, conditionsMet: 2, triggers: 0,
            rejected: 2, damage: 0, wardAdded: 0, hatched: 0 })).toEqual({
            phase: "ready", conditionsMet: 2, triggers: 0,
        });
        expect(resolveSynergyUseState(true, { activatedAtMs: 1000, firstConditionAtMs: 2500,
            firstTriggerAtMs: 6500, conditionsMet: 3, triggers: 2, rejected: 1, damage: 10,
            wardAdded: 0, hatched: 0 })).toEqual({
            phase: "triggered", conditionsMet: 3, triggers: 2, firstTriggerDelayMs: 5500,
        });
    });

    it("nie udaje czasu przy braku proca i formatuje czas aktywny", () => {
        expect(formatSynergyFirstUse({ activatedAtMs: 1000, conditionsMet: 1, triggers: 0,
            rejected: 1, damage: 0, wardAdded: 0, hatched: 0 })).toBe("bez odpalenia");
        expect(formatSynergyFirstUse({ activatedAtMs: 1000, firstTriggerAtMs: 66_999, conditionsMet: 1,
            triggers: 1, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 })).toBe("pierwszy efekt po 01:05");
    });

    it("rotuje stabilnie tylko niewyzwolone synergie i zachowuje oba anchory", () => {
        const counters = [
            { id: "hunger-of-ruin" as const, activatedAtMs: 1, triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 },
            { id: "scorched-chains" as const, activatedAtMs: 2, triggers: 0, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 },
            { id: "bastion-feast" as const, activatedAtMs: 3, firstTriggerAtMs: 4, triggers: 1, rejected: 0, damage: 0, wardAdded: 0, hatched: 0 },
        ];
        expect(selectSynergyGuide(counters, 0)).toMatchObject({ id: "hunger-of-ruin", anchor: "leviathan" });
        expect(selectSynergyGuide(counters, 4999)?.id).toBe("hunger-of-ruin");
        expect(selectSynergyGuide(counters, 5000)).toMatchObject({ id: "scorched-chains", anchor: "gate" });
        expect(selectSynergyGuide(counters, 10_000)?.id).toBe("hunger-of-ruin");
        expect(selectSynergyGuide(counters.map(counter => ({ ...counter, firstTriggerAtMs: 5 })), 0)).toBeUndefined();
    });
});
