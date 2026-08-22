import { describe, expect, it } from "vitest";

import {
    advanceDirectAttackCooldowns,
    directCorruptionAttackIds,
    type DirectAttackCooldowns,
} from "./CorruptionCooldowns";
import { RunSession } from "../run/RunSession";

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

    it("po Hell Claims All używa globalnie tego samego x1,2 i nadal wyłącza je Exorcism", () => {
        const session = new RunSession();
        const cooldowns = Object.fromEntries(directCorruptionAttackIds.map((id) => [id, 1000])) as DirectAttackCooldowns;
        session.updateCorruption(0.7, "inactive");
        const global = advanceDirectAttackCooldowns(
            cooldowns,
            100,
            session.getSnapshot().corruption.bonusState === "active",
        );
        session.updateCorruption(0.7, "suppressed");
        const suppressed = advanceDirectAttackCooldowns(
            cooldowns,
            100,
            session.getSnapshot().corruption.bonusState === "active",
        );

        expect(session.getSnapshot().corruption.bonusState).toBe("suppressed");
        expect(Object.values(global)).toEqual([880, 880, 880, 880, 880, 880]);
        expect(Object.values(suppressed)).toEqual([900, 900, 900, 900, 900, 900]);
    });
});
