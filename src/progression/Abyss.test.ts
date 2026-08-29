import { describe, expect, it } from "vitest";

import {
    getTentacleProfile,
    getAbyssVisualProfile,
    resolveBeneathAllThings,
    resolveTentacleAttack,
    type AbyssRanks,
} from "./Abyss";

const fullRanks: AbyssRanks = { grasp: 3, manyArmed: 3, drag: 3, reach: 3, eyes: 3 };

describe("ścieżka Abyss", () => {
    it("każda grupa rang zwiększa właściwy profil ataku", () => {
        const base = getTentacleProfile({ grasp: 1, manyArmed: 0, drag: 0, reach: 0, eyes: 0 })!;
        const evolved = getTentacleProfile(fullRanks)!;

        expect(evolved.damage).toBeGreaterThan(base.damage);
        expect(evolved.cooldownMs).toBeLessThan(base.cooldownMs);
        expect(evolved.range).toBeGreaterThan(base.range);
        expect(evolved.tentacleCount).toBe(4);
        expect(evolved.independentTargetCount).toBe(4);
        expect(evolved.pullTargetCount).toBe(4);
        expect(base).toMatchObject({ damage: 36, cooldownMs: 1850 });
        expect(getTentacleProfile({ ...fullRanks, manyArmed: 0, eyes: 0 })).toMatchObject({ damage: 58, cooldownMs: 1350 });
        expect(getTentacleProfile({ ...fullRanks, manyArmed: 0 })).toMatchObject({ cooldownMs: 1067 });
    });

    it("rozdziela macki między cele i nie marnuje uderzeń na słaby cel", () => {
        const hits = resolveTentacleAttack({ x: 0, y: 0 }, [
            { id: 1, x: 30, y: 0, hp: 10, targetClass: "regular" },
            { id: 2, x: 50, y: 0, hp: 500, targetClass: "regular" },
            { id: 3, x: 70, y: 0, hp: 500, targetClass: "elite" },
            { id: 4, x: 90, y: 0, hp: 5000, targetClass: "boss" },
        ], fullRanks);

        expect(hits.map((hit) => hit.targetId)).toEqual([1, 2, 3, 4]);
        expect(hits.find((hit) => hit.targetId === 1)).toMatchObject({ damage: 10, strikeCount: 1 });
    });

    it("Many-Armed bez Eyes przenosi drugi cios ze zbyt słabego celu na pełny cel", () => {
        const ranks: AbyssRanks = { grasp: 3, manyArmed: 1, drag: 0, reach: 0, eyes: 0 };
        const hits = resolveTentacleAttack({ x: 0, y: 0 }, [
            { id: 1, x: 30, y: 0, hp: 45, targetClass: "regular" },
            { id: 2, x: 60, y: 0, hp: 100, targetClass: "regular" },
        ], ranks);

        expect(hits).toMatchObject([
            { targetId: 1, damage: 45, strikeCount: 1 },
            { targetId: 2, damage: 58, strikeCount: 1 },
        ]);
    });

    it("Many-Armed bez Eyes nie zużywa pełnego drugiego ciosu na ostatni 1 HP", () => {
        const ranks: AbyssRanks = { grasp: 3, manyArmed: 1, drag: 0, reach: 0, eyes: 0 };
        const hits = resolveTentacleAttack({ x: 0, y: 0 }, [
            { id: 1, x: 30, y: 0, hp: 65, targetClass: "regular" },
            { id: 2, x: 60, y: 0, hp: 100, targetClass: "regular" },
        ], ranks);

        expect(hits).toMatchObject([
            { targetId: 1, damage: 58, strikeCount: 1 },
            { targetId: 2, damage: 58, strikeCount: 1 },
        ]);
    });

    it("respektuje zasięg wyszukiwania i jego rozwój", () => {
        const target = [{ id: 1, x: 400, y: 0, hp: 100, targetClass: "regular" as const }];

        expect(resolveTentacleAttack({ x: 0, y: 0 }, target, { ...fullRanks, reach: 0 })).toEqual([]);
        expect(resolveTentacleAttack({ x: 0, y: 0 }, target, fullRanks)).toHaveLength(1);
    });

    it("przyciąga zwykły cel, słabiej elitę, a bossa tylko rani", () => {
        const hits = resolveTentacleAttack({ x: 0, y: 0 }, [
            { id: 1, x: 200, y: 0, hp: 500, targetClass: "regular" },
            { id: 2, x: 200, y: 0, hp: 500, targetClass: "elite" },
            { id: 3, x: 200, y: 0, hp: 5000, targetClass: "boss" },
        ], fullRanks);
        const regularPull = Math.hypot(hits[0]!.pull.x, hits[0]!.pull.y);
        const elitePull = Math.hypot(hits[1]!.pull.x, hits[1]!.pull.y);

        expect(regularPull).toBe(68);
        expect(elitePull).toBeCloseTo(20.4);
        expect(hits[2]).toMatchObject({ targetClass: "boss", damage: 58, pull: { x: 0, y: 0 } });

        const bossHits = resolveTentacleAttack({ x: 0, y: 0 }, [
            { id: 1, x: 30, y: 0, hp: 5000, targetClass: "boss" },
        ], { grasp: 3, manyArmed: 3, drag: 0, reach: 0, eyes: 0 });

        expect(bossHits).toHaveLength(1);
        expect(bossHits[0]).toMatchObject({ targetId: 1, strikeCount: 4 });
        expect(bossHits[0]!.damage).toBeCloseTo(127.6);
    });

    it("Beneath All Things wybiera gęstą grupę i respektuje odporność bossa", () => {
        const resolution = resolveBeneathAllThings({ x: 0, y: 0 }, [
            { id: 1, x: 300, y: 0, hp: 100, targetClass: "regular" },
            { id: 2, x: 340, y: 0, hp: 500, targetClass: "elite" },
            { id: 3, x: 360, y: 0, hp: 5000, targetClass: "boss" },
            { id: 4, x: -500, y: -500, hp: 100, targetClass: "regular" },
        ]);

        const hits = resolution.hits;
        expect(resolution.center).toEqual({ x: 300, y: 0 });
        expect(hits.map((hit) => hit.targetId)).toEqual([1, 2, 3]);
        expect(hits.find((hit) => hit.targetId === 1)).toMatchObject({ damage: 100 });
        expect(hits.find((hit) => hit.targetId === 2)).toMatchObject({ damage: 210 });
        expect(hits.find((hit) => hit.targetId === 3)).toMatchObject({ damage: 120, pull: { x: 0, y: 0 } });
        expect(Math.hypot(hits.find((hit) => hit.targetId === 2)!.pull.x, hits.find((hit) => hit.targetId === 2)!.pull.y))
            .toBeCloseTo(31.5);
    });

    it("progi transformacji zawsze tworzą macki nawet bez Grasp of the Abyss", () => {
        const dormant = getAbyssVisualProfile({
            graspRank: 0,
            armsRank: 0,
            reachRank: 3,
            eyesRank: 0,
            awakened: false,
            ascendant: false,
        });
        const awakened = getAbyssVisualProfile({
            graspRank: 0,
            armsRank: 0,
            reachRank: 3,
            eyesRank: 0,
            awakened: true,
            ascendant: false,
        });
        const ascendant = getAbyssVisualProfile({
            graspRank: 0,
            armsRank: 0,
            reachRank: 3,
            eyesRank: 0,
            awakened: false,
            ascendant: true,
        });

        expect(dormant.limbCount).toBe(0);
        expect(awakened.limbCount).toBeGreaterThanOrEqual(2);
        expect(ascendant.limbCount).toBeGreaterThanOrEqual(2);
        expect(ascendant.limbLength).toBeGreaterThan(awakened.limbLength);
        expect(ascendant.eyeCount).toBeGreaterThan(awakened.eyeCount);
    });
});
