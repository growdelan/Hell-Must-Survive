import { describe, expect, it } from "vitest";

import {
    BrandOfRuinRuntime,
    BrandDamageSource,
    getBrandOfRuinProfile,
    isBrandOfRuinMarked,
    resolveBrandOfRuinDamage,
} from "./BrandOfRuin";

const gate = { x: 100, y: 100, width: 300, height: 300 };

describe("Brand of Ruin", () => {
    it("odczytuje kanoniczne profile rang", () => {
        expect(getBrandOfRuinProfile(1)).toMatchObject({ radius: 150, damageTakenMultiplier: 1.07 });
        expect(getBrandOfRuinProfile(2)).toMatchObject({ radius: 190, damageTakenMultiplier: 1.10 });
        expect(getBrandOfRuinProfile(3)).toEqual({
            radius: 230,
            damageTakenMultiplier: 1.13,
            explosionRawDamage: 24,
            explosionRadius: 60,
            procCooldownMs: 300,
        });
    });

    it("oznacza cel na granicy promienia, ale nie poza nią", () => {
        expect(isBrandOfRuinMarked(1, gate, { x: 400, y: 100 })).toBe(true);
        expect(isBrandOfRuinMarked(1, gate, { x: 400.01, y: 100 })).toBe(false);
        expect(isBrandOfRuinMarked(0, gate, gate)).toBe(false);
    });

    it("wzmacnia bezpośrednie, autonomiczne i Gate damage, także przeciw Gabrielowi", () => {
        const gabriel = { x: 100, y: 260 };
        for (const source of [
            BrandDamageSource.LeviathanDirect,
            BrandDamageSource.LeviathanAutonomous,
            BrandDamageSource.GateUpgrade,
        ]) {
            expect(resolveBrandOfRuinDamage(1, gate, gabriel, { damage: 100, source })).toBeCloseTo(107);
        }
    });

    it("stosuje Brand przed scalarem źródła bossa i pozostałymi mnożnikami", () => {
        expect(resolveBrandOfRuinDamage(1, gate, gate, {
            damage: 100,
            source: BrandDamageSource.LeviathanAutonomous,
            bossSourceScalar: 0.55,
            remainingDamageMultiplier: 0.8,
        })).toBeCloseTo(100 * 1.07 * 0.55 * 0.8);
    });

    it("wyklucza enemy environment, eksplozję Brand i cele poza promieniem", () => {
        expect(resolveBrandOfRuinDamage(3, gate, gate, {
            damage: 100,
            source: BrandDamageSource.EnemyEnvironment,
        })).toBe(100);
        expect(resolveBrandOfRuinDamage(3, gate, gate, {
            damage: 24,
            source: BrandDamageSource.GateUpgrade,
            sourceId: "gate_brand_explosion",
        })).toBe(24);
        expect(resolveBrandOfRuinDamage(3, gate, { x: 481, y: 100 }, {
            damage: 100,
            source: BrandDamageSource.LeviathanDirect,
        })).toBe(100);
    });

    it("tworzy jedną eksplozję 24/60 na 300 ms podczas masowego AoE kill", () => {
        const runtime = new BrandOfRuinRuntime();
        const targets = [
            { id: 3, x: 300, y: 100, hp: 10 },
            { id: 2, x: 270, y: 100, hp: 10 },
            { id: 4, x: 331, y: 100, hp: 10 },
        ];
        const first = runtime.tryExplode(1_000, 3, true, gate, { id: 1, x: 250, y: 100, hp: 0 }, undefined, targets);
        const capped = runtime.tryExplode(1_000, 3, true, gate, { id: 5, x: 260, y: 100, hp: 0 }, undefined, targets);
        const next = runtime.tryExplode(1_300, 3, true, gate, { id: 5, x: 260, y: 100, hp: 0 }, undefined, targets);

        expect(first).toMatchObject({ x: 250, y: 100, radius: 60 });
        expect(first?.hits.map((hit) => [hit.targetId, hit.damage, hit.sourceId])).toEqual([
            [2, 24, "gate_brand_explosion"],
            [3, 24, "gate_brand_explosion"],
        ]);
        expect(capped).toBeUndefined();
        expect(next).toBeDefined();
    });

    it("nie rekursuje, respektuje pauzę aktywnego czasu i reset", () => {
        const runtime = new BrandOfRuinRuntime();
        const death = { id: 1, x: 250, y: 100, hp: 0 };
        expect(runtime.tryExplode(500, 1, true, gate, death, undefined, [])).toBeDefined();
        expect(runtime.tryExplode(500, 1, true, gate, death, undefined, [])).toBeUndefined();
        expect(runtime.tryExplode(800, 1, true, gate, death, "gate_brand_explosion", [])).toBeUndefined();
        runtime.reset();
        expect(runtime.tryExplode(0, 1, true, gate, death, undefined, [])).toBeDefined();
    });
});
