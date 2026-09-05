import { describe, expect, it } from "vitest";

import { createMetaPactView } from "./MetaPactPresentation";

describe("prezentacja Paktów w Kuźni", () => {
    it("wyjaśnia ryzyko zablokowanego Paktu zamiast ukrywać jego działanie", () => {
        const view = createMetaPactView("broken-bastion", 0, 0);
        expect(view.effect).toBe("Ranga I: Wrota: -10% maks. i startowego HP");
        expect(view.progress).toContain("pierwsze zwycięstwo");
        expect(createMetaPactView("blood-price", 1, 0).progress).toContain("Wygraj z rangą 1, aby odblokować 2");
    });

    it("pokazuje brak efektu przy wybranej randze zero mimo odblokowanej rangi III", () => {
        expect(createMetaPactView("broken-bastion", 3, 0)).toEqual({
            effect: "Wrota: -0% maks. i startowego HP",
            progress: "Wybrano 0 · odblokowano do 3",
        });
    });
});
