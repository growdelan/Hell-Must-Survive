import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import { GateActionVfx } from "./GateActionVfx";

function createImage(): Record<string, any> {
    const image: Record<string, any> = {
        visible: false,
        scaleX: 1,
        scaleY: 1,
    };
    image.setVisible = vi.fn((visible: boolean) => {
        image.visible = visible;
        return image;
    });
    image.setPosition = vi.fn((x: number, y: number) => {
        image.x = x;
        image.y = y;
        return image;
    });
    image.setScale = vi.fn((scaleX: number, scaleY = scaleX) => {
        image.scaleX = scaleX;
        image.scaleY = scaleY;
        return image;
    });
    for (const method of [
        "setTexture", "setDisplaySize", "setRotation", "setDepth", "setAlpha", "setTint", "clearTint",
        "setAngle", "destroy", "setFrame", "setOrigin",
    ]) {
        image[method] = vi.fn(() => image);
    }
    return image;
}

describe("pula VFX Wrót", () => {
    it("nie nadpisuje aktywnego wybuchu po zapełnieniu puli; zwalnia sloty po wznowieniu", () => {
        const images: Array<Record<string, any>> = [];
        const tweens = new Map<Record<string, any>, { pause: ReturnType<typeof vi.fn>; resume: ReturnType<typeof vi.fn> }>();
        const scene = {
            add: {
                image: vi.fn(() => {
                    const image = createImage();
                    images.push(image);
                    return image;
                }),
            },
            tweens: {
                add: vi.fn((config: { targets: Record<string, any> }) => {
                    const tween = { pause: vi.fn(), resume: vi.fn() };
                    tweens.set(config.targets, tween);
                    return tween;
                }),
                getTweensOf: vi.fn((target: Record<string, any>) => {
                    const tween = tweens.get(target);
                    return tween === undefined ? [] : [tween];
                }),
                killTweensOf: vi.fn((target: Record<string, any>) => tweens.delete(target)),
            },
        };
        const vfx = new GateActionVfx(scene as never, 8);

        for (let index = 0; index < 8; index += 1) {
            vfx.play("infernal-artillery", { x: index, y: index }, 100, 3, false);
        }
        vfx.play("infernal-artillery", { x: 99, y: 99 }, 100, 3, true);

        expect(images).toHaveLength(8);
        expect(images.filter(({ visible }) => visible)).toHaveLength(8);
        expect(images[0]).toMatchObject({ x: 0, y: 0 });
        vfx.setPaused(true);
        vfx.beginFrame(600);
        expect(images.filter(({ visible }) => visible)).toHaveLength(8);
        vfx.setPaused(false);
        vfx.beginFrame(600);
        expect(images.some(({ visible }) => visible)).toBe(false);
        vfx.play("infernal-artillery", { x: 99, y: 99 }, 100, 3, true);
        expect(images[0]).toMatchObject({ x: 99, y: 99, visible: true });

        const gate = createImage();
        gate.scaleX = 2;
        gate.scaleY = 3;
        vfx.react(gate as never, "hit");
        const gateTween = tweens.get(gate)!;
        vfx.setPaused(true);
        vfx.setPaused(false);
        vfx.resetGate(gate as never);

        expect([...tweens.values()].every((tween) => tween.pause.mock.calls.length === 1)).toBe(true);
        expect([...tweens.values()].every((tween) => tween.resume.mock.calls.length === 1)).toBe(true);
        expect(gateTween.pause).toHaveBeenCalledOnce();
        expect(gateTween.resume).toHaveBeenCalledOnce();
        expect(gate.setScale).toHaveBeenLastCalledWith(2, 3);
        expect(gate.setAlpha).toHaveBeenLastCalledWith(1);

        vfx.destroy();
        expect(images.every((image) => image.destroy.mock.calls.length === 1)).toBe(true);
    });
});
