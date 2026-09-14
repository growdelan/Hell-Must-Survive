import { describe, expect, it } from "vitest";
import { anatomyAnimationFrame, createRunResultAnatomySnapshot, resolveLeviathanAnatomy } from "./LeviathanAnatomy";
import { availableUpgrades } from "../progression/Upgrades";
import type { RunResult } from "../run/RunSession";

describe("Leviathan anatomy", () => {
    it("keeps the first awakened core until Ascendant takes over", () => {
        expect(resolveLeviathanAnatomy({ firstAwakenedPath: "abyss" }).core).toBe("abyss");
        expect(resolveLeviathanAnatomy({ firstAwakenedPath: "abyss", ascendantPath: "hellspawn" })).toMatchObject({
            core: "hellspawn", ascendant: true,
        });
    });

    it("preserves attack, hit and death frames while rejecting a non-animation frame", () => {
        expect([4, 5, 6, 7].map(anatomyAnimationFrame)).toEqual([4, 5, 6, 7]);
        expect(anatomyAnimationFrame("__BASE")).toBe(0);
    });

    it("preserves conflicting organs in a fully mixed build within the actor budget", () => {
        const upgradeRanks = Object.fromEntries(availableUpgrades.map(card => [card.id, card.maxRank]));
        const state = resolveLeviathanAnatomy({ upgradeRanks, firstAwakenedPath: "gluttony", ascendantPath: "abyss",
            activeAwakensVariant: "event-horizon" });
        expect(state.parts.some(part => part.id === "devouring-maw")).toBe(false);
        expect(state.parts.length + 1).toBeLessThanOrEqual(24);
        expect(state.parts.filter(part => part.role === "arm")).toHaveLength(6);
        for (const id of ["bottomless-stomach", "ruptured-belly", "feast-of-flesh", "broodmother",
            "feeding-tentacles", "brood-feast", "tentacled-brood"]) {
            expect(state.parts.some(part => part.id === id)).toBe(true);
        }
        expect(new Set(state.parts.filter(part => ["bottomless-stomach", "ruptured-belly", "broodmother"].includes(part.id))
            .map(part => `${part.x}:${part.y}:${part.depth}`)).size).toBe(3);
    });

    it("updates anatomical ranks, including cards bought after Ascendant", () => {
        for (const card of availableUpgrades.filter(card => card.id !== "devouring-maw")) {
            const states = Array.from({ length: card.maxRank + 1 }, (_, rank) => resolveLeviathanAnatomy({
                firstAwakenedPath: "hellspawn", ascendantPath: "abyss",
                upgradeRanks: { "grasp-of-the-abyss": 1, [card.id]: rank },
            }));
            for (let rank = 1; rank <= card.maxRank; rank += 1) {
                expect(states[rank]!.core).toBe("abyss");
                expect(states[rank]!.parts, `${card.id} rank ${rank}`).not.toEqual(states[rank - 1]!.parts);
            }
        }
    });

    it("replaces rank art instead of accumulating old versions of organs", () => {
        const first = resolveLeviathanAnatomy({ upgradeRanks: { "bottomless-stomach": 1 } });
        const third = resolveLeviathanAnatomy({ upgradeRanks: { "bottomless-stomach": 3 } });
        expect(first.parts).toHaveLength(1);
        expect(third.parts).toHaveLength(1);
        expect(third.parts[0]!.frame).not.toBe(first.parts[0]!.frame);
    });

    it("odtwarza z wyniku ten sam mieszany build, który był widoczny podczas runu", () => {
        const result = {
            runId: 1, outcome: "won", reason: "gabriel-defeated", seed: 42, activeTimeMs: 90_000,
            leviathanHp: 360, gateHp: 500, enemiesDefeated: 20,
            build: {
                level: 8,
                pathPoints: { gluttony: 4, abyss: 10, hellspawn: 4 },
                firstAwakenedPath: "gluttony",
                awakenedPaths: ["gluttony", "abyss", "hellspawn"],
                ascendantPath: "abyss",
                activeAwakensVariant: "event-horizon",
                upgrades: [
                    { id: "bottomless-stomach", name: "Bottomless Stomach", rank: 2 },
                    { id: "grasp-of-the-abyss", name: "Grasp of the Abyss", rank: 3 },
                    { id: "many-armed-horror", name: "Many-Armed Horror", rank: 2 },
                    { id: "broodmother", name: "Broodmother", rank: 1 },
                ],
            },
            stats: { enemiesDefeated: 20, devouredEnemies: 5 },
            hp: { leviathan: { current: 360, max: 420 }, gate: { current: 500, max: 650 } },
            corruption: { finalCoverage: 0.3, maximumCoverage: 0.4, highestStage: "infernal-growth" },
        } satisfies RunResult;

        const snapshot = createRunResultAnatomySnapshot(result);
        expect(snapshot).toMatchObject({
            activeTimeMs: 90_000,
            leviathanHp: 360,
            firstAwakenedPath: "gluttony",
            ascendantPath: "abyss",
            activeAwakensVariant: "event-horizon",
            gluttonyAwakened: true,
            abyssAwakened: true,
            hellspawnAwakened: true,
        });
        expect(resolveLeviathanAnatomy(snapshot)).toEqual(resolveLeviathanAnatomy({
            upgradeRanks: Object.fromEntries(result.build.upgrades.map(upgrade => [upgrade.id, upgrade.rank])),
            firstAwakenedPath: "gluttony",
            ascendantPath: "abyss",
            activeAwakensVariant: "event-horizon",
            gluttonyAwakened: true,
            abyssAwakened: true,
            hellspawnAwakened: true,
        }));
    });
});
