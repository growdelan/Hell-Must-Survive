import { describe, expect, it } from "vitest";
import { hellRootsNetwork, hellRootsOff, resolveHellRootsContext } from "./HellRootsContext";
import { RunSession } from "../run/RunSession";

describe("kontekst Żywego Piekła", () => {
    it("zwykły build domyślnie włącza V1 i ignoruje wejścia eksperymentalne", () => {
        for (const mode of ["off", "control", "projection", "network"]) {
            expect(resolveHellRootsContext(false, `?hellRoots=${mode}&hellRootsExperiment=1&hellRootsSeed=41001`)).toBe(hellRootsNetwork);
        }
        expect(resolveHellRootsContext(false, "")).toBe(hellRootsNetwork);
    });
    it("flaga rollbacku wyłącza V1 i nadal ignoruje wejścia eksperymentalne", () => {
        expect(resolveHellRootsContext(false, "", false)).toBe(hellRootsOff);
        expect(resolveHellRootsContext(false, "?hellRoots=network&hellRootsExperiment=1&hellRootsSeed=41001", false)).toBe(hellRootsOff);
    });
    it("odrzuca nielegalny tryb i seed, oddziela normalne V1 od E0", () => {
        for (const seed of ["", "NaN", "Infinity", "41003", "41001.5"]) {
            expect(resolveHellRootsContext(true, `?hellRoots=network&hellRootsExperiment=1&hellRootsSeed=${seed}`)).toBe(hellRootsOff);
        }
        expect(resolveHellRootsContext(true, "?hellRoots=projection")).toBe(hellRootsOff);
        expect(resolveHellRootsContext(true, "?hellRoots=network")).toBe(hellRootsNetwork);
    });
    it("przenosi niezmienny kontekst przez snapshot i rzeczywisty koniec sesji", () => {
        const context = resolveHellRootsContext(true, "?hellRoots=control&hellRootsExperiment=1&hellRootsSeed=41002");
        const run = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650, hellRoots: context });
        expect(Object.isFrozen(context)).toBe(true);
        expect(run.getSnapshot().hellRoots).toBe(context);
        run.damageLeviathan(1000);
        expect(run.getResult()?.hellRoots).toBe(context);
        expect(new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 }).getSnapshot().hellRoots).toBeUndefined();
    });
});
