import { describe, expect, it } from "vitest";
import { HellOrgans, hellOrganTypes, newHellOrganTypes } from "./HellOrgans";
import { HellRootsPlacement } from "./HellRootsPlacement";
import { HellRootsConnectivity } from "./HellRootsConnectivity";
import { CorruptionGrid } from "../corruption/CorruptionGrid";

const input = { active: true, ownsPulse: false, gate: { x: 1200, y: 800, width: 246, height: 228 },
    world: { width: 2400, height: 1600 }, obstacles: [], markers: [] };
describe("organy przedpola", () => {
    it("mieści pełną anatomię, zachowuje stare punkty i replay przy różnych kolejnościach", () => {
        for (let seed = 1; seed <= 40; seed++) {
            for (const order of [hellOrganTypes, [...hellOrganTypes].reverse()]) {
                const organs = new HellOrgans(seed); const replay = new HellOrgans(seed);
                const points = new Map<string, unknown>();
                for (const type of order) {
                    organs.place(input, { [type]: true }); replay.place(input, { [type]: true });
                    expect(organs.position(type), `${seed}:${type}`).toBeDefined();
                    points.set(type, organs.position(type));
                }
                for (const type of hellOrganTypes) {
                    expect(organs.position(type)).toEqual(points.get(type));
                    expect(organs.position(type)).toEqual(replay.position(type));
                }
                for (const type of newHellOrganTypes) {
                    const point = organs.position(type)!;
                    const gap = Math.hypot(Math.max(0, Math.abs(point.x - input.gate.x) - input.gate.width / 2),
                        Math.max(0, Math.abs(point.y - input.gate.y) - input.gate.height / 2));
                    expect(gap).toBeGreaterThanOrEqual(300); expect(gap).toBeLessThan(650.001);
                }
                expect(new HellRootsPlacement(seed).resolve({ ...input, ownsPulse: true,
                    markers: organs.pulseExclusions() }).state).toBe("placed");
            }
        }
    });
    it("dodaje Pęcherz bez przesuwania starszych organów, z miejscem na kałużę III", () => {
        for (let seed = 1; seed <= 40; seed++) {
            const organs = new HellOrgans(seed);
            organs.place(input, { artillery: true, maw: true });
            const lung = organs.position("artillery"); const maw = organs.position("maw");
            expect(organs.position("bile")).toBeUndefined();
            organs.place(input, { artillery: true, maw: true, bile: true });
            const bile = organs.position("bile")!;
            expect(bile).toBeDefined();
            expect(organs.position("artillery")).toEqual(lung); expect(organs.position("maw")).toEqual(maw);
            for (const [point, radius] of [[lung!, 80], [maw!, 130]] as const)
                expect(Math.hypot(point.x - bile.x, point.y - bile.y)).toBeGreaterThan(radius + 190 + 48);
            const replay = new HellOrgans(seed); replay.place(input, { artillery: true, maw: true, bile: true });
            expect(replay.position("bile")).toEqual(bile);
            const latePulse = new HellRootsPlacement(seed).resolve({ ...input, ownsPulse: true, markers: organs.pulseExclusions() });
            expect(latePulse.state).toBe("placed");
            if (latePulse.state === "placed") expect(Math.hypot(latePulse.organ.x - bile.x, latePulse.organ.y - bile.y)).toBeGreaterThan(96 + 190 + 48);
        }
    });
    it("rezerwuje miejsce Pulse i rozdziela nowe organy deterministycznie bez rang i ruchu punktów", () => {
        for (let seed = 1; seed <= 40; seed++) {
            const organs = new HellOrgans(seed);
            organs.place(input, { artillery: false, maw: false });
            expect(organs.position("artillery")).toBeUndefined();
            organs.place(input, { artillery: true, maw: true });
            const pulse = new HellRootsPlacement(seed).resolve({ ...input, ownsPulse: true });
            if (pulse.state !== "placed") throw new Error("missing pulse");
            const artillery = organs.position("artillery")!;
            const maw = organs.position("maw")!;
            expect(artillery).toBeDefined(); expect(maw).toBeDefined();
            expect(Math.hypot(artillery.x - pulse.organ.x, artillery.y - pulse.organ.y)).toBeGreaterThan(224);
            expect(Math.hypot(artillery.x - maw.x, artillery.y - maw.y)).toBeGreaterThan(80 + 130 + 48);
            expect(Math.hypot(maw.x - pulse.organ.x, maw.y - pulse.organ.y)).toBeGreaterThan(130 + 96 + 48);
            const replay = new HellOrgans(seed);
            replay.place(input, { artillery: true, maw: true });
            expect(replay.position("maw")).toEqual(maw);
            organs.place({ ...input, markers: [{ ...maw, radius: 9999 }] }, { artillery: true, maw: true });
            expect(organs.position("maw")).toEqual(maw);
        }
    });
    it("brak miejsca nie tworzy fikcyjnego organu ani późniejszych prób", () => {
        const organs = new HellOrgans(3);
        organs.place({ ...input, obstacles: [{ ...input.gate, width: 2400, height: 1600 }] }, { artillery: true, maw: true, bile: true });
        organs.place(input, { artillery: true, maw: true, bile: true });
        expect(organs.position("maw")).toBeUndefined();
        expect(organs.snapshot("maw").available).toBe(false);
        expect(organs.position("bile")).toBeUndefined();
        expect(organs.snapshot("bile").available).toBe(false);
    });
    it("późny Pulse omija istniejące organy, gdy zarezerwowane miejsce zajęło wydarzenie", () => {
        const organs = new HellOrgans(4);
        organs.place(input, { artillery: true, maw: true });
        const old = new HellRootsPlacement(4).resolve({ ...input, ownsPulse: true });
        if (old.state !== "placed") throw new Error("missing reservation");
        const pulse = new HellRootsPlacement(4).resolve({ ...input, ownsPulse: true,
            markers: [{ ...old.organ, radius: 160 }, ...organs.pulseExclusions()] });
        expect(pulse.state).toBe("placed");
        if (pulse.state !== "placed") return;
        for (const marker of organs.pulseExclusions())
            expect(Math.hypot(pulse.organ.x - marker.x, pulse.organ.y - marker.y)).toBeGreaterThan(marker.radius + 96);
    });
    it("trzy odbiorniki współdzielą BFS, lokalne tłumienie nie odcina pozostałych", () => {
        const grid = new CorruptionGrid({ worldWidth: 512, worldHeight: 512, cellSize: 32 });
        for (let x = 0; x < 10; x++) grid.addCell(x, 2);
        const network = new HellRootsConnectivity();
        const gate = { x: 16, y: 80, width: 32, height: 32 };
        const suppress = (p: { x: number; y: number }) => p.x === 241;
        expect(network.resolve(grid, gate, { x: 241, y: 80 }, 1, suppress).operationalConnected).toBe(false);
        expect(network.resolve(grid, gate, { x: 160, y: 80 }, 1, suppress).operationalConnected).toBe(true);
        expect(network.resolve(grid, gate, { x: 320, y: 80 }, 1, suppress).operationalConnected).toBe(true);
        expect(network.computations).toBe(1);
    });
});
