import { describe, expect, it, vi } from "vitest";

import { SeededRandom } from "../progression/SeededRandom";
import {
    CorruptionOffense,
    resolveAbyssalRift,
    resolveInfernalSpikes,
    type CorruptionOffenseEffect,
    type CorruptionOffenseTarget,
} from "./CorruptionOffense";

const targets: readonly CorruptionOffenseTarget[] = [
    { id: 1, x: 0, y: 0, hp: 100, targetClass: "regular" },
    { id: 2, x: 120, y: 0, hp: 100, targetClass: "elite" },
    { id: 3, x: 240, y: 0, hp: 100, targetClass: "boss" },
];

describe("ofensywny teren Corruption", () => {
    it("Abyssal wybiera najgęstsze aktywne skupisko i respektuje klasy odporności", () => {
        const effect = resolveAbyssalRift(targets, () => true, new SeededRandom(7));

        expect(effect).toEqual({
            kind: "rift",
            x: 120,
            y: 0,
            hits: [
                { targetId: 1, damage: 40, pull: { x: 60, y: 0 } },
                { targetId: 2, damage: 40, pull: { x: 0, y: 0 } },
                { targetId: 3, damage: 40, pull: { x: 0, y: 0 } },
            ],
        });

        const elitePulled = resolveAbyssalRift([
            { ...targets[0]!, targetClass: "elite" },
            { ...targets[1]!, targetClass: "regular" },
            targets[2]!,
        ], () => true, new SeededRandom(7));
        expect(elitePulled?.hits[0]?.pull).toEqual({ x: 20, y: 0 });
    });

    it("seed stabilizuje wybór niezależnie od kolejności wejścia, a Exorcism usuwa cele", () => {
        const first = resolveInfernalSpikes(targets, (point) => point.x !== 120, new SeededRandom(99));
        const second = resolveInfernalSpikes([...targets].reverse(), (point) => point.x !== 120, new SeededRandom(99));

        expect(second).toEqual(first);
        expect(first?.hits).toHaveLength(1);
        expect(first?.hits[0]).toMatchObject({ damage: 32, pull: { x: 0, y: 0 } });
        expect(resolveInfernalSpikes(targets, () => false, new SeededRandom(99))).toBeUndefined();
    });

    it("nie zużywa interwału bez legalnego celu, ale rozlicza odrzuconą aktywację tylko raz", () => {
        const offense = new CorruptionOffense(new SeededRandom(4));
        const createEffect = vi.fn((_effect: CorruptionOffenseEffect) => false);
        offense.advance(3_000, "abyssal-dominion", "infernal-growth", targets, () => false, createEffect);
        expect(createEffect).not.toHaveBeenCalled();

        offense.advance(1, "abyssal-dominion", "infernal-growth", targets, () => true, createEffect);
        offense.advance(1, "abyssal-dominion", "infernal-growth", targets, () => true, createEffect);
        expect(createEffect).toHaveBeenCalledTimes(1);

        createEffect.mockReturnValue(true);
        offense.advance(2_997, "abyssal-dominion", "infernal-growth", targets, () => true, createEffect);
        expect(createEffect).toHaveBeenCalledTimes(1);
        offense.advance(1, "abyssal-dominion", "infernal-growth", targets, () => true, createEffect);
        expect(createEffect).toHaveBeenCalledTimes(2);
    });

    it("przy saturacji zużywa seed i liczy pominięcia tak samo przy podziale 30 i 60 FPS", () => {
        const trace = (frameMs: number, frameCount: number) => {
            const offense = new CorruptionOffense(new SeededRandom(44));
            const skipped: CorruptionOffenseEffect[] = [];
            for (let frame = 0; frame < frameCount; frame += 1) {
                offense.advance(frameMs, "abyssal-dominion", "infernal-growth", targets, () => true, (effect) => {
                    skipped.push(effect);
                    return false;
                });
            }
            return skipped;
        };

        expect(trace(100, 60)).toEqual(trace(50, 120));
        expect(trace(100, 60)).toHaveLength(2);
    });

    it("uruchamia kolce dopiero po Infernal Growth i co 2500 ms", () => {
        const offense = new CorruptionOffense(new SeededRandom(10));
        const effects = vi.fn((_effect: CorruptionOffenseEffect) => true);
        offense.advance(5_000, "infernal-brood", "living-hell", targets, () => true, effects);
        offense.advance(2_499, "infernal-brood", "infernal-growth", targets, () => true, effects);
        expect(effects).not.toHaveBeenCalled();
        offense.advance(1, "infernal-brood", "infernal-growth", targets, () => true, effects);
        expect(effects).toHaveBeenCalledOnce();
        expect(effects.mock.calls[0]![0]).toMatchObject({ kind: "spikes" });
    });

    it("podwaja finałowe obrażenia i przyciągnięcie bez zmiany interwałów ani odporności Gabriela", () => {
        const rift = resolveAbyssalRift(targets, () => true, new SeededRandom(7), "hell-claims-all");
        expect(rift?.hits).toEqual([
            { targetId: 1, damage: 80, pull: { x: 120, y: 0 } },
            { targetId: 2, damage: 80, pull: { x: 0, y: 0 } },
            { targetId: 3, damage: 80, pull: { x: 0, y: 0 } },
        ]);
        expect(resolveInfernalSpikes(
            targets, () => true, new SeededRandom(99), "hell-claims-all",
        )?.hits[0]?.damage).toBe(64);

        const offense = new CorruptionOffense(new SeededRandom(2));
        const effects = vi.fn((_effect: CorruptionOffenseEffect) => true);
        offense.advance(2_999, "abyssal-dominion", "hell-claims-all", targets, () => true, effects);
        expect(effects).not.toHaveBeenCalled();
        offense.advance(1, "abyssal-dominion", "hell-claims-all", targets, () => true, effects);
        expect(effects).toHaveBeenCalledOnce();
    });
});
