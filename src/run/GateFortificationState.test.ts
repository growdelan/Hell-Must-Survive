import { describe, expect, it } from "vitest";

import { GateFortificationState, maximumGateDrafts } from "./GateFortificationState";

describe("GateFortificationState", () => {
    it("przechodzi wyłącznie przez rangi 0→I→II→III", () => {
        const state = new GateFortificationState();

        expect(state.applyUpgrade("hellfire_moat")).toBe(true);
        expect(state.applyUpgrade("hellfire_moat")).toBe(true);
        expect(state.applyUpgrade("hellfire_moat")).toBe(true);
        expect(state.applyUpgrade("hellfire_moat")).toBe(false);
        expect(state.getSnapshot()).toEqual({
            upgrades: { hellfire_moat: 3 },
            draftsCompleted: 3,
            ascended: false,
        });
    });

    it("odrzuca nieznany identyfikator i piąty rozstrzygnięty draft", () => {
        const state = new GateFortificationState();

        expect(state.applyUpgrade("unknown")).toBe(false);
        expect(state.applyUpgrade("hellfire_moat")).toBe(true);
        expect(state.applyUpgrade("infernal_artillery")).toBe(true);
        expect(state.applyUpgrade("chains_of_damnation")).toBe(true);
        expect(state.applyUpgrade("soul_furnace")).toBe(true);
        expect(state.applyUpgrade("brand_of_ruin")).toBe(false);
        expect(state.getSnapshot().draftsCompleted).toBe(maximumGateDrafts);
    });

    it("zwraca niezmienny snapshot i ustawia Ascension tylko raz", () => {
        const state = new GateFortificationState();
        state.applyUpgrade("soul_furnace");

        expect(state.ascend(12_345)).toBe(true);
        expect(state.ascend(99_999)).toBe(false);
        const snapshot = state.getSnapshot();
        expect(snapshot).toMatchObject({
            upgrades: { soul_furnace: 1 },
            draftsCompleted: 1,
            ascended: true,
            ascendedAtMs: 12_345,
        });
        expect(Object.isFrozen(snapshot)).toBe(true);
        expect(Object.isFrozen(snapshot.upgrades)).toBe(true);
    });

    it("resetuje wszystkie rangi, liczbę draftów i Ascension", () => {
        const state = new GateFortificationState();
        state.applyUpgrade("maw_beneath_gate");
        state.ascend(100);

        state.reset();

        expect(state.getSnapshot()).toEqual({ upgrades: {}, draftsCompleted: 0, ascended: false });
    });
});
