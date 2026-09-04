import { describe, expect, it } from "vitest";

import { auraCosmeticByPath, getAuraColor, getMasteryBadgeId } from "./Mastery";

describe("kosmetyka mistrzostwa", () => {
    it("używa stabilnych identyfikatorów i wyłącznie prezentacyjnych kolorów", () => {
        expect(auraCosmeticByPath).toEqual({
            gluttony: "aura-gluttony",
            abyss: "aura-abyss",
            hellspawn: "aura-hellspawn",
        });
        expect(getAuraColor("aura-abyss")).toBe(0x8754d9);
        expect(getAuraColor(undefined)).toBeUndefined();
        expect(getMasteryBadgeId(6)).toBe("condemnation-6");
    });
});
