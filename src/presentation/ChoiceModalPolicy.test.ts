import { describe, expect, it } from "vitest";

import { isChoiceModalBlocked, resolveChoiceGamepadEdges, shouldShowPauseMessage } from "./ChoiceModalPolicy";

describe("polityka nakładających się pauz modala wyboru", () => {
    it("pozostawia modal aktywny dla jego własnego powodu pauzy", () => {
        expect(isChoiceModalBlocked(["corruptionChoice"], "corruptionChoice")).toBe(false);
        expect(isChoiceModalBlocked(["levelUp"], "levelUp")).toBe(false);
        expect(isChoiceModalBlocked(["gateDraft"], "gateDraft")).toBe(false);
    });

    it("utrzymuje handoff wyborów pod wspólną blokadą Gate Draft", () => {
        expect(isChoiceModalBlocked(["gateDraft", "corruptionChoice"], "corruptionChoice")).toBe(false);
        expect(isChoiceModalBlocked(["gateDraft", "levelUp"], "levelUp")).toBe(false);
        expect(isChoiceModalBlocked(["gateDraft", "levelUp", "manual"], "levelUp")).toBe(true);
    });

    it.each(["manual", "blur", "portrait", "settings"] as const)(
        "ukrywa i blokuje wybór Corruption przy nadrzędnej pauzie %s",
        (reason) => {
            expect(isChoiceModalBlocked(["corruptionChoice", reason], "corruptionChoice")).toBe(true);
        },
    );

    it("odblokowuje zachowaną decyzję po usunięciu nadrzędnego powodu", () => {
        const blocked = isChoiceModalBlocked(["corruptionChoice", "portrait"], "corruptionChoice");
        const restored = isChoiceModalBlocked(["corruptionChoice"], "corruptionChoice");

        expect({ blocked, restored }).toEqual({ blocked: true, restored: false });
    });

    it("blokuje ukryty level-up do zakończenia overlayu Ascension", () => {
        expect(isChoiceModalBlocked(["levelUp", "gateAscension"], "levelUp")).toBe(true);
        expect(isChoiceModalBlocked(["levelUp"], "levelUp")).toBe(false);
    });

    it("nie nakłada panelu pauzy na dostępne karty i przywraca go przy utracie fokusu", () => {
        expect(shouldShowPauseMessage(["gateDraft", "levelUp"], "levelUp")).toBe(false);
        expect(shouldShowPauseMessage(["levelUp", "blur"], "levelUp")).toBe(true);
        expect(shouldShowPauseMessage(["levelUp"], "levelUp")).toBe(false);
        expect(shouldShowPauseMessage(["manual"], undefined)).toBe(true);
        expect(shouldShowPauseMessage([], undefined)).toBe(false);
    });

    it("wymaga zwolnienia A po blokadzie przed nowym zatwierdzeniem", () => {
        const released = { left: false, right: false, confirm: false };
        const held = { left: false, right: false, confirm: true };

        const pressedDuringBlock = resolveChoiceGamepadEdges(released, held, true);
        const stillHeldAfterUnblock = resolveChoiceGamepadEdges(pressedDuringBlock.state, held, false);
        const releasedAfterUnblock = resolveChoiceGamepadEdges(stillHeldAfterUnblock.state, released, false);
        const pressedAgain = resolveChoiceGamepadEdges(releasedAfterUnblock.state, held, false);

        expect(pressedDuringBlock.confirm).toBe(false);
        expect(stillHeldAfterUnblock.confirm).toBe(false);
        expect(releasedAfterUnblock.confirm).toBe(false);
        expect(pressedAgain.confirm).toBe(true);
    });
});
