import { writeFileSync } from "node:fs";
import { CorruptionGrid } from "../../src/corruption/CorruptionGrid";
import { HellRootsConnectivity } from "../../src/hellRoots/HellRootsConnectivity";
import { createHellRootsFixture } from "../../src/hellRoots/HellRootsFixture";
import { getGateBounds } from "../../src/combat/GateGeometry";
const gate = getGateBounds({ x: 1200, y: 800 });
const scenarios = ["fixture", "full-grid", "grid-mutation"] as const;
const results = scenarios.map(scenario => {
    const grid = new CorruptionGrid({ worldWidth: 2400, worldHeight: 1600, cellSize: 40 });
    const fixture = createHellRootsFixture(41001, gate, { width: 2400, height: 1600 }, 40);
    if (scenario === "fixture") for (const cell of fixture.cells) grid.addCell(cell.column, cell.row);
    else for (let row = 0; row < 40; row++) for (let column = 0; column < 60; column++) grid.addCell(column, row);
    const network = new HellRootsConnectivity(); const rawMs: number[] = [];
    for (let i = 0; i < 2200; i++) {
        if (scenario === "grid-mutation") {
            grid.removeCircle({ x: 2399, y: 1599 }, 1); grid.addCell(59,39);
        }
        const start = performance.now();
        network.resolve(grid, gate, fixture.organ, i, point => Math.hypot(point.x - 1460, point.y - 812) < 70);
        if (i >= 200) rawMs.push(performance.now() - start);
    }
    const sorted = [...rawMs].sort((a,b) => a-b);
    return { scenario, cells: grid.getCells().length, warmup: 200, rawMs,
        p95: sorted[Math.ceil(sorted.length * .95)-1], p99: sorted[Math.ceil(sorted.length * .99)-1] };
});
const report = { environment: { node: process.version, platform: process.platform, arch: process.arch }, results };
writeFileSync(process.argv[2] ?? "/tmp/hell-roots-network.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(results.map(({rawMs, ...result}) => ({...result, samples: rawMs.length})), null, 2));
