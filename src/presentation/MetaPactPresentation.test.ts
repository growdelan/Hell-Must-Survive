import { describe, expect, it } from "vitest";

import { createMetaPactView } from "./MetaPactPresentation";

describe("prezentacja Paktów w Kuźni", () => {
    it("pokazuje brak efektu przy wybranej randze zero mimo odblokowanej rangi III", () => {
        expect(createMetaPactView("broken-bastion", 3, 0)).toEqual({
            effect: "Wrota: -0% maks. i startowego HP",
            progress: "Wybrano 0 · odblokowano do 3",
        });
    });
});
