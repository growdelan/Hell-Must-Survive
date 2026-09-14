import type { EnemyRole } from "../combat/Combat";
import type { GateBounds } from "../combat/LateEnemyBehaviors";
import { CorruptionGrid } from "../corruption/CorruptionGrid";
import { getInfernalPulseProfile } from "../combat/InfernalPulse";
import { hellRootsParameters } from "./HellRootsConnectivity";

export const hellRootsFixtureRevision = "e0-1";
export const hellRootsDurationMs = 180_000;
export interface HellRootsSpawn { readonly atMs: number; readonly role: EnemyRole; readonly x: number; readonly y: number }
export function createHellRootsFixture(seed: 41001 | 41002, gate: GateBounds, world: { width: number; height: number }, cellSize: number) {
    if (![41001,41002].includes(seed) || ![gate.x,gate.y,gate.width,gate.height,world.width,world.height,cellSize].every(Number.isFinite)
        || gate.width <= 0 || gate.height <= 0 || world.width <= 0 || world.height <= 0 || cellSize <= 0)
        throw new Error("Niepoprawna geometria fixture’a Żywego Piekła.");
    const direction = seed === 41001 ? 1 : -1;
    const edge = gate.x + direction * gate.width / 2;
    const organ = { x: edge + direction * 320, y: gate.y };
    if (organ.x < 32 || organ.y < 32 || organ.x > world.width-32 || organ.y > world.height-32)
        throw new Error("Organ fixture’a poza światem.");
    const grid = new CorruptionGrid({ worldWidth: world.width, worldHeight: world.height, cellSize });
    const row = Math.floor(gate.y / cellSize);
    const edgeColumn = Math.floor(edge / cellSize);
    const organColumn = Math.floor(organ.x / cellSize);
    for (let r = row - 1; r <= row + 1; r++) {
        grid.addCell(edgeColumn, r);
        grid.addCell(edgeColumn - direction, r);
        grid.addCell(organColumn, r);
        grid.addCell(organColumn + direction, r);
    }
    const gap = { x: edge + direction * 160, y: gate.y };
    const repairKills = [90, 180, 270].map(distance => ({ x: edge + direction * distance, y: gate.y }));
    const spawns: HellRootsSpawn[] = [];
    for (const start of [5, 18, 32, 48, 64, 80, 95, 125, 142, 158, 172]) {
        const front = start < 45 || start >= 135 || start === 64 || start === 80;
        for (let index = 0; index < 2; index++) spawns.push({ atMs: start * 1000 + index * 900,
            role: "penitent", x: front ? organ.x + direction * 90 : gate.x - direction * 260,
            y: gate.y + (index === 0 ? -70 : 70) });
    }
    spawns.push({ atMs: 110_000, role: "exorcist", x: organ.x + direction * 120, y: organ.y });
    spawns.sort((a, b) => a.atMs - b.atMs);
    const base = { seed, revision: hellRootsFixtureRevision, balanceRevision: hellRootsParameters.balanceRevision,
        durationMs: hellRootsDurationMs, hp: { leviathan: 420, gate: 650 },
        upgrades: { "grasp-of-the-abyss": 1 }, pulse: getInfernalPulseProfile(1, false),
        cells: grid.getCells(), organ, gap, repairKills, spawns };
    let hash = 2166136261;
    for (const character of JSON.stringify(base)) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0;
    return Object.freeze({ ...base, presetHash: hash.toString(16).padStart(8, "0") });
}
export type HellRootsFixture = ReturnType<typeof createHellRootsFixture>;
