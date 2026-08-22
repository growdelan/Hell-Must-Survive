import { describe, expect, it } from "vitest";

import { SeededRandom } from "../progression/SeededRandom";
import {
    CrusadeDirector,
    crusadePhases,
    crusadeProfiles,
    getCrusadePhase,
    lastCrusadePeakTimesMs,
    type CrusadeProfileId,
    type CrusadeSpawnRequest,
} from "./CrusadeDirector";

function collectSchedule(
    seed: number,
    steps: readonly number[],
    profileId: CrusadeProfileId = "desktop",
): CrusadeSpawnRequest[] {
    const director = new CrusadeDirector(new SeededRandom(seed), profileId);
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
        for (const profileId of ["desktop", "mobile"] as const) {
            const singleAdvance = collectSchedule(90210, [840_000], profileId);
            const frameAdvances = collectSchedule(
                90210,
                Array.from({ length: 8_400 }, (_, index) => (index + 1) * 100),
                profileId,
            );

            expect(frameAdvances).toEqual(singleAdvance);
        }
    });

    it("rozpoczyna pierwszą fazę bliską falą sześciu ludzi po pół sekundy", () => {
        const opening = collectSchedule(19, [499, 500]);

        expect(opening).toHaveLength(6);
        expect(opening.every((spawn) => spawn.scheduledAtMs === 500)).toBe(true);
        expect(opening.every((spawn) => spawn.phaseId === "first-crusade")).toBe(true);
        expect(opening.every((spawn) => spawn.groupKind === "opening-wave")).toBe(true);
        expect(opening.every((spawn) => spawn.placement === "initial-assault")).toBe(true);
        expect(new Set(opening.map((spawn) => spawn.edge))).toEqual(new Set(["top", "right", "bottom", "left"]));
    });

    it("tworzy skupione regularne grupy o wymaganych liczebnościach i interwałach", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const schedule = collectSchedule(91, [840_000], profileId);

            for (const phase of crusadeProfiles[profileId]) {
                const regularGroups = new Map<number, CrusadeSpawnRequest[]>();
                for (const spawn of schedule.filter(
                    (entry) => entry.phaseId === phase.id && entry.groupKind === "regular",
                )) {
                    regularGroups.set(spawn.scheduledAtMs, [...(regularGroups.get(spawn.scheduledAtMs) ?? []), spawn]);
                }
                const groupTimes = [...regularGroups.keys()];
                for (const group of regularGroups.values()) {
                    expect(group.length).toBeGreaterThanOrEqual(phase.regularGroupSize.minimum);
                    expect(group.length).toBeLessThanOrEqual(phase.regularGroupSize.maximum);
                    expect(new Set(group.map((spawn) => spawn.edge)).size).toBe(1);
                    expect(Math.max(...group.map((spawn) => spawn.edgeOffset))
                        - Math.min(...group.map((spawn) => spawn.edgeOffset)))
                        .toBeLessThanOrEqual((phase.regularGroupSize.maximum - 1) * 0.035 + 0.001);
                }
                for (let index = 1; index < groupTimes.length; index += 1) {
                    const interval = groupTimes[index]! - groupTimes[index - 1]!;
                    expect(interval).toBeGreaterThanOrEqual(phase.spawnIntervalMs.minimum);
                    expect(interval).toBeLessThanOrEqual(phase.spawnIntervalMs.maximum);
                }
            }
        }
    });

    it("używa dokładnych profili grup, interwałów, otwarć, prędkości i wag ról", () => {
        const expected = {
            desktop: [
                [[3, 4], [2_000, 2_400], 6, [3, 1, 0, 0, 0, 0, 0, 0]],
                [[4, 5], [1_750, 2_050], 10, [3, 2, 2, 1, 0, 0, 0, 0]],
                [[5, 6], [1_450, 1_750], 14, [2, 2, 3, 1, 2, 2, 0, 0]],
                [[6, 8], [1_150, 1_400], 20, [0, 1, 3, 2, 2, 2, 3, 1]],
                [[8, 10], [900, 1_100], 28, [0, 1, 3, 2, 2, 3, 3, 2]],
            ],
            mobile: [
                [[2, 3], [2_000, 2_400], 6, [3, 1, 0, 0, 0, 0, 0, 0]],
                [[3, 4], [1_800, 2_100], 8, [2, 2, 3, 2, 0, 0, 0, 0]],
                [[4, 5], [1_550, 1_850], 10, [1, 1, 3, 2, 3, 2, 0, 0]],
                [[5, 6], [1_300, 1_550], 14, [0, 1, 3, 2, 2, 3, 3, 2]],
                [[6, 7], [1_050, 1_250], 20, [0, 1, 3, 2, 2, 3, 4, 3]],
            ],
        } as const;
        const roleOrder = [
            "penitent", "crusader", "longbowman", "templar", "priest", "exorcist", "paladin", "siege-engine",
        ] as const;

        for (const profileId of ["desktop", "mobile"] as const) {
            expect(crusadeProfiles[profileId].map((phase) => [
                [phase.regularGroupSize.minimum, phase.regularGroupSize.maximum],
                [phase.spawnIntervalMs.minimum, phase.spawnIntervalMs.maximum],
                phase.openingWaveSize,
                roleOrder.map((role) => phase.spawns.find((spawn) => spawn.role === role)?.weight ?? 0),
            ])).toEqual(expected[profileId]);
            expect(crusadeProfiles[profileId].map((phase) => phase.speedMultiplier)).toEqual([1, 1.03, 1.06, 1.09, 1.12]);
        }
    });

    it("otwiera fazy falami właściwymi dla każdego profilu", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const schedule = collectSchedule(17, [840_000], profileId);
            const openingCounts = crusadeProfiles[profileId].map((phase) => schedule.filter(
                (spawn) => spawn.phaseId === phase.id && spawn.groupKind === "opening-wave",
            ).length);

            expect(openingCounts).toEqual(profileId === "desktop" ? [6, 10, 14, 20, 28] : [6, 8, 10, 14, 20]);
            expect(schedule.filter((spawn) => spawn.groupKind === "opening-wave").every(
                (spawn) => spawn.phaseId === "first-crusade"
                    ? spawn.scheduledAtMs === 500
                    : spawn.scheduledAtMs === getCrusadePhase(spawn.scheduledAtMs, profileId).startTimeMs,
            )).toBe(true);
        }
    });

    it("druga faza dodaje nowe role i własną falę na granicy", () => {
        const schedule = collectSchedule(77, [180_000, 360_000]);
        const firstPhase = schedule.filter((spawn) => spawn.phaseId === "first-crusade");
        const secondPhase = schedule.filter((spawn) => spawn.phaseId === "consecrated-host");
        const firstRoles = new Set(firstPhase.map((spawn) => spawn.role));
        const secondRoles = new Set(secondPhase.map((spawn) => spawn.role));

        expect(firstRoles).toEqual(new Set(["penitent", "crusader"]));
        expect(secondRoles).toEqual(new Set(["penitent", "crusader", "longbowman", "templar"]));
        expect(secondPhase.filter((spawn) => spawn.scheduledAtMs === 180_000)).toHaveLength(10);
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
        const schedule = collectSchedule(0x51f15e, Array.from({ length: 3_599 }, (_, index) => (index + 1) * 100));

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

    it("zwiększa średnią planowaną liczbę regularnych jednostek na minutę w każdej fazie", () => {
        for (const phases of Object.values(crusadeProfiles)) {
            const rates = phases.map((phase) => {
                const averageGroup = (phase.regularGroupSize.minimum + phase.regularGroupSize.maximum) / 2;
                const averageInterval = (phase.spawnIntervalMs.minimum + phase.spawnIntervalMs.maximum) / 2;
                return averageGroup * 60_000 / averageInterval;
            });
            for (let index = 1; index < rates.length; index += 1) {
                expect(rates[index]).toBeGreaterThan(rates[index - 1]!);
            }
        }
    });

    it("dodaje trzy fale szczytowe 2× większe od otwarcia Inquisition bez przerwania grup regularnych", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const schedule = collectSchedule(0x51f15e, [840_000], profileId);
            const peaks = schedule.filter((spawn) => spawn.groupKind === "peak-wave");
            const inquisitionOpeningSize = crusadeProfiles[profileId][2]!.openingWaveSize;
            const peakGroups = lastCrusadePeakTimesMs.map((time) => peaks.filter((spawn) => spawn.scheduledAtMs === time));

            expect(peakGroups.map((group) => group.length)).toEqual(
                lastCrusadePeakTimesMs.map(() => inquisitionOpeningSize * 2),
            );
            const regularTimes = [...new Set(schedule.filter(
                (spawn) => spawn.groupKind === "regular" && spawn.phaseId === "last-crusade",
            ).map((spawn) => spawn.scheduledAtMs))];
            for (const peakTime of lastCrusadePeakTimesMs) {
                const before = regularTimes.filter((time) => time < peakTime).at(-1)!;
                const after = regularTimes.find((time) => time > peakTime)!;
                expect(after - before).toBeLessThanOrEqual(crusadeProfiles[profileId][4]!.spawnIntervalMs.maximum);
            }
        }
    });

    it("różne seedy zmieniają pełny harmonogram obu profili", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            expect(collectSchedule(1, [840_000], profileId)).not.toEqual(collectSchedule(2, [840_000], profileId));
        }
    });
});
