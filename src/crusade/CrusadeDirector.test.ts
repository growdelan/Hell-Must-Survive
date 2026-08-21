import { describe, expect, it } from "vitest";

import { SeededRandom } from "../progression/SeededRandom";
import { CrusadeDirector, crusadePhases, getCrusadePhase, type CrusadeSpawnRequest } from "./CrusadeDirector";

function collectSchedule(seed: number, steps: readonly number[]): CrusadeSpawnRequest[] {
    const director = new CrusadeDirector(new SeededRandom(seed));
    return steps.flatMap((activeTimeMs) => director.advance(activeTimeMs).spawns);
}

describe("CrusadeDirector", () => {
    it("utrzymuje dokładne granice wszystkich pięciu faz", () => {
        expect(getCrusadePhase(0).id).toBe("first-crusade");
        expect(getCrusadePhase(179_999).id).toBe("first-crusade");
        expect(getCrusadePhase(180_000).id).toBe("consecrated-host");
        expect(getCrusadePhase(360_000).id).toBe("inquisition");
        expect(getCrusadePhase(540_000).id).toBe("holy-war-machine");
        expect(getCrusadePhase(720_000).id).toBe("last-crusade");
        expect(crusadePhases.map((phase) => [phase.startTimeMs, phase.endTimeMs])).toEqual([
            [0, 180_000],
            [180_000, 360_000],
            [360_000, 540_000],
            [540_000, 720_000],
            [720_000, 840_000],
        ]);
    });

    it("ten sam seed i aktywny czas odtwarzają harmonogram niezależnie od wielkości ticka", () => {
        const singleAdvance = collectSchedule(90210, [840_000]);
        const frameAdvances = collectSchedule(90210, Array.from({ length: 8_400 }, (_, index) => (index + 1) * 100));

        expect(frameAdvances).toEqual(singleAdvance);
    });

    it("druga faza dodaje nowe role bez spiętrzenia spawnów na granicy", () => {
        const schedule = collectSchedule(77, [180_000, 360_000]);
        const firstPhase = schedule.filter((spawn) => spawn.phaseId === "first-crusade");
        const secondPhase = schedule.filter((spawn) => spawn.phaseId === "consecrated-host");
        const firstRoles = new Set(firstPhase.map((spawn) => spawn.role));
        const secondRoles = new Set(secondPhase.map((spawn) => spawn.role));
        const boundaryIndex = schedule.findIndex((spawn) => spawn.phaseId === "consecrated-host");

        expect(firstRoles).toEqual(new Set(["penitent", "crusader"]));
        expect(secondRoles).toEqual(new Set(["penitent", "crusader", "longbowman", "templar"]));
        expect(schedule[boundaryIndex]!.scheduledAtMs - schedule[boundaryIndex - 1]!.scheduledAtMs).toBeGreaterThanOrEqual(2_800);
    });

    it("zapowiada przejście bez zatrzymywania ani resetowania harmonogramu", () => {
        const director = new CrusadeDirector(new SeededRandom(31));
        const before = director.advance(179_999);
        const transition = director.advance(180_000);

        expect(before.phase.name).toBe("The First Crusade");
        expect(transition).toMatchObject({
            phase: { name: "The Consecrated Host" },
            announcement: "THE CONSECRATED HOST",
        });
    });

    it("wykonuje kontrolowany smoke pełnych sześciu minut aktywnego czasu", () => {
        const schedule = collectSchedule(0x51f15e, Array.from({ length: 3_600 }, (_, index) => (index + 1) * 100));

        expect(schedule.length).toBeGreaterThan(100);
        expect(schedule.every((spawn) => spawn.scheduledAtMs < 360_000)).toBe(true);
        expect(new Set(schedule.map((spawn) => spawn.phaseId))).toEqual(new Set(["first-crusade", "consecrated-host"]));
        expect(new Set(schedule.map((spawn) => spawn.role))).toEqual(
            new Set(["penitent", "crusader", "longbowman", "templar"]),
        );
    });

    it("przyspiesza deterministycznie do 14:00 i obejmuje osiem ról", () => {
        const schedule = collectSchedule(0x51f15e, Array.from({ length: 8_400 }, (_, index) => (index + 1) * 100));

        expect(schedule.every((spawn) => spawn.scheduledAtMs < 840_000)).toBe(true);
        expect(new Set(schedule.map((spawn) => spawn.phaseId))).toEqual(new Set([
            "first-crusade", "consecrated-host", "inquisition", "holy-war-machine", "last-crusade",
        ]));
        expect(new Set(schedule.map((spawn) => spawn.role))).toEqual(new Set([
            "penitent", "crusader", "longbowman", "templar", "priest", "exorcist", "paladin", "siege-engine",
        ]));
    });
});
