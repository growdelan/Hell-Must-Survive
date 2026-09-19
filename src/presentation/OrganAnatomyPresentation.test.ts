import { afterEach, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
import { OrganAnatomyPresentation } from "./OrganAnatomyPresentation";
import type { HellOrganSnapshot } from "../hellRoots/HellOrgans";

afterEach(() => vi.unstubAllGlobals());

it("zachowuje skalę i pivot wydłużonego Języka przy przejściu atak → recovery w reduced motion", () => {
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) });
    const display: Record<string, any> = {};
    for (const name of ["setDepth", "setVisible", "setFrame", "setOrigin", "setPosition", "setDisplaySize", "setAlpha", "setTint"])
        display[name] = vi.fn(() => display);
    const effects = { setDepth: () => effects, clear: vi.fn() };
    const addFrame = vi.fn();
    const scene = { textures: { get: () => ({ getSourceImage: () => ({ width: 1254, height: 1254 }), has: () => false, add: addFrame }) },
        add: { image: () => display, graphics: () => effects } };
    const view = new OrganAnatomyPresentation(scene as never, "tongue", "tongue");
    expect(addFrame).toHaveBeenCalledWith("attack", 0, 0, 627, 752, 627);
    expect(addFrame).toHaveBeenCalledWith("recovery", 0, 752, 627, 502, 627);
    const organ = { type: "tongue", available: true, position: { x: 100, y: 200 } } as HellOrganSnapshot;
    const state = { cooldownMs: 1000, activation: 1, preparing: false, flashMs: 600, radius: 230, targets: [] };
    view.render(organ, state, 1000, true);
    expect(display.setOrigin).toHaveBeenLastCalledWith(313.5 / 752, 0.5);
    expect(display.setDisplaySize).toHaveBeenLastCalledWith(150 * 752 / 627, 150);
    view.render(organ, { ...state, flashMs: 0 }, 2000, true);
    expect(display.setOrigin).toHaveBeenLastCalledWith(188.5 / 502, 0.5);
    expect(display.setDisplaySize).toHaveBeenLastCalledWith(150 * 502 / 627, 150);
    view.render(organ, state, 2000, false);
    expect(display.setVisible).toHaveBeenLastCalledWith(false);
    expect(effects.clear).toHaveBeenCalledTimes(3);
});
