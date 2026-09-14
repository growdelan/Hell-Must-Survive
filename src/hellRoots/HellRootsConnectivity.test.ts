import { describe, expect, it } from "vitest";
import { CorruptionGrid } from "../corruption/CorruptionGrid";
import { getGateBounds } from "../combat/GateGeometry";
import { HellRootsConnectivity, HellRootsSuppression } from "./HellRootsConnectivity";

const gate = { x: 16, y: 80, width: 32, height: 32 };
const organ = { x: 240, y: 80 };
const fresh = (): CorruptionGrid => new CorruptionGrid({ worldWidth: 512, worldHeight: 512, cellSize: 32 });
const connected = (): CorruptionGrid => {
    const grid = fresh();
    for (let column = 0; column <= 6; column++) grid.addCell(column, 2);
    return grid;
};

describe("sieć rzeczywistego skażenia", () => {
    it("rewizje zmieniają się tylko przy rzeczywistych mutacjach każdą ścieżką", () => {
        const grid = fresh();
        grid.addCell(-1, 0); grid.addCircle({ x: NaN, y: 0 }, 10); grid.removeCircle(organ, 10);
        expect(grid.revision).toBe(0);
        grid.addCell(0, 0); expect(grid.revision).toBe(1);
        grid.addCell(0, 0); expect(grid.revision).toBe(1);
        grid.addCircle({ x: 16, y: 16 }, 5); expect(grid.revision).toBe(1);
        grid.addCircle(organ, 50); expect(grid.revision).toBe(2);
        grid.removeCircle(organ, 50); expect(grid.revision).toBe(3);
        grid.removeCircle(organ, 50); expect(grid.revision).toBe(3);
    });
    it("nie dopisuje drogi, nie łączy po skosie i używa kontaktu koło–komórka", () => {
        const grid = fresh();
        const network = new HellRootsConnectivity();
        grid.addCell(0, 2); grid.addCell(1, 3); grid.addCell(2, 4);
        expect(network.resolve(grid, gate, { x: 100, y: 145 }, 0, () => false).topologicalConnected).toBe(false);
        grid.addCell(1, 2); grid.addCell(2, 3);
        expect(network.resolve(grid, gate, { x: 100, y: 145 }, 0, () => false).operationalConnected).toBe(true);
        const line = connected();
        expect(network.resolve(line, gate, { x: 256, y: 80 }, 0, () => false).topologicalConnected).toBe(true);
        expect(network.resolve(line, gate, { x: 256.01, y: 80 }, 0, () => false).topologicalConnected).toBe(false);
        expect(line.size).toBe(7);
    });
    it("używa pełnego rzeczywistego GateBounds bez ozdobnego marginesu", () => {
        const grid = fresh();
        const realGate = getGateBounds({ x: 256, y: 256 });
        const network = new HellRootsConnectivity();
        grid.addCell(8, 4);
        expect(network.resolve(grid, realGate, { x: 272, y: 120 }, 0, () => false).topologicalConnected).toBe(true);
        const disconnected = fresh(); disconnected.addCell(8, 3);
        expect(network.resolve(disconnected, realGate, { x: 272, y: 100 }, 0, () => false).topologicalConnected).toBe(false);
    });
    it("oddziela topologię od tłumienia i odnawia cache po ruchu oraz wygaśnięciu", () => {
        const grid = connected();
        const network = new HellRootsConnectivity();
        const revisions = new HellRootsSuppression();
        let zones = [{ x: 112, y: 80, radius: 10 }];
        const suppressed = (p: { x: number; y: number }): boolean => zones.some(z => Math.hypot(p.x-z.x, p.y-z.y) <= z.radius);
        const resolve = () => network.resolve(grid, gate, organ, revisions.synchronize(zones), suppressed);
        const initial = resolve();
        expect(initial).toMatchObject({ topologicalConnected: true, operationalConnected: false });
        expect(resolve()).toBe(initial); expect(network.computations).toBe(1);
        zones = [{ x: 112, y: 150, radius: 10 }];
        expect(resolve().operationalConnected).toBe(true);
        zones = [{ ...organ, radius: 1 }];
        expect(resolve()).toMatchObject({ topologicalConnected: true, operationalConnected: false, organSuppressed: true });
        zones = []; expect(resolve().operationalConnected).toBe(true);
        expect(grid.revision).toBe(7);
    });
    it("wybiera stabilną rzeczywistą trasę obejścia bez tłumionej komórki", () => {
        const grid = connected();
        for (let column = 1; column <= 5; column++) grid.addCell(column, 1);
        const network = new HellRootsConnectivity();
        const result = network.resolve(grid, gate, organ, 1, p => p.x === 112 && p.y === 80);
        expect(result.operationalConnected).toBe(true);
        expect(result.path.some(cell => cell.column === 3 && cell.row === 2)).toBe(false);
        for (let i = 1; i < result.path.length; i++) {
            const a = result.path[i - 1]!; const b = result.path[i]!;
            expect(Math.abs(a.column - b.column) + Math.abs(a.row - b.row)).toBe(1);
        }
        const reverse = fresh();
        for (const cell of grid.getCells().reverse()) reverse.addCell(cell.column, cell.row);
        expect(new HellRootsConnectivity().resolve(reverse, gate, organ, 1, p => p.x === 112 && p.y === 80).path).toEqual(result.path);
    });
    it("unieważnia cache przy zmianie geometrii i odrzuca nieskończone wejście", () => {
        const grid = connected(); const network = new HellRootsConnectivity();
        expect(network.resolve(grid, gate, organ, 0, () => false).operationalConnected).toBe(true);
        expect(network.resolve(grid, gate, { x: 400, y: 80 }, 0, () => false).operationalConnected).toBe(false);
        expect(() => network.resolve(grid, gate, organ, NaN, () => false)).toThrow();
    });
});
