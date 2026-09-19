import type { WorldPoint } from "../combat/Combat";
import type { GateBounds } from "../combat/LateEnemyBehaviors";
import { deriveSeed, SeededRandom } from "../progression/SeededRandom";

export interface HellRootsPlacementInput {
    active: boolean;
    ownsPulse: boolean;
    gate: GateBounds;
    world: { width: number; height: number };
    obstacles: readonly GateBounds[];
    markers: readonly (WorldPoint & { radius: number })[];
    clearance?: number;
    distanceRange?: readonly [number, number];
}
export type HellRootsPlacementResult = { readonly state: "waiting" } | { readonly state: "placement_failed" }
    | { readonly state: "placed"; readonly organ: WorldPoint };
export class HellRootsPlacement {
    private result: HellRootsPlacementResult = Object.freeze({ state: "waiting" });
    public constructor(private readonly seed: number, private readonly stream = "hell-roots-placement") {}
    public resolve(input: HellRootsPlacementInput): HellRootsPlacementResult {
        if (this.result.state !== "waiting" || !input.active || !input.ownsPulse) return this.result;
        const { gate, world, obstacles, markers } = input;
        const clearance = input.clearance ?? 96;
        const [minDistance, maxDistance] = input.distanceRange ?? [250, 450];
        const validRect = (rect: GateBounds): boolean => [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite)
            && rect.width > 0 && rect.height > 0;
        if (![minDistance, maxDistance].every(Number.isFinite) || minDistance <= 0 || maxDistance < minDistance
            || !Number.isFinite(clearance) || clearance <= 0 || !Number.isSafeInteger(this.seed) || this.seed <= 0 || !validRect(gate)
            || ![world.width, world.height].every(n => Number.isFinite(n) && n > 0)
            || obstacles.some(rect => !validRect(rect))
            || markers.some(marker => ![marker.x, marker.y, marker.radius].every(Number.isFinite) || marker.radius < 0)) {
            this.result = Object.freeze({ state: "placement_failed" }); return this.result;
        }
        const candidates: WorldPoint[] = [];
        const random = new SeededRandom(deriveSeed(this.seed, this.stream));
        for (let i = 0; i < 64; i++) {
            const angle = (i + random.next()) * Math.PI * 2 / 64;
            const dx = Math.cos(angle); const dy = Math.sin(angle);
            const distance = minDistance + random.next() * (maxDistance - minDistance);
            let low = 0; let high = Math.hypot(gate.width / 2, gate.height / 2) + distance;
            // Odległość od prostokątnego obrysu, również dla kierunków ukośnych.
            for (let step = 0; step < 32; step++) {
                const middle = (low + high) / 2;
                const gap = Math.hypot(Math.max(0, Math.abs(dx * middle) - gate.width / 2),
                    Math.max(0, Math.abs(dy * middle) - gate.height / 2));
                if (gap < distance) low = middle; else high = middle;
            }
            candidates.push({ x: gate.x + dx * high, y: gate.y + dy * high });
        }
        const organ = random.shuffle(candidates).find(point => {
            if (point.x < clearance || point.y < clearance || point.x > world.width - clearance || point.y > world.height - clearance) return false;
            const intersects = (rect: GateBounds): boolean => {
                const x = Math.max(rect.x - rect.width / 2, Math.min(point.x, rect.x + rect.width / 2));
                const y = Math.max(rect.y - rect.height / 2, Math.min(point.y, rect.y + rect.height / 2));
                return Math.hypot(point.x - x, point.y - y) <= clearance;
            };
            return ![gate, ...obstacles].some(intersects)
                && !markers.some(marker => Math.hypot(point.x - marker.x, point.y - marker.y) <= clearance + marker.radius);
        });
        this.result = organ ? Object.freeze({ state: "placed", organ: Object.freeze(organ) }) : Object.freeze({ state: "placement_failed" });
        return this.result;
    }
}
