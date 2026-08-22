import { describe, expect, it } from "vitest";

import { playtestBalanceProfile, scaleIncomingDamage } from "./BalanceProfile";

describe("profil balansu wewnętrznego playtestu", () => {
    it("skaluje rzeczywiste obrażenia bez tworzenia odporności", () => {
        expect(scaleIncomingDamage(100, playtestBalanceProfile.incomingLeviathanDamageMultiplier)).toBeCloseTo(16);
        expect(scaleIncomingDamage(100, playtestBalanceProfile.incomingGateDamageMultiplier)).toBeCloseTo(22);
        expect(scaleIncomingDamage(100, 0)).toBe(0);
        expect(scaleIncomingDamage(100, 2)).toBe(100);
    });

    it("pozostawia oba mnożniki dodatnie i mniejsze od jedności", () => {
        expect(playtestBalanceProfile.incomingLeviathanDamageMultiplier).toBeGreaterThan(0);
        expect(playtestBalanceProfile.incomingLeviathanDamageMultiplier).toBeLessThan(1);
        expect(playtestBalanceProfile.incomingGateDamageMultiplier).toBeGreaterThan(0);
        expect(playtestBalanceProfile.incomingGateDamageMultiplier).toBeLessThan(1);
    });
});
