import { describe, expect, it } from "vitest";

import { SeededRandom } from "../progression/SeededRandom";
import {
    CrusadeDirector,
    CrusadePhasePopulationGate,
    crusadePhases,
    crusadeProfiles,
    getCrusadePhase,
    lastCrusadePeakWaves,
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
    it("utrzymuje pięć faz i osobny przedział przejściowy The Inquisition", () => {
        expect(getCrusadePhase(0).id).toBe("first-crusade");
        expect(getCrusadePhase(179_999).id).toBe("first-crusade");
        expect(getCrusadePhase(180_000).id).toBe("consecrated-host");
        expect(getCrusadePhase(360_000).id).toBe("inquisition");
        expect(getCrusadePhase(389_999).id).toBe("inquisition");
        expect(getCrusadePhase(390_000).id).toBe("inquisition");
        expect(getCrusadePhase(540_000).id).toBe("holy-war-machine");
        expect(getCrusadePhase(720_000).id).toBe("last-crusade");
        expect(crusadePhases.map((phase) => [phase.startTimeMs, phase.endTimeMs])).toEqual([
            [0, 180_000],
            [180_000, 360_000],
            [360_000, 390_000],
            [390_000, 540_000],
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

    it("rozpoczyna pierwszą fazę mniejszą bliską falą po pół sekundy", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const opening = collectSchedule(19, [499, 500], profileId);
            const expectedSize = profileId === "desktop" ? 4 : 3;

            expect(opening).toHaveLength(expectedSize);
            expect(opening.every((spawn) => spawn.scheduledAtMs === 500)).toBe(true);
            expect(opening.every((spawn) => spawn.phaseId === "first-crusade")).toBe(true);
            expect(opening.every((spawn) => spawn.groupKind === "opening-wave")).toBe(true);
            expect(opening.every((spawn) => spawn.placement === "initial-assault")).toBe(true);
            expect(new Set(opening.map((spawn) => spawn.edge)).size).toBe(expectedSize);
        }
    });

    it("tworzy skupione regularne grupy o wymaganych liczebnościach i interwałach", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const schedule = collectSchedule(91, [840_000], profileId);

            for (const phase of crusadeProfiles[profileId]) {
                const regularGroups = new Map<number, CrusadeSpawnRequest[]>();
                for (const spawn of schedule.filter((entry) =>
                    entry.scheduledAtMs >= phase.startTimeMs
                    && entry.scheduledAtMs < phase.endTimeMs
                    && entry.groupKind === "regular")) {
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
                [[2, 3], [3_500, 4_200], 4, [3, 1, 0, 0, 0, 0, 0, 0]],
                [[2, 3], [2_800, 3_400], 5, [3, 2, 2, 1, 0, 0, 0, 0]],
                [[4, 5], [1_900, 2_200], 8, [3, 2, 3, 1, 1, 1, 0, 0]],
                [[5, 6], [1_600, 1_900], 0, [2, 2, 3, 1, 1, 2, 0, 0]],
                [[5, 6], [1_350, 1_650], 12, [0, 1, 3, 2, 1, 2, 2, 1]],
                [[6, 8], [1_150, 1_400], 16, [0, 1, 3, 2, 1, 2, 3, 2]],
            ],
            mobile: [
                [[1, 2], [3_700, 4_400], 3, [3, 1, 0, 0, 0, 0, 0, 0]],
                [[2, 3], [3_200, 3_800], 4, [2, 2, 3, 1, 0, 0, 0, 0]],
                [[3, 4], [2_000, 2_300], 7, [2, 2, 3, 1, 1, 1, 0, 0]],
                [[4, 5], [1_750, 2_050], 0, [1, 1, 3, 1, 2, 1, 0, 0]],
                [[4, 5], [1_500, 1_800], 10, [0, 1, 3, 2, 1, 2, 2, 1]],
                [[5, 6], [1_300, 1_550], 13, [0, 1, 3, 2, 1, 2, 3, 2]],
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
            expect(crusadeProfiles[profileId].map((phase) => phase.speedMultiplier)).toEqual(
                [1, 1.02, 1.04, 1.04, 1.07, 1.10],
            );
        }
    });

    it("otwiera fazy falami właściwymi dla każdego profilu", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const schedule = collectSchedule(17, [840_000], profileId);
            const openingCounts = crusadeProfiles[profileId].map((phase) => schedule.filter(
                (spawn) => spawn.scheduledAtMs === (phase.startTimeMs === 0 ? 500 : phase.startTimeMs)
                    && spawn.groupKind === "opening-wave",
            ).length);

            expect(openingCounts).toEqual(profileId === "desktop" ? [4, 5, 8, 0, 12, 16] : [3, 4, 7, 0, 10, 13]);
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
        expect(secondPhase.filter((spawn) => spawn.scheduledAtMs === 180_000)).toHaveLength(5);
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

    it("przygotowuje granicę bez announcementu i opening wave, a zatwierdza ją dokładnie raz", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const director = new CrusadeDirector(new SeededRandom(31), profileId);
            director.prepareAdvance(179_999);
            const prepared = director.prepareAdvance(180_000);

            expect(prepared.preparedTransition).toMatchObject({
                startsAtMs: 180_000,
                phase: { name: "The Consecrated Host" },
            });
            expect(prepared.announcement).toBeUndefined();
            expect(prepared.spawns.some((spawn) => spawn.groupKind === "opening-wave"
                && spawn.scheduledAtMs === 180_000)).toBe(false);
            expect(director.prepareAdvance(180_000).spawns).toEqual([]);

            const committed = director.commitPreparedTransition();
            expect(committed).toMatchObject({
                announcement: "THE CONSECRATED HOST",
                phase: { name: "The Consecrated Host" },
            });
            expect(committed!.spawns.filter((spawn) => spawn.groupKind === "opening-wave")).toHaveLength(
                profileId === "desktop" ? 5 : 4,
            );
            expect(director.commitPreparedTransition()).toBeUndefined();
            expect(director.prepareAdvance(180_000).spawns).toEqual([]);
        }
    });

    it("przy dużym skoku przygotowuje tylko pierwszą oczekującą granicę", () => {
        const director = new CrusadeDirector(new SeededRandom(55));
        const prepared = director.prepareAdvance(800_000);

        expect(prepared.preparedTransition?.startsAtMs).toBe(180_000);
        expect(prepared.spawns.every((spawn) => spawn.scheduledAtMs < 180_000)).toBe(true);
    });

    it("przygotowuje i zatwierdza wszystkie cztery granice Gate Draft bez duplikatów", () => {
        const director = new CrusadeDirector(new SeededRandom(91));
        const boundaries = [180_000, 360_000, 540_000, 720_000] as const;

        for (const boundaryMs of boundaries) {
            const prepared = director.prepareAdvance(boundaryMs);
            expect(prepared.preparedTransition?.startsAtMs).toBe(boundaryMs);
            expect(prepared.announcement).toBeUndefined();
            const committed = director.commitPreparedTransition();
            expect(committed?.announcement).toBeDefined();
            expect(committed?.spawns.every((spawn) => spawn.scheduledAtMs === boundaryMs)).toBe(true);
            expect(director.commitPreparedTransition()).toBeUndefined();
        }
    });

    it("nie uwalnia przygotowanej fazy po anulowaniu zakończonego runu", () => {
        const director = new CrusadeDirector(new SeededRandom(92));
        expect(director.prepareAdvance(180_000).preparedTransition).toBeDefined();

        director.cancelPreparedTransition();

        expect(director.commitPreparedTransition()).toBeUndefined();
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

    it("zwiększa tempo od First Crusade przez Consecrated Host do Inquisition i później", () => {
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

    it("używa docelowych fal szczytowych bez fali nakładającej się na wejście Gabriela", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const schedule = collectSchedule(0x51f15e, [840_000], profileId);
            const peaks = schedule.filter((spawn) => spawn.groupKind === "peak-wave");
            const peakGroups = lastCrusadePeakTimesMs.map((time) => peaks.filter((spawn) => spawn.scheduledAtMs === time));

            expect(peakGroups.map((group) => group.length)).toEqual(
                lastCrusadePeakWaves.map((wave) => profileId === "desktop" ? wave.desktopSize : wave.mobileSize),
            );
            expect(lastCrusadePeakTimesMs).toEqual([750_000, 790_000, 815_000]);
            expect(peaks.some((spawn) => spawn.scheduledAtMs === 830_000)).toBe(false);
            const regularTimes = [...new Set(schedule.filter(
                (spawn) => spawn.groupKind === "regular" && spawn.phaseId === "last-crusade",
            ).map((spawn) => spawn.scheduledAtMs))];
            for (const peakTime of lastCrusadePeakTimesMs) {
                const before = regularTimes.filter((time) => time < peakTime).at(-1)!;
                const after = regularTimes.find((time) => time > peakTime)!;
                expect(after - before).toBeLessThanOrEqual(
                    crusadeProfiles[profileId].at(-1)!.spawnIntervalMs.maximum * 2,
                );
            }
        }
    });

    it("odczekuje dokładnie 3,5 s po otwarciu The Inquisition i nie otwiera jej ponownie o 6:30", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const director = new CrusadeDirector(new SeededRandom(33), profileId);
            director.advance(359_999);
            const opening = director.advance(360_000).spawns;

            expect(opening.filter((spawn) => spawn.scheduledAtMs === 360_000)).toHaveLength(
                profileId === "desktop" ? 8 : 7,
            );
            expect(director.advance(363_499).spawns).toHaveLength(0);
            const firstRegular = director.advance(363_500).spawns;
            const inquisition = getCrusadePhase(360_000, profileId);
            expect(firstRegular.length).toBeGreaterThanOrEqual(inquisition.regularGroupSize.minimum);
            expect(firstRegular.length).toBeLessThanOrEqual(inquisition.regularGroupSize.maximum);
            expect(firstRegular.every((spawn) => spawn.groupKind === "regular")).toBe(true);
            expect(firstRegular.every((spawn) => spawn.scheduledAtMs === 363_500)).toBe(true);

            const transition = director.advance(390_000);
            expect(transition.announcement).toBeUndefined();
            expect(transition.spawns.some((spawn) => spawn.groupKind === "opening-wave")).toBe(false);
        }
    });

    it("nie przesuwa ani nie duplikuje harmonogramu podczas pauzy aktywnego czasu", () => {
        const director = new CrusadeDirector(new SeededRandom(71));
        const beforePause = director.advance(359_999).spawns;

        expect(director.advance(359_999).spawns).toHaveLength(0);
        expect(director.advance(120_000).spawns).toHaveLength(0);
        expect(director.advance(Number.NaN).spawns).toHaveLength(0);

        const afterPause = director.advance(363_500).spawns;
        const reference = collectSchedule(71, [359_999, 363_500]);
        expect([...beforePause, ...afterPause]).toEqual(reference);
    });

    it("ogranicza wzrost aktywnej populacji do 30% przez 5 s na każdej granicy fazy", () => {
        const phaseBoundaries = [180_000, 360_000, 540_000, 720_000] as const;
        for (const profileId of ["desktop", "mobile"] as const) {
            for (const boundaryMs of phaseBoundaries) {
                const director = new CrusadeDirector(new SeededRandom(boundaryMs), profileId);
                const gate = new CrusadePhasePopulationGate(profileId);
                const enemyLimit = profileId === "desktop" ? 96 : 60;
                director.advance(boundaryMs - 1);
                let activeEnemyCount = 10;

                for (let activeTimeMs = boundaryMs + 16; activeTimeMs <= boundaryMs + 5_000; activeTimeMs += 100) {
                    const released = gate.release(
                        activeTimeMs,
                        activeEnemyCount,
                        enemyLimit,
                        director.advance(activeTimeMs).spawns,
                    );
                    activeEnemyCount += released.length;
                    expect(activeEnemyCount).toBeLessThanOrEqual(13);
                }

                const deferred = gate.release(boundaryMs + 5_101, activeEnemyCount, enemyLimit, []);
                expect(deferred.length).toBeGreaterThan(0);
                expect(deferred.length).toBeLessThanOrEqual(
                    getCrusadePhase(boundaryMs, profileId).regularGroupSize.maximum,
                );
            }
        }
    });

    it("uruchamia pięciosekundowy gate także po skoku przez całe historyczne okno", () => {
        const phaseBoundaries = [180_000, 360_000, 540_000, 720_000] as const;
        for (const profileId of ["desktop", "mobile"] as const) {
            const enemyLimit = profileId === "desktop" ? 96 : 60;
            for (const boundaryMs of phaseBoundaries) {
                const director = new CrusadeDirector(new SeededRandom(boundaryMs + 1), profileId);
                const gate = new CrusadePhasePopulationGate(profileId);
                director.advance(boundaryMs - 1);
                const jumpedToMs = boundaryMs + 5_001;
                const overdue = director.advance(jumpedToMs).spawns;
                const released = gate.release(jumpedToMs, 10, enemyLimit, overdue);

                expect(overdue.length).toBeGreaterThan(3);
                expect(released).toHaveLength(3);
                expect(gate.release(jumpedToMs + 4_999, 13, enemyLimit, [])).toHaveLength(0);
            }
        }
    });

    it("opróżnia backlog warstwowo i nie usuwa requestów blokowanych przez cap profilu", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const boundaryMs = 360_000;
            const enemyLimit = profileId === "desktop" ? 96 : 60;
            const director = new CrusadeDirector(new SeededRandom(18), profileId);
            const gate = new CrusadePhasePopulationGate(profileId);
            director.advance(boundaryMs - 1);
            const opening = director.advance(boundaryMs).spawns;
            const initial = gate.release(boundaryMs, 10, enemyLimit, opening);

            expect(initial).toHaveLength(3);
            expect(gate.release(boundaryMs + 5_001, enemyLimit, enemyLimit, [])).toHaveLength(0);
            const phase = getCrusadePhase(boundaryMs, profileId);
            const firstReleaseAtMs = boundaryMs + 5_001 + phase.spawnIntervalMs.minimum;
            const firstLayer = gate.release(firstReleaseAtMs, enemyLimit - 2, enemyLimit, []);
            expect(firstLayer).toHaveLength(2);
            expect(gate.release(firstReleaseAtMs + 1, 0, enemyLimit, [])).toHaveLength(0);

            const secondLayer = gate.release(
                firstReleaseAtMs + phase.spawnIntervalMs.minimum,
                0,
                enemyLimit,
                [],
            );
            expect([...initial, ...firstLayer, ...secondLayer]).toEqual(opening);
        }
    });

    it("zachowuje 3,5 s od faktycznego końca otwarcia do pierwszej grupy The Inquisition", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const enemyLimit = profileId === "desktop" ? 96 : 60;
            const director = new CrusadeDirector(new SeededRandom(360), profileId);
            const gate = new CrusadePhasePopulationGate(profileId);
            director.advance(359_999);
            const opening = director.advance(360_000).spawns;

            expect(gate.release(360_000, 10, enemyLimit, opening)).toHaveLength(3);
            const openingRemainder = gate.release(361_000, 8, enemyLimit, []);
            expect(openingRemainder).toHaveLength(opening.length - 3);

            const firstRegular = director.advance(363_500).spawns;
            expect(firstRegular.length).toBeGreaterThan(0);
            expect(gate.release(363_500, 8, enemyLimit, firstRegular)).toHaveLength(0);
            expect(gate.release(364_499, 8, enemyLimit, [])).toHaveLength(0);
            const releasedRegular = gate.release(364_500, 8, enemyLimit, []);
            expect(releasedRegular).toEqual(firstRegular);
        }
    });

    it("uruchamia osobne okno dla każdego otwarcia w wielofazowym backlogu", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            const enemyLimit = profileId === "desktop" ? 96 : 60;
            const schedule = collectSchedule(808, [365_000], profileId);
            const firstRegularAtMs = schedule.find((spawn) =>
                spawn.groupKind === "regular" && spawn.scheduledAtMs > 180_000)!.scheduledAtMs;
            const backlog = schedule.filter((spawn) =>
                (spawn.groupKind === "opening-wave"
                    && (spawn.scheduledAtMs === 180_000 || spawn.scheduledAtMs === 360_000))
                || (spawn.groupKind === "regular" && spawn.scheduledAtMs === firstRegularAtMs));
            const gate = new CrusadePhasePopulationGate(profileId);

            expect(gate.release(400_000, 10, enemyLimit, backlog)).toHaveLength(3);
            const firstOpeningRemainder = gate.release(405_001, 0, enemyLimit, []);
            expect(firstOpeningRemainder.every((spawn) => spawn.scheduledAtMs === 180_000)).toBe(true);
            const historicalRegular = gate.release(407_001, 0, enemyLimit, []);
            expect(historicalRegular.every((spawn) => spawn.scheduledAtMs === firstRegularAtMs)).toBe(true);
            const secondOpening = gate.release(409_001, 10, enemyLimit, []);
            expect(secondOpening).toHaveLength(3);
            expect(secondOpening.every((spawn) => spawn.scheduledAtMs === 360_000)).toBe(true);
            expect(gate.release(409_002, 13, enemyLimit, [])).toHaveLength(0);
        }
    });

    it("dotrzymuje limitów nowych jednostek wokół wejścia The Inquisition dla seedowanych harmonogramów", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            for (let seed = 1; seed <= 100; seed += 1) {
                const schedule = collectSchedule(seed, [365_000], profileId);
                const firstFiveSeconds = schedule.filter(
                    (spawn) => spawn.scheduledAtMs >= 360_000 && spawn.scheduledAtMs <= 365_000,
                );
                const boundaryWindow = schedule.filter(
                    (spawn) => spawn.scheduledAtMs >= 355_000 && spawn.scheduledAtMs <= 365_000,
                );

                expect(firstFiveSeconds.length).toBeLessThanOrEqual(profileId === "desktop" ? 13 : 11);
                expect(boundaryWindow.length).toBeLessThanOrEqual(profileId === "desktop" ? 18 : 15);
            }
        }
    });

    it("różne seedy zmieniają pełny harmonogram obu profili", () => {
        for (const profileId of ["desktop", "mobile"] as const) {
            expect(collectSchedule(1, [840_000], profileId)).not.toEqual(collectSchedule(2, [840_000], profileId));
        }
    });
});
