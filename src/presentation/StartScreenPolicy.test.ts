import { describe, expect, it } from "vitest";

import {
    closeStartScreenCredits,
    createStartScreenState,
    moveStartScreenSelection,
    openStartScreenCredits,
    reconcileStartScreenOrientation,
    requestRunStart,
    resolveStartScreenGamepadEdges,
} from "./StartScreenPolicy";

describe("polityka planszy startowej", () => {
    it("prowadzi wybór między startem i credits oraz zachowuje kontekst po powrocie", () => {
        const initial = createStartScreenState();
        const creditsSelected = moveStartScreenSelection(initial, 1);
        const credits = openStartScreenCredits(creditsSelected);
        const returned = closeStartScreenCredits(credits);

        expect(initial.selectedAction).toBe("start");
        expect(credits).toMatchObject({ view: "credits", selectedAction: "credits" });
        expect(returned).toMatchObject({ view: "main", selectedAction: "credits" });
        expect(moveStartScreenSelection(returned, 1).selectedAction).toBe("start");
    });

    it("blokuje start podczas credits", () => {
        const credits = openStartScreenCredits(createStartScreenState());

        expect(requestRunStart(credits, false)).toEqual({ state: credits, startRun: false });
    });

    it("nie zapamiętuje zamiaru startu z mobile portrait", () => {
        const blocked = requestRunStart(createStartScreenState(), true);
        const rotated = reconcileStartScreenOrientation(blocked.state, false);

        expect(blocked).toMatchObject({ startRun: false, state: { view: "main", portraitBlocked: true } });
        expect(rotated).toMatchObject({ view: "main", portraitBlocked: false });
        expect(requestRunStart(rotated, false).startRun).toBe(true);
    });

    it("po rozpoczęciu wyjścia ignoruje kolejne żądania startu", () => {
        const first = requestRunStart(createStartScreenState(), false);
        const duplicate = requestRunStart(first.state, false);

        expect(first).toMatchObject({ startRun: true, state: { view: "exiting" } });
        expect(duplicate).toEqual({ state: first.state, startRun: false });
    });

    it("wykrywa tylko nowe krawędzie wejścia gamepada", () => {
        const released = { previous: false, next: false, confirm: false, back: false };
        const pressed = { previous: false, next: true, confirm: true, back: false };
        const first = resolveStartScreenGamepadEdges(released, pressed);
        const held = resolveStartScreenGamepadEdges(first.state, pressed);
        const releasedAgain = resolveStartScreenGamepadEdges(held.state, released);
        const back = resolveStartScreenGamepadEdges(releasedAgain.state, { ...released, back: true });

        expect(first).toMatchObject({ move: 1, confirm: true, back: false });
        expect(held).toMatchObject({ confirm: false, back: false });
        expect(held.move).toBeUndefined();
        expect(back.back).toBe(true);
    });

    it("traktuje wejście przytrzymane podczas otwarcia planszy jako stan bazowy", () => {
        const heldOnEntry = { previous: false, next: false, confirm: true, back: false };
        const initial = resolveStartScreenGamepadEdges(undefined, heldOnEntry);
        const released = resolveStartScreenGamepadEdges(initial.state, {
            previous: false,
            next: false,
            confirm: false,
            back: false,
        });
        const pressedAgain = resolveStartScreenGamepadEdges(released.state, heldOnEntry);

        expect(initial).toMatchObject({ confirm: false, back: false });
        expect(initial.move).toBeUndefined();
        expect(pressedAgain.confirm).toBe(true);
    });
});
