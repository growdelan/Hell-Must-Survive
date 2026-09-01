import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    CorruptionActionVfx,
    getCorruptionShowcaseSteps,
    getCorruptionVfxFrame,
    getRiftLifecycleVariant,
} from "./CorruptionActionVfx";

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
    image.setScale = vi.fn((scaleX: number, scaleY = scaleX) => {
        image.scaleX = scaleX;
        image.scaleY = scaleY;
        return image;
    });
    for (const method of [
        "setDepth", "setTexture", "setPosition", "setDisplaySize", "setRotation", "clearTint", "setAlpha", "destroy",
    ]) {
        image[method] = vi.fn(() => image);
    }
    return image;
}

describe("rasterowe VFX specjalizacji Corruption", () => {
    it("mapuje każdą rodzinę na osobny arkusz i osiem odrębnych klatek", () => {
        const crimson = Array.from({ length: 8 }, (_unused, frame) => getCorruptionVfxFrame(([
            "crimson-activation", "crimson-regeneration", "crimson-death-heal", "crimson-shield",
            "crimson-threshold", "crimson-suppressed", "crimson-stain", "crimson-selection",
        ] as const)[frame]!));
        const abyssal = getCorruptionVfxFrame("abyssal-rift-active");
        const infernal = getCorruptionVfxFrame("infernal-spikes");

        expect(crimson.map(({ frame }) => frame)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
        expect(new Set([crimson[0]!.textureKey, abyssal.textureKey, infernal.textureKey]).size).toBe(3);
    });

    it("pokazuje narodziny, aktywność i zanik riftu bez wpływania na jego czas domenowy", () => {
        expect(getRiftLifecycleVariant(1_000, 1_000)).toBe("abyssal-rift-birth");
        expect(getRiftLifecycleVariant(600, 1_000)).toBe("abyssal-rift-active");
        expect(getRiftLifecycleVariant(100, 1_000)).toBe("abyssal-rift-collapse");
    });

    it("prowadzi showcase każdej specjalizacji przez progi 5/20/40/70", () => {
        for (const specialization of ["crimson-dominion", "abyssal-dominion", "infernal-brood"] as const) {
            expect(new Set(getCorruptionShowcaseSteps(specialization).map(({ coverage }) => coverage)))
                .toEqual(new Set([0.05, 0.2, 0.4, 0.7]));
        }
    });

    it("utrzymuje pełną pulę mobile oraz pauzuje i niszczy jej efekty", () => {
        const images: Array<Record<string, any>> = [];
        const tween = { pause: vi.fn(), resume: vi.fn() };
        let tweenTarget: Record<string, any> | undefined;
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
                    tweenTarget = config.targets;
                    return tween;
                }),
                getTweensOf: vi.fn((image: Record<string, any>) => image === tweenTarget ? [tween] : []),
                killTweensOf: vi.fn(),
            },
        };
        const transientLimit = 21;
        const persistentLimit = 60 + 2 + 3 + 2;
        const vfx = new CorruptionActionVfx(scene as never, transientLimit, persistentLimit);

        for (let index = 0; index < persistentLimit; index += 1) {
            vfx.render("infernal-fire", { x: index, y: index }, 92);
        }
        expect(images).toHaveLength(transientLimit + persistentLimit);
        expect(images.slice(transientLimit).filter(({ visible }) => visible)).toHaveLength(persistentLimit);

        vfx.beginFrame();
        expect(images.slice(transientLimit).some(({ visible }) => visible)).toBe(false);
        vfx.renderUnder("crimson-regeneration", { x: 2, y: 3 }, 135);
        expect(images[transientLimit]!.setDepth).toHaveBeenLastCalledWith(1.85);
        vfx.play("infernal-spikes-impact", { x: 4, y: 6 }, 88);
        expect(images[0]!.setDepth).toHaveBeenLastCalledWith(3.72);
        vfx.setPaused(true);
        vfx.setPaused(false);
        vfx.destroy();

        expect(tween.pause).toHaveBeenCalledOnce();
        expect(tween.resume).toHaveBeenCalledOnce();
        expect(images.every((image) => image.destroy.mock.calls.length === 1)).toBe(true);
    });
});
