import { describe, expect, it } from "vitest";
import { BrandingTongue, selectManualOrgan } from "./BrandingTongue";
import { BrandDamageSource, resolveBrandOfRuinDamage } from "../combat/BrandOfRuin";
const p = { x: 500, y: 500 };
const targets = Array.from({ length: 6 }, (_, id) => ({ ...p, id, hp: 100, isElite: false, isBoss: id === 0 }));
describe("Język Piętna", () => {
    it.each([1, 2, 3] as const)("ranga %s ogranicza piętna, nie kumuluje Brand i zamraża TTL w pauzie", rank => {
        const tongue = new BrandingTongue();
        expect(tongue.strike(rank, p, p, true, targets)).toBe(true);
        expect(tongue.snapshot.targets).toHaveLength(rank + 1);
        expect(tongue.strike(rank, p, p, true, targets)).toBe(false);
        const hit = { damage: 100, source: BrandDamageSource.GateUpgrade, transferredMark: tongue.has(0) };
        const gate = { ...p, width: 100, height: 100 };
        expect(resolveBrandOfRuinDamage(rank, gate, p, hit)).toBeCloseTo(100 * [1.07, 1.1, 1.13][rank - 1]!);
        expect(resolveBrandOfRuinDamage(rank, gate, { x: 999, y: 999 }, hit)).toBeCloseTo(100 * [1.07, 1.1, 1.13][rank - 1]!);
        expect(resolveBrandOfRuinDamage(rank, gate, p, { ...hit, source: BrandDamageSource.CorruptionEnvironment })).toBe(100);
        tongue.advance(50000, false, rank, targets); expect(tongue.has(0)).toBe(true);
        tongue.advance(3999 + rank * 2000, true, rank, targets); expect(tongue.has(0)).toBe(true);
        tongue.advance(1, true, rank, targets); expect(tongue.has(0)).toBe(false);
    });
    it("nie zużywa pustego ataku i czyści śmierci/reset; cel może odejść poza zasięg", () => {
        const tongue = new BrandingTongue();
        expect(tongue.strike(1, p, p, true, [])).toBe(false);
        expect(tongue.strike(1, p, p, false, targets)).toBe(false);
        expect(tongue.strike(1, { x: 651, y: 500 }, p, true, targets)).toBe(false);
        expect(tongue.snapshot.cooldownMs).toBe(0);
        tongue.strike(1, p, p, true, targets);
        tongue.advance(1, true, 1, [{ ...targets[0]!, x: 1500 }]);
        expect(tongue.has(0)).toBe(true); expect(tongue.has(1)).toBe(false);
        tongue.reset(); expect(tongue.has(0)).toBe(false);
    });
    it("F wybiera jeden najbliższy połączony organ, nie drugi gotowy", () => {
        expect(selectManualOrgan(p, [{ type: "bile", position: p, available: true },
            { type: "tongue", position: { x: 510, y: 500 }, available: true }])).toBe("bile");
        expect(selectManualOrgan(p, [{ type: "bile", position: p, available: false },
            { type: "tongue", position: { x: 510, y: 500 }, available: true }])).toBe("tongue");
        expect(selectManualOrgan(p, [{ type: "tongue", position: { x: 651, y: 500 }, available: true }])).toBeUndefined();
    });
});
