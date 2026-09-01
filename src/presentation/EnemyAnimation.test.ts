import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import { EnemyAnimator, EnemyAnimationStateMachine } from "./EnemyAnimation";

describe("stan animacji standardowego przeciwnika", () => {
    it("zachowuje priorytet death > hit > attack > move > idle", () => {
        const state = new EnemyAnimationStateMachine();

        expect(state.resolve(0, false)).toBe("idle");
        expect(state.resolve(0, true)).toBe("move");
        expect(state.trigger("attack", 100)).toBe(true);
        expect(state.resolve(101, true)).toBe("attack");
        expect(state.trigger("hit", 120)).toBe(true);
        expect(state.resolve(121, true)).toBe("hit");
        expect(state.trigger("attack", 130)).toBe(false);
        expect(state.trigger("death", 140)).toBe(true);
        expect(state.resolve(141, true)).toBe("death");
        expect(state.trigger("hit", 150)).toBe(false);
    });

    it("resetuje śmierć i stan wymuszony przy ponownym użyciu obiektu z puli", () => {
        const state = new EnemyAnimationStateMachine();
        state.force("hit");
        state.trigger("death", 100);
        state.reset();

        expect(state.resolve(101, false)).toBe("idle");
        expect(state.trigger("attack", 102)).toBe(true);
    });

    it("po telegraphie pozwala ponownie uruchomić attack dokładnie na granicy execute", () => {
        const state = new EnemyAnimationStateMachine();
        state.trigger("attack", 0);
        expect(state.resolve(361, false)).toBe("idle");

        expect(state.trigger("attack", 850)).toBe(true);
        expect(state.resolve(851, false)).toBe("attack");
    });

    it("resetuje klatkę i tint bez nadpisania skali nadanej przez właściciela body", () => {
        const sprite = {
            anims: { stop: vi.fn() },
            setFrame: vi.fn(),
            clearTint: vi.fn(),
            setAlpha: vi.fn(),
            setAngle: vi.fn(),
        };
        sprite.setFrame.mockReturnValue(sprite);
        sprite.clearTint.mockReturnValue(sprite);
        sprite.setAlpha.mockReturnValue(sprite);
        sprite.setAngle.mockReturnValue(sprite);

        new EnemyAnimator(sprite as never, "penitent").reset();

        expect(sprite.setFrame).toHaveBeenCalledWith(0);
        expect(sprite.setAngle).toHaveBeenCalledWith(0);
    });
});
