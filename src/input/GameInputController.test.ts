import { afterEach, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: { Input: { Keyboard: { KeyCodes: { F: 70 } } }, Scenes: { Events: { SHUTDOWN: "shutdown" } } } }));
import { GameInputController } from "./GameInputController";

afterEach(() => vi.unstubAllGlobals());

it("nie gubi krótkiego uderzenia między klatkami, konsumuje je raz i nie powtarza trzymanego X", () => {
    let down: (() => void) | undefined;
    let padDown = false;
    vi.stubGlobal("navigator", { getGamepads: () => [{ buttons: [{}, {}, { pressed: padDown }] }] });
    const scene = { input: { keyboard: { createCursorKeys: () => ({}), addKeys: () => ({}),
        addKey: () => ({ on: (_event: string, callback: () => void) => { down = callback; }, off() {} }) } },
        game: { events: { on() {}, off() {} } }, events: { once() {} } };
    const input = new GameInputController(scene as never);
    down!(); // Krótkie naciśnięcie kończy się przed następną klatką.
    expect(input.consumeOrganStrike()).toBe(true);
    expect(input.consumeOrganStrike()).toBe(false);
    padDown = true;
    expect(input.consumeOrganStrike()).toBe(true);
    expect(input.consumeOrganStrike()).toBe(false);
    padDown = false; input.consumeOrganStrike();
    padDown = true; expect(input.consumeOrganStrike()).toBe(true);
});
