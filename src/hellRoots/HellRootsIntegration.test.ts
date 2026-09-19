import { describe, expect, it } from "vitest";
import { HellRootsConnectivity, HellRootsSuppression } from "./HellRootsConnectivity";
import { HellRootsRuntime } from "./HellRootsRuntime";
import { CorruptionGrid } from "../corruption/CorruptionGrid";
import { InfernalPulseRuntime } from "../combat/InfernalPulse";
import { RunSession } from "../run/RunSession";

const gate = { x: 200, y: 256, width: 64, height: 64 };
const organ = { x: 552, y: 256 };
const world = { left: 0, right: 1000, top: 0, bottom: 1000 };
const target = { id: 1, x: 560, y: 256, hp: 100, isElite: false, isBoss: false, collisionRadius: 12 };

describe("kolejność sieci i jednego Pulse", () => {
    it("zatwierdzone tłumienie odcina organ przed castem, odzyskanie nie resetuje zegara", () => {
        const grid = new CorruptionGrid({ worldWidth: 1000, worldHeight: 1000, cellSize: 32 });
        for (let column = 6; column <= 16; column++) grid.addCell(column, 7);
        const network = new HellRootsConnectivity(); const suppression = new HellRootsSuppression();
        const roots = new HellRootsRuntime("network"); const pulse = new InfernalPulseRuntime();
        let blocked = false;
        const step = (deltaMs: number) => {
            const revision = suppression.synchronize(blocked ? [{ ...organ, radius: 40 }] : []);
            const connection = network.resolve(grid, gate, organ, revision, point => blocked && Math.hypot(point.x-organ.x, point.y-organ.y) <= 40);
            const route = roots.advance({ deltaMs, active: true, ownsPulse: true, player: organ, organ, connection,
                cooldownRemainingMs: pulse.getCooldownRemainingMs() });
            return pulse.advance(deltaMs, true, 1, false, gate, world, [target],
                route.emitter === "organ" ? { origin: organ } : undefined);
        };
        expect(step(150)?.emitterId).toBe("organ");
        blocked = true;
        expect(step(14000)).toBeUndefined();
        expect(roots.getSnapshot().emitter).toBe("gate");
        expect(pulse.getCooldownRemainingMs()).toBe(0);
        blocked = false;
        expect(step(149)).toBeUndefined();
        expect(step(1)?.castId).toBe(2);
    });
    it("plama po trafieniu unieważnia sieć, ale nie tworzy dodatkowego castu ani nie odbiera Ascension", () => {
        const session = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 });
        session.applyGateUpgrade("infernal_pulse"); session.ascendGateFortifications();
        const pulse = new InfernalPulseRuntime();
        const grid = new CorruptionGrid({ worldWidth: 1000, worldHeight: 1000, cellSize: 32 });
        const network = new HellRootsConnectivity();
        for (let column = 6; column <= 12; column++) grid.addCell(column, 7);
        const before = network.resolve(grid, gate, organ, 0, () => false);
        expect(before.topologicalConnected).toBe(false);
        const cast = pulse.advance(0, true, 1, true, gate, world, [{ ...target, x: 290 }]);
        expect(cast?.effects).toHaveLength(1);
        grid.addCircle({ x: 460, y: 256 }, 82);
        expect(network.resolve(grid, gate, organ, 0, () => false).operationalConnected).toBe(true);
        expect(pulse.advance(0, true, 1, true, gate, world, [target], { origin: organ })).toBeUndefined();
        grid.removeCircle({ x: 400, y: 256 }, 32);
        expect(session.getSnapshot().gateFortifications.ascended).toBe(true);
    });
    it.each(["crimson-dominion", "abyssal-dominion", "infernal-brood"] as const)("V1 zachowuje progresję %s bez wirtualnej drogi przy 70%% i 90%%", specialization => {
        const session = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650,
            hellRoots: { mode: "network", experiment: false } });
        session.applyGateUpgrade("infernal_pulse");
        session.updateCorruption(0.05, "active"); session.chooseCorruptionSpecialization(specialization);
        session.updateCorruption(0.7, "inactive");
        session.collectSouls(1000);
        expect(session.getSnapshot().pendingLevelUps).toBeGreaterThan(0);
        const grid = new CorruptionGrid({ worldWidth: 1000, worldHeight: 1000, cellSize: 32 });
        grid.addCircle(gate, 100);
        const network = new HellRootsConnectivity();
        expect(network.resolve(grid, gate, organ, 0, () => false).operationalConnected).toBe(false);
        session.updateCorruption(0.9, "inactive"); session.updateCorruption(0.01, "inactive");
        const snapshot = session.getSnapshot();
        expect(snapshot.corruption).toMatchObject({ stage: "hell-claims-all", specialization });
        expect(snapshot.gateFortifications.ascended).toBe(true);
        expect(network.resolve(grid, gate, organ, 0, () => false).operationalConnected).toBe(false);
        expect(snapshot.hellRoots).toEqual({ mode: "network", experiment: false });
    });

});
