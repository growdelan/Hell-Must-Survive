import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    GabrielActionVfx,
    getGabrielAttackGeometry,
    getGabrielEffectDepth,
    getGabrielTelegraphDepth,
    getGabrielTelegraphGeometry,
    getGabrielVfxFrame,
} from "./GabrielActionVfx";
import { isPointInChargeLane } from "../combat/Gabriel";

describe("rasterowe VFX Sir Gabriela", () => {
    it("przypisuje odrębne klatki wszystkim atakom i zdarzeniom", () => {
        expect([
            "charge", "wide-strike", "aura", "beam", "escort", "entry", "purge", "death",
        ].map((variant) => getGabrielVfxFrame(variant as Parameters<typeof getGabrielVfxFrame>[0])))
            .toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    });

    it("zachowuje mechaniczną długość 1,25 i szerokości lane bez geometrycznego telegraphu", () => {
        const charge = getGabrielTelegraphGeometry("charge", { x: 0, y: 0 }, { x: 400, y: 0 }, 0);
        const beam = getGabrielTelegraphGeometry("beam", { x: 0, y: 0 }, { x: 400, y: 0 }, 0);

        const playerBeyondDestination = { x: 480, y: 0 };
        expect(isPointInChargeLane(playerBeyondDestination, { x: 0, y: 0 }, { x: 400, y: 0 })).toBe(true);
        expect(charge.x + charge.width * 0.8).toBe(500);
        expect(beam.x + beam.width * 0.8).toBe(500);
        expect(charge.height * 0.75).toBe(116);
        expect(beam.height * 0.75).toBe(84);
        const trail = getGabrielAttackGeometry("charge", { x: 0, y: 0 }, { x: 400, y: 0 }, 0);
        expect(trail.x + trail.width * 0.8).toBe(400);
    });

    it("kotwiczy ukośny promień w źródle i nie przenosi go za przemieszczonym bossem", () => {
        const source = { x: 80, y: 120 };
        const target = { x: 380, y: 520 };
        const beam = getGabrielAttackGeometry("beam", source, target, 0);
        const charge = getGabrielAttackGeometry("charge", source, target, 0);
        source.x = target.x;
        source.y = target.y;
        expect([beam.x, beam.y]).toEqual([80, 120]);
        const tip = (geometry: typeof beam) => ({
            x: geometry.x + geometry.width * 0.8 * Math.cos(geometry.rotation),
            y: geometry.y + geometry.width * 0.8 * Math.sin(geometry.rotation),
        });
        expect(tip(beam).x).toBeCloseTo(455);
        expect(tip(beam).y).toBeCloseTo(620);
        expect(tip(charge).x).toBeCloseTo(target.x);
        expect(tip(charge).y).toBeCloseTo(target.y);
        const overlap = getGabrielAttackGeometry("beam", target, target, 0);
        expect(Number.isFinite(overlap.width) && Number.isFinite(overlap.rotation)).toBe(true);
    });

    it("renderuje aurę i oczyszczenie pod jednostkami, ale ataki nad nimi", () => {
        expect(getGabrielTelegraphDepth("aura")).toBe(0.55);
        expect(getGabrielTelegraphDepth("purge")).toBe(0.55);
        expect(getGabrielEffectDepth("aura")).toBe(0.55);
        expect(getGabrielEffectDepth("wide-strike")).toBeGreaterThan(3);
    });

    it("emituje impakt showcase raz przy wykonaniu ataku, a anulowanie usuwa oczekujący dźwięk", () => {
        const image: Record<string, unknown> = {};
        for (const method of ["setDepth", "setVisible", "destroy"]) image[method] = () => image;
        const scene = { add: { image: () => image }, tweens: { killTweensOf: vi.fn() } };
        const vfx = new GabrielActionVfx(scene as never);
        vi.spyOn(vfx, "renderTelegraph").mockImplementation(() => {});
        const order: string[] = [];
        vi.spyOn(vfx, "playAttack").mockImplementation(() => { order.push("visual"); });
        const impact = () => { order.push("audio"); };
        vfx.previewAttack("charge", { x: 0, y: 0 }, { x: 400, y: 0 }, 0, impact);
        vfx.beginFrame(90);
        vfx.beginFrame(1_109);
        expect(order).toEqual([]);
        vfx.beginFrame(1);
        vfx.beginFrame(500);
        expect(order).toEqual(["visual", "audio"]);
        vfx.previewAttack("beam", { x: 0, y: 0 }, { x: 400, y: 0 }, 0, impact);
        vfx.destroy();
        vfx.beginFrame(1_500);
        expect(order).toEqual(["visual", "audio"]);
    });
});
