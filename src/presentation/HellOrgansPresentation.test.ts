import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
import { HellOrgansPresentation } from "./HellOrgansPresentation";
import { HellOrgans } from "../hellRoots/HellOrgans";
import { SiegeLung } from "../hellRoots/SiegeLung";
import { InfernalArtilleryRuntime } from "../combat/InfernalArtillery";
import { HellRootsConnectivity } from "../hellRoots/HellRootsConnectivity";
import { CorruptionGrid } from "../corruption/CorruptionGrid";

function createDisplay(): Record<string, any> {
    const display: Record<string, any> = { visible: false };
    display.setVisible = (visible: boolean) => { display.visible = visible; return display; };
    display.setRotation = (rotation: number) => { display.rotation = rotation; return display; };
    for (const method of ["setPosition", "setDisplaySize", "setDepth", "setOrigin", "setAlpha", "setTint", "setFrame", "setText", "once", "destroy"])
        display[method] = () => display;
    return display;
}

afterEach(() => vi.unstubAllGlobals());
describe("prezentacja organów", () => {
    it.each([{ x: -1, y: 0 }, { x: 0, y: -1 }])("zachowuje kierunek natychmiastowej salwy $x/$y po zużyciu przygotowania", direction => {
        vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) });
        const images: Array<Record<string, any>> = [];
        const scene = {
            textures: {
                get: () => ({ getSourceImage: () => ({ width: 100, height: 100 }), has: () => true }),
                createCanvas: () => ({ key: "routes", context: { clearRect() {}, save() {}, scale() {}, restore() {} }, refresh() {} }),
            },
            add: {
                image: () => { const image = createDisplay(); images.push(image); return image; },
                text: () => createDisplay(),
            },
            physics: { world: { bounds: { x: 0, y: 0, width: 2400, height: 1600 } } },
        };
        const presentation = new HellOrgansPresentation(scene as never);
        const organs = new HellOrgans(1);
        organs.place({ active: true, ownsPulse: false, gate: { x: 1200, y: 800, width: 246, height: 228 },
            world: { width: 2400, height: 1600 }, obstacles: [], markers: [] }, { artillery: true, maw: false });
        const origin = organs.position("artillery")!;
        organs.connect("artillery", new HellRootsConnectivity().resolve(
            new CorruptionGrid({ worldWidth: 2400, worldHeight: 1600, cellSize: 32 }),
            { x: 1200, y: 800, width: 246, height: 228 }, origin, 0, () => false));
        const lung = new SiegeLung();
        lung.advance(0, { x: origin.x - direction.x * 100, y: origin.y - direction.y * 100 }, origin);
        lung.advance(0, { x: origin.x + direction.x * 100, y: origin.y + direction.y * 100 }, origin);
        const preparation = lung.snapshot!;
        const runtime = new InfernalArtilleryRuntime();
        const salvo = runtime.advance(0, true, 1, false, { x: 0, y: 0 },
            [{ id: 1, x: origin.x + direction.x * 50, y: origin.y + direction.y * 50, hp: 100, isElite: false, isGateAttacker: false }],
            { origin, direction: preparation.direction });
        expect(salvo.fired).toBe(1);
        expect(salvo.projectiles[0]).toMatchObject(origin);
        presentation.fired(0, preparation.direction);
        lung.consume();
        expect(lung.snapshot).toBeUndefined();
        presentation.render(organs, lung.snapshot, 0, true, undefined, false);
        expect(images[1]!.rotation).toBeCloseTo(Math.atan2(direction.y, direction.x));
        expect(images[4]!.visible).toBe(true);
        expect(images[4]!.rotation).toBeCloseTo(Math.atan2(direction.y, direction.x));
        presentation.render(organs, lung.snapshot, 300, true, undefined, false);
        expect(images[1]!.rotation).toBeCloseTo(Math.atan2(direction.y, direction.x));
        expect(images[4]!.visible).toBe(false);
    });
});
