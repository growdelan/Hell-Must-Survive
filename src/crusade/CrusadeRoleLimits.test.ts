import { describe, expect, it } from "vitest";

import type { EnemyRole } from "../combat/Combat";
import { enemyDefinitions } from "../combat/EnemyDefinitions";
import { assignGateAttackPoints } from "../combat/LateEnemyBehaviors";
import { CrusadePhasePopulationGate, type CrusadeSpawnRequest } from "./CrusadeDirector";
import {
    getCrusadePressureLimits,
    getRoleLimitReplacement,
    resolveLimitedSpawnRequests,
    resolveLimitedSpawnRoles,
} from "./CrusadeRoleLimits";

const limitedRoles = ["priest", "exorcist", "paladin", "siege-engine"] as const;

function request(
    role: EnemyRole,
    groupKind: CrusadeSpawnRequest["groupKind"],
    index: number,
): CrusadeSpawnRequest {
    return {
        scheduledAtMs: 720_000,
        phaseId: "last-crusade",
        role,
        edge: "top",
        edgeOffset: index / 10,
        groupKind,
        placement: "world-edge",
    };
}

describe("limity ról krucjaty", () => {
    it("używa pełnej tabeli na każdej granicy fazy dla desktopu i mobile", () => {
        const boundaries = [0, 45_000, 180_000, 270_000, 360_000, 390_000, 540_000, 720_000] as const;
        const expected = {
            desktop: [
                [[0, 0, 0, 0], 2],
                [[0, 0, 0, 0], 3],
                [[0, 0, 0, 0], 4],
                [[0, 0, 0, 0], 5],
                [[2, 2, 0, 0], 6],
                [[3, 3, 0, 0], 6],
                [[3, 3, 3, 1], 7],
                [[4, 4, 4, 2], 8],
            ],
            mobile: [
                [[0, 0, 0, 0], 2],
                [[0, 0, 0, 0], 3],
                [[0, 0, 0, 0], 4],
                [[0, 0, 0, 0], 4],
                [[1, 1, 0, 0], 5],
                [[2, 2, 0, 0], 5],
                [[2, 2, 2, 1], 6],
                [[3, 3, 3, 2], 7],
            ],
        } as const;

        for (const profileId of ["desktop", "mobile"] as const) {
            expect(boundaries.map((activeTimeMs) => {
                const limits = getCrusadePressureLimits(activeTimeMs, profileId);
                return [limitedRoles.map((role) => limits.roles[role]), limits.gateAttackers];
            })).toEqual(expected[profileId]);
        }
    });

    it("zachowuje poprzednią fazę tuż przed granicą i ostatnią po 14:00", () => {
        expect(getCrusadePressureLimits(359_999, "desktop").roles.priest).toBe(0);
        expect(getCrusadePressureLimits(389_999, "mobile").roles.priest).toBe(1);
        expect(getCrusadePressureLimits(539_999, "desktop").roles.paladin).toBe(0);
        expect(getCrusadePressureLimits(719_999, "mobile").roles["siege-engine"]).toBe(1);
        expect(getCrusadePressureLimits(900_000, "desktop").roles).toEqual({
            priest: 4, exorcist: 4, paladin: 4, "siege-engine": 2,
        });
    });

    it("mapuje Priesta na Longbowmana, a pozostałe limitowane role na Templara", () => {
        expect(getRoleLimitReplacement("priest")).toBe("longbowman");
        expect(getRoleLimitReplacement("exorcist")).toBe("templar");
        expect(getRoleLimitReplacement("paladin")).toBe("templar");
        expect(getRoleLimitReplacement("siege-engine")).toBe("templar");
    });

    it("liczy żywe jednostki i wcześniejsze requesty tej samej grupy", () => {
        const roles = resolveLimitedSpawnRoles(
            ["priest", "priest", "priest", "exorcist", "exorcist", "paladin", "siege-engine"],
            ["priest", "exorcist"],
            360_000,
            "desktop",
        );

        expect(roles).toEqual([
            "priest", "longbowman", "longbowman",
            "exorcist", "templar", "templar", "templar",
        ]);
    });

    it("pamięta wcześniejsze requesty grupy wypuszczanej w kilku tickach", () => {
        const populationGate = new CrusadePhasePopulationGate("desktop");
        const group = [
            request("priest", "opening-wave", 1),
            request("priest", "opening-wave", 2),
            request("priest", "opening-wave", 3),
        ];
        let resolverCalls = 0;
        const resolveBatch = (batch: readonly CrusadeSpawnRequest[]) => {
            resolverCalls += 1;
            return resolveLimitedSpawnRequests(batch, ["priest"], 360_000, "desktop");
        };

        expect(populationGate.release(360_000, 4, 96, group, resolveBatch).map((spawn) => spawn.role))
            .toEqual(["priest"]);
        expect(populationGate.release(365_001, 0, 96, [], resolveBatch).map((spawn) => spawn.role))
            .toEqual(["longbowman", "longbowman"]);
        expect(resolverCalls).toBe(1);
    });

    it("zachowuje jeden request na jednego przeciwnika i metadane każdego typu fali", () => {
        for (const groupKind of ["regular", "opening-wave", "peak-wave"] as const) {
            const populationGate = new CrusadePhasePopulationGate("desktop");
            const requests = [request("priest", groupKind, 1), request("priest", groupKind, 2)].map(
                (spawn) => ({ ...spawn, scheduledAtMs: groupKind === "opening-wave" ? 500 : spawn.scheduledAtMs }),
            );
            const resolved = populationGate.release(360_000, 2, 96, requests, (batch) =>
                resolveLimitedSpawnRequests(batch, ["priest", "priest"], 360_000, "desktop"));

            expect(resolved).toHaveLength(requests.length);
            expect(resolved.map((spawn) => spawn.role)).toEqual(["longbowman", "longbowman"]);
            expect(resolved.map(({ role: _role, plannedRole: _plannedRole, ...spawn }) => spawn))
                .toEqual(requests.map(({ role: _role, ...spawn }) => spawn));
            expect(resolved.map((spawn) => spawn.plannedRole)).toEqual(["priest", "priest"]);
        }
    });

    it("stosuje te same reguły do ról eskorty Gabriela", () => {
        const escort = ["paladin", "longbowman", "exorcist", "paladin"] as const;

        expect(resolveLimitedSpawnRoles(
            escort,
            ["paladin", "paladin", "paladin", "paladin", "exorcist", "exorcist", "exorcist", "exorcist"],
            840_000,
            "desktop",
        )).toEqual(["templar", "longbowman", "templar", "templar"]);
    });

    it("jawny scenariusz DEV omija ograniczenia bez zmiany requestów", () => {
        const requested = ["priest", "exorcist", "paladin", "siege-engine"] as const;

        expect(resolveLimitedSpawnRoles(requested, requested, 0, "mobile", true)).toEqual(requested);
    });

    it("zastępca korzysta z własnych statystyk i wartości Souls", () => {
        const [priestReplacement, eliteReplacement] = resolveLimitedSpawnRoles(
            ["priest", "siege-engine"],
            [],
            0,
            "desktop",
        );

        expect(enemyDefinitions[priestReplacement!]).toBe(enemyDefinitions.longbowman);
        expect(enemyDefinitions[priestReplacement!].soulsValue).not.toBe(enemyDefinitions.priest.soulsValue);
        expect(enemyDefinitions[eliteReplacement!]).toBe(enemyDefinitions.templar);
        expect(enemyDefinitions[eliteReplacement!].maxHp).not.toBe(enemyDefinitions["siege-engine"].maxHp);
        expect(enemyDefinitions[eliteReplacement!].soulsValue).not.toBe(enemyDefinitions["siege-engine"].soulsValue);
    });

    it("fazowy limit ogranicza liczbę przydzielonych punktów ataku Wrót", () => {
        const candidates = Array.from({ length: 8 }, (_, index) => ({
            id: index + 1,
            role: "penitent" as const,
            position: { x: -500 - index, y: 0 },
        }));
        const gate = { x: 0, y: 0, width: 300, height: 300 };

        const expectedRamp = {
            desktop: [
                [44_999, 2], [45_000, 3],
                [179_999, 3], [180_000, 4],
                [269_999, 4], [270_000, 5],
                [359_999, 5], [360_000, 6],
            ],
            mobile: [
                [44_999, 2], [45_000, 3],
                [179_999, 3], [180_000, 4],
                [269_999, 4], [270_000, 4],
                [359_999, 4], [360_000, 5],
            ],
        } as const;

        for (const profileId of ["desktop", "mobile"] as const) {
            for (const [activeTimeMs, expectedLimit] of expectedRamp[profileId]) {
                expect(assignGateAttackPoints(
                    candidates,
                    gate,
                    getCrusadePressureLimits(activeTimeMs, profileId).gateAttackers,
                ).size).toBe(expectedLimit);
            }
        }
        expect(assignGateAttackPoints(
            candidates,
            gate,
            getCrusadePressureLimits(540_000, "mobile").gateAttackers,
        ).size).toBe(6);
        expect(assignGateAttackPoints(
            candidates,
            gate,
            getCrusadePressureLimits(720_000, "desktop").gateAttackers,
        ).size).toBe(8);
    });
});
