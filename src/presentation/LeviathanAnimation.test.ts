import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));

import {
    getLeviathanReactionTweenPlan,
    LeviathanAnimationStateMachine,
    resolveLeviathanShowcase,
    resolveLeviathanShowcaseOptions,
} from "./LeviathanAnimation";

describe("stan animacji Lewiatana", () => {
    it("respektuje priorytet death > hit > attack > move > idle i aktywny czas", () => {
        const state = new LeviathanAnimationStateMachine();

        expect(state.resolve(0, false)).toBe("idle");
        expect(state.resolve(0, true)).toBe("move");
        expect(state.trigger("attack", 100)).toBe(true);
        expect(state.resolve(200, true)).toBe("attack");
        expect(state.trigger("hit", 200)).toBe(true);
        expect(state.trigger("attack", 210)).toBe(false);
        expect(state.resolve(300, true)).toBe("hit");
        expect(state.resolve(441, true)).toBe("move");
        expect(state.trigger("death", 450)).toBe(true);
        expect(state.trigger("hit", 460)).toBe(false);
        expect(state.resolve(10_000, true)).toBe("death");
    });

    it("po resecie nie dziedziczy śmierci ani wymuszonego showcase", () => {
        const state = new LeviathanAnimationStateMachine();
        state.force("death");
        expect(state.resolve(0, false)).toBe("death");
        state.reset();
        expect(state.resolve(0, false)).toBe("idle");
    });

    it("udostępnia showcase wyłącznie w developmencie", () => {
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=gluttony")).toBe("gluttony");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=leviathan-hit")).toBe("leviathan-hit");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=enemy-siege-engine"))
            .toBe("enemy-siege-engine");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=brood")).toBe("brood");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=gabriel")).toBe("gabriel");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=crimson-dominion"))
            .toBe("crimson-dominion");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=abyssal-dominion"))
            .toBe("abyssal-dominion");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=infernal-brood"))
            .toBe("infernal-brood");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=world")).toBe("world");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=gate-fire")).toBe("gate-fire");
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=gate-maw-brand")).toBe("gate-maw-brand");
        expect(resolveLeviathanShowcase(false, "?presentationShowcase=abyss")).toBeUndefined();
        expect(resolveLeviathanShowcase(true, "?presentationShowcase=unknown")).toBeUndefined();
        expect(resolveLeviathanShowcaseOptions(
            true,
            "?presentationShowcase=abyss&presentationRank=2&presentationHybrid=1&presentationAscended=1",
        )).toEqual({ showcase: "abyss", rank: 2, hybrid: true, ascended: true });
        expect(resolveLeviathanShowcaseOptions(true, "?presentationShowcase=gluttony&presentationRank=9"))
            .toEqual({ showcase: "gluttony", rank: 3, hybrid: false, ascended: false });
    });

    it("dodaje ruch reakcji hit i death bez skalowania fizycznego sprite'a", () => {
        expect(getLeviathanReactionTweenPlan("hit")).toEqual({ alpha: 0.55, angle: -5, duration: 120, yoyo: true });
        expect(getLeviathanReactionTweenPlan("death")).toEqual({ alpha: 0.28, angle: 14, duration: 420, yoyo: false });
        expect(getLeviathanReactionTweenPlan("attack")).toBeUndefined();
    });
});
