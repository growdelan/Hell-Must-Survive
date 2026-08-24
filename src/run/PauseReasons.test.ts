import { describe, expect, it } from "vitest";

import { PauseReasons } from "./PauseReasons";

describe("PauseReasons", () => {
    it("nie wznawia gry, gdy pozostaje inny aktywny powód", () => {
        const pauses = new PauseReasons();

        pauses.set("manual", true);
        pauses.set("portrait", true);
        pauses.set("portrait", false);

        expect(pauses.isPaused).toBe(true);
        expect(pauses.reasons).toEqual(["manual"]);
    });

    it("wznawia grę dopiero po usunięciu ostatniego powodu", () => {
        const pauses = new PauseReasons();

        pauses.set("blur", true);
        pauses.set("portrait", true);
        pauses.set("blur", false);
        expect(pauses.isPaused).toBe(true);

        pauses.set("portrait", false);
        expect(pauses.isPaused).toBe(false);
    });

    it("przełącza ręczną pauzę niezależnie od pozostałych powodów", () => {
        const pauses = new PauseReasons();

        pauses.set("blur", true);
        pauses.toggle("manual");
        pauses.toggle("manual");

        expect(pauses.has("manual")).toBe(false);
        expect(pauses.isPaused).toBe(true);
    });

    it("nie wznawia aktywnego czasu po zamknięciu wyboru Corruption, gdy trwa inna pauza", () => {
        const pauses = new PauseReasons();
        pauses.set("corruptionChoice", true);
        pauses.set("portrait", true);
        pauses.set("corruptionChoice", false);

        expect(pauses.reasons).toEqual(["portrait"]);
        expect(pauses.isPaused).toBe(true);
    });

    it("utrzymuje świat zatrzymany przez cały handoff rozpoczęty Gate Draftem", () => {
        const pauses = new PauseReasons();
        pauses.set("gateDraft", true);
        pauses.set("corruptionChoice", true);
        pauses.set("corruptionChoice", false);

        expect(pauses.reasons).toEqual(["gateDraft"]);
        expect(pauses.isPaused).toBe(true);
    });

    it("nie zwalnia świata ani level-upu przed końcem prezentacji Ascension", () => {
        const pauses = new PauseReasons();
        pauses.set("gateAscension", true);
        pauses.set("levelUp", true);
        pauses.set("gateAscension", false);

        expect(pauses.reasons).toEqual(["levelUp"]);
        expect(pauses.isPaused).toBe(true);
    });
});
