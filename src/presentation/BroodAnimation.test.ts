import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    BroodAnimator,
    BroodAnimationStateMachine,
    getBroodDisplayWidth,
    setBroodAnimatorsPaused,
} from "./BroodAnimation";
import { broodAnimationTextureKeys } from "./GameArt";

describe("animacja pomiotu", () => {
    it("zachowuje priorytet narodzin, trafienia i śmierci nad ruchem", () => {
        const state = new BroodAnimationStateMachine();

        state.trigger("birth", 100);
        expect(state.resolve(200, true)).toBe("birth");
        expect(state.trigger("attack", 200)).toBe(false);
        expect(state.trigger("hit", 200)).toBe(true);
        expect(state.resolve(250, true)).toBe("hit");
        state.trigger("death", 260);
        expect(state.resolve(10_000, true)).toBe("death");
        expect(state.trigger("attack", 10_000)).toBe(false);
    });

    it("reset usuwa stan śmierci przed ponownym użyciem slotu", () => {
        const state = new BroodAnimationStateMachine();
        state.trigger("death", 0);
        state.reset();

        expect(state.resolve(1, false)).toBe("idle");
        expect(state.resolve(1, true)).toBe("move");
    });

    it("reset animatora czyści poprzedni typ, klatkę i tint puli", () => {
        const sprite = {
            anims: { stop: vi.fn() },
            setFrame: vi.fn(),
            clearTint: vi.fn(),
            setAlpha: vi.fn(),
            setAngle: vi.fn(),
            setTexture: vi.fn(),
            setDisplaySize: vi.fn(),
        };
        for (const method of ["setFrame", "clearTint", "setAlpha", "setAngle", "setTexture", "setDisplaySize"] as const) {
            sprite[method].mockReturnValue(sprite);
        }

        const animator = new BroodAnimator(sprite as never);
        animator.reset("parasite");
        animator.reset("larva");

        expect(sprite.setTexture).toHaveBeenLastCalledWith(broodAnimationTextureKeys.larva, 0);
        expect(sprite.setFrame).toHaveBeenLastCalledWith(0);
        expect(sprite.clearTint).toHaveBeenCalledTimes(2);
    });

    it("utrzymuje cztery rozpoznawalne skale typów", () => {
        const kinds = ["larva", "parasite", "hellspawn", "imp"] as const;
        expect(new Set(kinds.map(getBroodDisplayWidth)).size).toBe(4);
    });

    it("zatrzymuje i wznawia każdy aktywny animator puli", () => {
        const first = { setPaused: vi.fn() };
        const second = { setPaused: vi.fn() };

        setBroodAnimatorsPaused([first, undefined, second] as never, true);
        setBroodAnimatorsPaused([first, undefined, second] as never, false);

        expect(first.setPaused.mock.calls).toEqual([[true], [false]]);
        expect(second.setPaused.mock.calls).toEqual([[true], [false]]);
    });
});
