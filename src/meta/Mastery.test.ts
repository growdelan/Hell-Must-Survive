import { describe, expect, it } from "vitest";

import { auraCosmeticByPath, getMasteryBadgeId } from "./Mastery";

describe("kosmetyka mistrzostwa", () => {
    it("używa stabilnych identyfikatorów zapisanych nagród", () => {
        expect(auraCosmeticByPath).toEqual({
            gluttony: "aura-gluttony",
            abyss: "aura-abyss",
            hellspawn: "aura-hellspawn",
        });
        expect(getMasteryBadgeId(6)).toBe("condemnation-6");
    });
});
