import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({
    default: { Animations: { Events: { ANIMATION_COMPLETE: "animationcomplete" } } },
}));

import { LeviathanActionVfx, ReusableVfxSlotPool } from "./LeviathanActionVfx";

function createDisplayObject(scene: object): Record<string, any> {
    const object: Record<string, any> = {
        scene,
        anims: {
            pause: vi.fn(),
            resume: vi.fn(),
            stop: vi.fn(),
            play: vi.fn(),
        },
    };
    for (const method of [
        "setDepth", "setVisible", "setStrokeStyle", "setPosition", "setScale", "setAlpha", "setTexture",
        "setDisplaySize", "setRotation", "clearTint", "removeAllListeners", "once", "destroy",
    ]) {
        object[method] = vi.fn(() => object);
    }
    return object;
}

describe("pula VFX Lewiatana", () => {
    it("nie nadpisuje aktywnego efektu i resetuje wszystkie sloty między runami", () => {
        const pool = new ReusableVfxSlotPool(2);
        expect(pool.acquire()).toBe(0);
        expect(pool.acquire()).toBe(1);
        expect(pool.acquire()).toBeUndefined();
        pool.release(0);
        expect(pool.acquire()).toBe(0);
        pool.reset();
        expect(pool.activeCount).toBe(0);
        expect(pool.acquire()).toBe(0);
    });

    it("pauzuje i usuwa animacje, listenery oraz tweens przy resecie", () => {
        const sprites: Array<Record<string, any>> = [];
        const strikes: Array<Record<string, any>> = [];
        const tween = { pause: vi.fn(), resume: vi.fn(), remove: vi.fn() };
        const scene = {
            anims: {
                exists: vi.fn(() => false),
                create: vi.fn(),
                generateFrameNumbers: vi.fn(() => []),
            },
            add: {
                sprite: vi.fn(() => {
                    const sprite = createDisplayObject(scene);
                    sprites.push(sprite);
                    return sprite;
                }),
                circle: vi.fn(() => {
                    const strike = createDisplayObject(scene);
                    strikes.push(strike);
                    return strike;
                }),
            },
            tweens: { add: vi.fn(() => tween) },
        };
        const vfx = new LeviathanActionVfx(scene as never);
        vfx.playBasicStrike({ x: 0, y: 0 }, { x: 10, y: 10 });
        vfx.playGluttony("devour", { x: 4, y: 6 });

        vfx.setPaused(true);
        vfx.setPaused(false);
        vfx.reset();

        expect(tween.pause).toHaveBeenCalledOnce();
        expect(tween.resume).toHaveBeenCalledOnce();
        expect(tween.remove).toHaveBeenCalledOnce();
        expect(sprites[0]!.anims.pause).toHaveBeenCalledOnce();
        expect(sprites[0]!.anims.resume).toHaveBeenCalledOnce();
        expect(sprites[0]!.anims.stop).toHaveBeenCalledOnce();
        expect(sprites[0]!.removeAllListeners).toHaveBeenCalledWith("animationcomplete");
        expect(strikes[0]!.setVisible).toHaveBeenLastCalledWith(false);
    });

    it("nie odwołuje się do komponentu animacji po zniszczeniu obiektów przez lifecycle sceny", () => {
        const sprites: Array<Record<string, any>> = [];
        const strikes: Array<Record<string, any>> = [];
        const scene = {
            anims: {
                exists: vi.fn(() => false),
                create: vi.fn(),
                generateFrameNumbers: vi.fn(() => []),
            },
            add: {
                sprite: vi.fn(() => {
                    const sprite = createDisplayObject(scene);
                    sprites.push(sprite);
                    return sprite;
                }),
                circle: vi.fn(() => {
                    const strike = createDisplayObject(scene);
                    strikes.push(strike);
                    return strike;
                }),
            },
            tweens: { add: vi.fn() },
        };
        const vfx = new LeviathanActionVfx(scene as never);
        for (const sprite of sprites) {
            sprite.scene = undefined;
            sprite.anims = undefined;
        }
        for (const strike of strikes) {
            strike.scene = undefined;
        }

        expect(() => vfx.destroy()).not.toThrow();
        expect(sprites[0]!.destroy).not.toHaveBeenCalled();
        expect(strikes[0]!.destroy).not.toHaveBeenCalled();
    });
});
