import { describe, expect, it } from "vitest";

import {
    gateDestroyedPresentationMs,
    getGatePresentationIntensity,
    getGateDamagePresentation,
    getGateShowcaseSteps,
    getGateShowcaseUpgrades,
    getGateVfxPlan,
    shouldDelayGateDestroyedPresentation,
} from "./GatePresentation";

describe("prezentacja Gate Fortifications", () => {
    it("obejmuje dziewięć fortyfikacji w showcase M100-M103 bez duplikatów", () => {
        const upgrades = [
            ...getGateShowcaseUpgrades("gate-fire"),
            ...getGateShowcaseUpgrades("gate-artillery"),
            ...getGateShowcaseUpgrades("gate-sustain"),
            ...getGateShowcaseUpgrades("gate-maw-brand"),
        ];

        expect(upgrades).toHaveLength(9);
        expect(new Set(upgrades).size).toBe(9);
        expect(getGateShowcaseSteps("gate-maw-brand")).toContain("gate-destroyed");
    });

    it("zwiększa intensywność wraz z rangą i daje osobny wariant Ascended", () => {
        expect(getGatePresentationIntensity(1, false)).toBe(1);
        expect(getGatePresentationIntensity(3, false)).toBe(3);
        expect(getGatePresentationIntensity(3, true)).toBe(4);

        const rankOne = getGateVfxPlan("infernal-pulse", 1, false);
        const rankThree = getGateVfxPlan("infernal-pulse", 3, false);
        const ascended = getGateVfxPlan("infernal-pulse", 3, true);
        expect(rankThree.endScale).toBeGreaterThan(rankOne.endScale);
        expect(ascended.alpha).toBeGreaterThan(rankThree.alpha);
        expect(ascended.textureKey).toBe(rankThree.textureKey);
        expect(rankThree.depth).toBe(1.85);
    });

    it("pokazuje Ascension tylko dla showcase jawnie uruchomionego jako Ascended", () => {
        expect(getGateShowcaseSteps("gate-sustain")).not.toContain("gate-ascension");
        expect(getGateShowcaseSteps("gate-sustain", true)).toContain("gate-ascension");
    });

    it("opóźnia wynik po zniszczeniu Wrót tylko na czas rasterowej reakcji", () => {
        expect(gateDestroyedPresentationMs).toBe(700);
        expect(shouldDelayGateDestroyedPresentation("gate-destroyed", false, false)).toBe(true);
        expect(shouldDelayGateDestroyedPresentation("gate-destroyed", true, false)).toBe(false);
        expect(shouldDelayGateDestroyedPresentation("gate-destroyed", false, true)).toBe(false);
        expect(shouldDelayGateDestroyedPresentation("leviathan-destroyed", false, false)).toBe(false);
    });

    it("ogranicza nieprawidłową rangę do kontraktu I-III", () => {
        expect(getGatePresentationIntensity(Number.NaN, false)).toBe(1);
        expect(getGatePresentationIntensity(0, false)).toBe(1);
        expect(getGatePresentationIntensity(9, false)).toBe(3);
    });

    it("mapuje każde źródło obrażeń fortyfikacji na rozpoznawalny VFX", () => {
        const sources = [
            "gate_moat", "gate_artillery", "gate_chains", "gate_retaliation", "gate_pulse",
            "gate_battlements", "gate_maw", "gate_brand_explosion",
        ] as const;
        expect(sources.map((sourceId) => getGateDamagePresentation(sourceId)?.variant)).not.toContain(undefined);
        expect(getGateDamagePresentation("gate_brand_amplification")).toBeUndefined();
    });
});
