import { describe, expect, it } from "vitest";

import {
    GateDraftSelectionHandoff,
    PhaseModalQueue,
    clampAdvanceToGateDraft,
    gateDraftBoundariesMs,
} from "./PhaseModalQueue";

describe("kolejka modali granicy fazy", () => {
    it("zachowuje stały priorytet niezależnie od kolejności zgłoszeń", () => {
        const queue = new PhaseModalQueue();
        queue.enqueue("notification");
        queue.enqueue("levelUp");
        queue.enqueue("transformation");
        queue.enqueue("corruptionChoice");
        queue.enqueue("gateDraft");

        const order: string[] = [];
        while (queue.next !== undefined) {
            order.push(queue.next);
            queue.complete(queue.next);
        }

        expect(order).toEqual([
            "gateDraft",
            "corruptionChoice",
            "transformation",
            "levelUp",
            "notification",
        ]);
    });

    it("nie duplikuje ponownie zgłoszonego modala", () => {
        const queue = new PhaseModalQueue();
        queue.enqueue("levelUp");
        queue.enqueue("levelUp");

        expect(queue.next).toBe("levelUp");
        queue.complete("levelUp");
        expect(queue.next).toBeUndefined();
    });

    it("przechodzi pełny handoff i nie dodaje ponownie niezużytego recovery transformacji", () => {
        const queue = new PhaseModalQueue();
        queue.enqueue("gateDraft");
        const pending = {
            corruptionChoice: true,
            transformationCount: 1,
            levelUp: true,
            notification: true,
        };
        queue.synchronize(pending);

        const order: string[] = [];
        order.push(queue.next!);
        queue.complete("gateDraft");
        order.push(queue.next!);
        queue.complete("corruptionChoice");
        order.push(queue.next!);
        queue.completeTransformation(1);
        queue.synchronize({ ...pending, corruptionChoice: false });
        order.push(queue.next!);
        queue.complete("levelUp");
        queue.synchronize({ ...pending, corruptionChoice: false, levelUp: false });
        order.push(queue.next!);
        queue.complete("notification");
        queue.synchronize({
            corruptionChoice: false,
            transformationCount: 1,
            levelUp: false,
            notification: false,
        });

        expect(order).toEqual([
            "gateDraft",
            "corruptionChoice",
            "transformation",
            "levelUp",
            "notification",
        ]);
        expect(queue.next).toBeUndefined();
    });

    it("kolejkuje kolejną transformację, gdy recovery przyrośnie w tym samym handoffie", () => {
        const queue = new PhaseModalQueue();
        queue.synchronize({ corruptionChoice: false, transformationCount: 1, levelUp: false, notification: false });
        queue.completeTransformation(1);
        queue.synchronize({ corruptionChoice: false, transformationCount: 2, levelUp: false, notification: false });

        expect(queue.next).toBe("transformation");
    });
});

describe("granice Gate Draft", () => {
    it.each(gateDraftBoundariesMs.map((boundaryMs, draftsCompleted) => ({ boundaryMs, draftsCompleted })))(
        "przycina duży delta dokładnie do $boundaryMs ms",
        ({ boundaryMs, draftsCompleted }) => {
            expect(clampAdvanceToGateDraft(boundaryMs - 125, 10_000, draftsCompleted)).toEqual({
                deltaMs: 125,
                boundaryMs,
            });
        },
    );

    it("nie przycina czasu przed granicą ani po czterech draftach", () => {
        expect(clampAdvanceToGateDraft(100_000, 500, 0)).toEqual({ deltaMs: 500 });
        expect(clampAdvanceToGateDraft(720_000, 50_000, 4)).toEqual({ deltaMs: 50_000 });
    });
});

describe("handoff animacji Gate Draft", () => {
    it("utrzymuje Gate Draft do końca animacji i kończy go dokładnie raz", () => {
        const handoff = new GateDraftSelectionHandoff();

        expect(handoff.complete("gateDraft")).toBe(false);
        handoff.begin();
        expect(handoff.complete("corruptionChoice")).toBe(false);
        expect(handoff.complete("gateDraft")).toBe(true);
        expect(handoff.complete("gateDraft")).toBe(false);
    });

    it("usuwa oczekującą animację przy resecie runu", () => {
        const handoff = new GateDraftSelectionHandoff();
        handoff.begin();
        handoff.reset();

        expect(handoff.complete("gateDraft")).toBe(false);
    });
});
