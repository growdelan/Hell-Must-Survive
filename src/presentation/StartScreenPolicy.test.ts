import { describe, expect, it } from "vitest";

import {
    closeStartScreenPanel,
    createStartScreenState,
    moveStartScreenSelection,
    moveStartScreenSlide,
    openStartScreenPanel,
    reconcileStartScreenOrientation,
    requestRunStart,
    resolvePrimaryStartAction,
    resolveStartScreenGamepadEdges,
} from "./StartScreenPolicy";

describe("polityka planszy startowej", () => {
    it("prowadzi wybór przez pionowe menu i przywraca kontekst panelu", () => {
        const initial = createStartScreenState();
        const helpSelected = moveStartScreenSelection(initial, 1);
        const aboutSelected = moveStartScreenSelection(helpSelected, 1);
        const creditsSelected = moveStartScreenSelection(aboutSelected, 1);
        const credits = openStartScreenPanel(creditsSelected, "credits");
        const returned = closeStartScreenPanel(credits);

        expect(initial.selectedAction).toBe("start");
        expect(helpSelected.selectedAction).toBe("how-to");
        expect(aboutSelected.selectedAction).toBe("about");
        expect(creditsSelected.selectedAction).toBe("credits");
        expect(credits).toMatchObject({ view: "credits", selectedAction: "credits" });
        expect(returned).toMatchObject({ view: "main", selectedAction: "credits" });
        expect(moveStartScreenSelection(returned, 1).selectedAction).toBe("start");
    });

    it("ujawnia Kuźnię w nawigacji dopiero po odblokowaniu", () => {
        expect(moveStartScreenSelection(createStartScreenState(), 1).selectedAction).toBe("how-to");
        expect(moveStartScreenSelection(createStartScreenState(true), 1).selectedAction).toBe("forge");
        const forge = moveStartScreenSelection(createStartScreenState(true), 1);
        expect(moveStartScreenSelection(forge, 1).selectedAction).toBe("trials");
        expect(moveStartScreenSelection(moveStartScreenSelection(forge, 1), 1).selectedAction).toBe("how-to");
        expect(resolvePrimaryStartAction(false)).toBe("run");
        expect(resolvePrimaryStartAction(true)).toBe("forge");
    });

    it("blokuje start i zmianę menu w każdym panelu oraz przywraca właściwy wybór", () => {
        for (const panel of ["how-to", "about", "credits"] as const) {
            const opened = openStartScreenPanel(createStartScreenState(), panel);
            expect(requestRunStart(opened, false)).toEqual({ state: opened, startRun: false });
            expect(moveStartScreenSelection(opened, 1)).toBe(opened);
            expect(closeStartScreenPanel(opened)).toMatchObject({ view: "main", selectedAction: panel });
        }
    });

    it("ogranicza slajdy do zakresu i rozpoczyna od pierwszego po ponownym otwarciu", () => {
        const opened = openStartScreenPanel(createStartScreenState(), "how-to");
        expect(moveStartScreenSlide(opened, -1).helpSlide).toBe(0);
        let state = opened;
        for (let i = 0; i < 5; i++) state = moveStartScreenSlide(state, 1);
        expect(state.helpSlide).toBe(3);
        state = moveStartScreenSlide(state, -1);
        expect(state.helpSlide).toBe(2);
        const closed = closeStartScreenPanel(state);
        expect(moveStartScreenSlide(closed, 1)).toBe(closed);
        expect(openStartScreenPanel(closed, "how-to").helpSlide).toBe(0);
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
        expect(openStartScreenPanel(first.state, "how-to")).toBe(first.state);
        expect(closeStartScreenPanel(first.state)).toBe(first.state);
    });

    it("wykrywa tylko nowe krawędzie wejścia gamepada", () => {
        const released = { previous: false, next: false, slidePrevious: false, slideNext: false, confirm: false, back: false };
        const pressed = { previous: false, next: true, slidePrevious: false, slideNext: true, confirm: true, back: false };
        const first = resolveStartScreenGamepadEdges(released, pressed, "how-to");
        const held = resolveStartScreenGamepadEdges(first.state, pressed, "how-to");
        const releasedAgain = resolveStartScreenGamepadEdges(held.state, released);
        const back = resolveStartScreenGamepadEdges(releasedAgain.state, { ...released, back: true });

        expect(first).toMatchObject({ move: 1, slide: 1, confirm: true, back: false });
        expect(held).toMatchObject({ confirm: false, back: false });
        expect(held.move).toBeUndefined();
        expect(held.slide).toBeUndefined();
        expect(back.back).toBe(true);
    });

    it("nie pomija pozycji menu po ukośnym wychyleniu drążka lub późniejszym przekroczeniu progu drugiej osi", () => {
        const released = { previous: false, next: false, slidePrevious: false, slideNext: false, confirm: false, back: false };
        const diagonal = { ...released, next: true, slideNext: true };
        const together = resolveStartScreenGamepadEdges(released, diagonal);
        expect(together.move).toBe(1);
        expect(together.slide).toBeUndefined();

        const horizontal = resolveStartScreenGamepadEdges(released, { ...released, slideNext: true });
        const verticalAdded = resolveStartScreenGamepadEdges(horizontal.state, diagonal);
        expect(horizontal.move).toBe(1);
        expect(verticalAdded.move).toBeUndefined();
        expect(verticalAdded.slide).toBeUndefined();
    });

    it("traktuje wejście przytrzymane podczas otwarcia planszy jako stan bazowy", () => {
        const heldOnEntry = { previous: false, next: false, slidePrevious: false, slideNext: false, confirm: true, back: false };
        const initial = resolveStartScreenGamepadEdges(undefined, heldOnEntry);
        const released = resolveStartScreenGamepadEdges(initial.state, {
            previous: false,
            next: false,
            slidePrevious: false,
            slideNext: false,
            confirm: false,
            back: false,
        });
        const pressedAgain = resolveStartScreenGamepadEdges(released.state, heldOnEntry);

        expect(initial).toMatchObject({ confirm: false, back: false });
        expect(initial.move).toBeUndefined();
        expect(pressedAgain.confirm).toBe(true);
    });
});
