import { describe, expect, it } from "vitest";

import {
    advanceDirectAttackCooldowns,
    directCorruptionAttackIds,
    type DirectAttackCooldowns,
} from "./CorruptionCooldowns";

describe("katalog bezpośrednich cooldownów Corruption", () => {
    it("przyspiesza upływ każdego aktywnego cooldownu dokładnie x1,2", () => {
        const cooldowns = Object.fromEntries(directCorruptionAttackIds.map((id) => [id, 1000])) as DirectAttackCooldowns;

        const advanced = advanceDirectAttackCooldowns(cooldowns, 100, true);

        expect(directCorruptionAttackIds).toEqual([
            "auto-attack", "devour", "second-mouth", "tentacles", "beneath-all-things", "infernal-spines",
        ]);
        expect(Object.values(advanced)).toEqual([880, 880, 880, 880, 880, 880]);
    });

    it("zmiana stanu wpływa na timer już w toku i nie tworzy mnożnika dla pomiotu", () => {
        const cooldowns = Object.fromEntries(directCorruptionAttackIds.map((id) => [id, 1000])) as DirectAttackCooldowns;
        const outside = advanceDirectAttackCooldowns(cooldowns, 100, false);
        const entered = advanceDirectAttackCooldowns(outside, 100, true);

        expect(entered["auto-attack"]).toBe(780);
        expect(directCorruptionAttackIds).not.toContain("brood-attack");
        expect(directCorruptionAttackIds).not.toContain("imp-attack");
    });
});
