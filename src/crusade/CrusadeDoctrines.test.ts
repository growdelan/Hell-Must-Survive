import { performanceProfiles } from "../playtest/PerformanceProfile";
import { describe, expect, it } from "vitest";
import { CrusadeDirector, CrusadePhasePopulationGate } from "./CrusadeDirector";
import { baselineDoctrine, doctrinePerformanceProfile, doctrineRevision, resolveDoctrine } from "./CrusadeDoctrines";
import { createRunSeed, SeededRandom } from "../progression/SeededRandom";
import { createDefaultRunMetaSelection, createReplayRunMetaConfig, createRunMetaConfig } from "../meta/RunMetaConfig";

// Sekwencje v0.14.1, HEAD 8dfaa71; hash obejmuje harmonogram, role, geometrię i fazy.
const baselineHashes = [
    ["desktop", 77, "94837b621275f766a694025a4a7b6339e0265db60654d08050ce48c8728358c9"],
    ["desktop", 167, "846597599634299c43a6a83c2b93345b2827d064778d46d27cb84fc78bd16ee4"],
    ["mobile", 77, "96a22ff7256d876f5917dc0bd104b5f11f21f336341f146a1e2fa375c1ca541c"],
    ["mobile", 167, "541ad6fa6fa78adeccc171676e3838b3962e48a67d006732ed8d7f165128c856"],
] as const;

describe("doktryna i zgodność", () => {
    it.each(baselineHashes)("zachowuje baseline %s / %s", async (profile, seed, expected) => {
        const director = new CrusadeDirector(new SeededRandom(createRunSeed(seed, "development").streams.crusade), profile, baselineDoctrine);
        const updates = [];
        for (let time = 0; time <= 840_000; time += 1_000) updates.push(director.advance(time));
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(updates)));
        expect(Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("")).toBe(expected);
    });
    it("odtwarza stare dane i sygnalizuje niedostępną rewizję bez użycia starego settlementu", () => {
        const original = createRunMetaConfig(createDefaultRunMetaSelection(), createRunSeed(77, "crypto"), () => "a");
        const legacy = { ...original, doctrine: undefined };
        const replay = createReplayRunMetaConfig(legacy, createRunSeed(77, "replay"), () => "b");
        expect(replay.doctrine).toEqual(baselineDoctrine);
        expect(replay.settlementId).toBe("b");
        const fallback = createReplayRunMetaConfig({ ...original, doctrine: { id: "iron-siege", revision: "old" } }, createRunSeed(77, "replay"));
        expect(fallback.doctrine).toEqual(baselineDoctrine);
        expect(fallback.doctrineWarning).toContain("powtórka może się różnić");
        expect(resolveDoctrine({ id: "unknown", revision: "doctrines-v3" }).warning).toBeDefined();
    });
});

it("alternatywy zmieniają rytm, liczebność i finał bez zwykłych losowań rdzenia", () => {
    for (const profile of ["desktop", "mobile"] as const) {
        const make = (id: "baseline" | "iron-siege" | "holy-procession") => {
            const director = new CrusadeDirector(new SeededRandom(167), profile, { id, revision: "doctrines-v3" }, 167);
            return director.advance(839_999).spawns;
        };
        const base = make("baseline");
        for (const id of ["iron-siege", "holy-procession"] as const) {
            const alternate = make(id);
            expect(alternate.map(spawn => spawn.scheduledAtMs)).not.toEqual(base.map(spawn => spawn.scheduledAtMs));
            expect(alternate.filter(spawn => spawn.scheduledAtMs < 720_000)).not.toEqual(base.filter(spawn => spawn.scheduledAtMs < 720_000));
            expect(alternate.filter(spawn => spawn.scheduledAtMs >= 720_000)).not.toEqual(base.filter(spawn => spawn.scheduledAtMs >= 720_000));
            const reserved = id === "iron-siege" ? ["siege-engine"] : ["priest", "exorcist"];
            expect(alternate.some(spawn => reserved.includes(spawn.role))).toBe(false);
            expect(alternate.filter(spawn => spawn.scheduledAtMs < 360_000).every(spawn => !["priest", "exorcist", "siege-engine"].includes(spawn.role))).toBe(true);
        }
    }
});

it.each(["desktop", "mobile"] as const)("napływ rośnie od startu w każdej fazie, także względem baseline: %s", profile => {
    const boundaries = [0, 180_000, 360_000, 390_000, 540_000, 720_000, 840_000];
    const counts = (id: "baseline" | "iron-siege" | "holy-procession") => {
        const totals = Array<number>(6).fill(0);
        for (let seed = 1; seed <= 24; seed++) {
            const director = new CrusadeDirector(new SeededRandom(seed), profile, { id, revision: doctrineRevision }, seed);
            const spawns = director.advance(839_999).spawns;
            for (const spawn of spawns) {
                if (spawn.groupKind !== "regular") continue;
                const stage = boundaries.findIndex((start, index) => spawn.scheduledAtMs >= start && spawn.scheduledAtMs < boundaries[index + 1]!);
                totals[stage]!++;
            }
        }
        return totals;
    };
    const baseline = counts("baseline");
    for (const id of ["iron-siege", "holy-procession"] as const) {
        const alternate = counts(id);
        let previousRatio = 1;
        let previousRate = 0;
        for (let stage = 0; stage < 6; stage++) {
            const ratio = alternate[stage]! / baseline[stage]!;
            const rate = alternate[stage]! / (boundaries[stage + 1]! - boundaries[stage]!);
            expect(ratio).toBeGreaterThan(previousRatio);
            expect(ratio).toBeGreaterThan(1.4 + stage * 0.2 - 0.1);
            expect(ratio).toBeLessThan(1.4 + stage * 0.2 + 0.1);
            expect(rate).toBeGreaterThan(previousRate);
            previousRatio = ratio;
            previousRate = rate;
        }
        const director = new CrusadeDirector(new SeededRandom(7), profile, { id, revision: doctrineRevision });
        const baseDirector = new CrusadeDirector(new SeededRandom(7), profile, baselineDoctrine);
        expect(director.advance(500).spawns.length).toBeGreaterThan(baseDirector.advance(500).spawns.length);
        const raised = doctrinePerformanceProfile(performanceProfiles[profile], id);
        const batch = director.advance(20_000).spawns.filter(spawn => spawn.groupKind === "regular").slice(0, 4);
        const gate = new CrusadePhasePopulationGate(profile, id);
        expect(raised.enemyLimit).toBe(profile === "desktop" ? 144 : 90);
        expect(gate.release(20_000, performanceProfiles[profile].enemyLimit, raised.enemyLimit, batch)).toHaveLength(batch.length);
    }
});
