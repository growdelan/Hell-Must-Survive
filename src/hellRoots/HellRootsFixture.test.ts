import { describe, expect, it } from "vitest";
import { createHellRootsFixture } from "./HellRootsFixture";
import { HellRootsConnectivity } from "./HellRootsConnectivity";
import { CorruptionGrid, getEnemyCorruptionRadius } from "../corruption/CorruptionGrid";
import { getGateBounds } from "../combat/GateGeometry";
import { RunSession } from "../run/RunSession";

const gate = getGateBounds({ x: 1200, y: 800 });
const world = { width: 2400, height: 1600 };
describe("fixture E0", () => {
    it.each([41001, 41002] as const)("seed %i ma prawdziwą lukę domykaną trzema zwykłymi zabójstwami", seed => {
        const fixture = createHellRootsFixture(seed, gate, world, 40);
        const grid = new CorruptionGrid({ worldWidth: world.width, worldHeight: world.height, cellSize: 40 });
        for (const cell of fixture.cells) grid.addCell(cell.column, cell.row);
        const network = new HellRootsConnectivity();
        const connected = () => network.resolve(grid, gate, fixture.organ, 0, () => false).operationalConnected;
        expect(connected()).toBe(false);
        grid.addCircle(fixture.repairKills[0]!, getEnemyCorruptionRadius("penitent"));
        expect(connected()).toBe(false);
        grid.addCircle(fixture.repairKills[1]!, getEnemyCorruptionRadius("penitent"));
        expect(connected()).toBe(false);
        grid.addCircle(fixture.repairKills[2]!, getEnemyCorruptionRadius("penitent"));
        expect(connected()).toBe(true);
        expect(fixture.spawns.filter(s => s.role === "exorcist").map(s => s.atMs)).toEqual([110000]);
        expect(fixture.spawns.some(s => s.atMs < 45000)).toBe(true);
        expect(fixture.spawns.some(s => s.atMs > 135000)).toBe(true);
        expect(createHellRootsFixture(seed, gate, world, 40)).toEqual(fixture);
    });
    it("nie zmienia presetHash warunkiem, blokuje progresję wyłącznie w E0", () => {
        const fixture = createHellRootsFixture(41001, gate, world, 40);
        for (const mode of ["control", "projection", "network"] as const) {
            const run = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650,
                hellRoots: { mode, experiment: true, seed: 41001 }, initialUpgradeRanks: fixture.upgrades });
            run.applyGateUpgrade("infernal_pulse");
            run.collectSouls(100000); run.updateCorruption(1, "inactive");
            expect(run.getSnapshot()).toMatchObject({ pendingLevelUps: 0, phase: "playing",
                corruption: { stage: "blood-soil", specialization: "abyssal-dominion", pendingChoice: false, bonusState: "inactive" },
                gateFortifications: { ascended: false } });
        }
        const normal = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 });
        normal.updateCorruption(1, "inactive");
        expect(normal.getSnapshot().corruption.stage).toBe("hell-claims-all");
    });
});
