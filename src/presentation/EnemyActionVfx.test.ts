import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    EnemyActionVfx,
    getEnemyImpactDepth,
    getEnemyImpactFrame,
    getEnemyImpactScalePlan,
    getEnemyTelegraphDepth,
} from "./EnemyActionVfx";

describe("skalowanie VFX przeciwników", () => {
    it("zachowuje docelową skalę wynikającą z display size zamiast wracać do skali tekstury", () => {
        expect(getEnemyImpactScalePlan(0.25, 0.5)).toEqual({
            startX: 0.175,
            startY: 0.35,
            endX: 0.3375,
            endY: 0.675,
        });
    });

    it("używa grafiki trafienia zamiast smugi lub pocisku dla fizycznych impaktów", () => {
        expect(getEnemyImpactFrame("arrow")).toBe(1);
        expect(getEnemyImpactFrame("charge")).toBe(1);
        expect(getEnemyImpactFrame("siege")).toBe(7);
    });

    it("renderuje aury Kapłana i Egzorcysty pod jednostkami", () => {
        expect(getEnemyTelegraphDepth("priest")).toBe(1.85);
        expect(getEnemyTelegraphDepth("exorcist")).toBe(1.85);
        expect(getEnemyImpactDepth("support")).toBe(1.85);
        expect(getEnemyImpactDepth("consecration")).toBe(1.85);
        expect(getEnemyImpactDepth("exorcism")).toBe(1.85);
        expect(getEnemyImpactDepth("melee")).toBeGreaterThan(3);
    });

    it("przywraca warstwę efektu śmierci po ponownym użyciu obiektu aury z puli", () => {
        const images: Array<Record<string, any>> = [];
        const tweenConfigs: Array<Record<string, any>> = [];
        const createImage = (): Record<string, any> => {
            const image: Record<string, any> = { visible: false, scaleX: 1, scaleY: 1 };
            for (const method of [
                "setDisplaySize", "setDepth", "setTexture", "setPosition", "setTint", "setAlpha", "setScale",
                "clearTint", "setRotation", "destroy",
            ]) {
                image[method] = vi.fn(() => image);
            }
            image.setVisible = vi.fn((visible: boolean) => {
                image.visible = visible;
                return image;
            });
            images.push(image);
            return image;
        };
        const scene = {
            add: { image: vi.fn(createImage) },
            tweens: {
                add: vi.fn((config: Record<string, any>) => {
                    tweenConfigs.push(config);
                    return {};
                }),
                killTweensOf: vi.fn(),
                getTweensOf: vi.fn(() => []),
            },
        };
        const vfx = new EnemyActionVfx(scene as never, 0, 0);
        const firstImpact = images[6]!;

        vfx.playImpact("priest", { x: 10, y: 20 }, 120, "support");
        expect(firstImpact.setDepth).toHaveBeenLastCalledWith(1.85);
        tweenConfigs.at(-1)!.onComplete();

        vfx.playDeath("priest", { x: 10, y: 20 }, 80);
        expect(firstImpact.setDepth).toHaveBeenLastCalledWith(4.1);
    });
});
