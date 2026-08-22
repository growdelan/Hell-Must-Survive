import { describe, expect, it } from "vitest";

import {
    createPaladinChargePlan,
    exorcismDurationMs,
    gateThresholdWarningDurationMs,
    GateThresholdWarningQueue,
    getCrossedGateThresholds,
    isPaladinChargeHit,
    isExorcismActiveAt,
    selectGateAttackers,
} from "./LateEnemyBehaviors";

describe("egzorcyzm", () => {
    it("tłumi wyłącznie wewnątrz obszaru i tylko podczas jawnego czasu życia", () => {
        const zone = { x: 100, y: 100, startsAtMs: 1_000, endsAtMs: 1_000 + exorcismDurationMs };

        expect(isExorcismActiveAt([zone], { x: 100, y: 100 }, 999)).toBe(false);
        expect(isExorcismActiveAt([zone], { x: 349, y: 100 }, 1_000)).toBe(true);
        expect(isExorcismActiveAt([zone], { x: 351, y: 100 }, 1_000)).toBe(false);
        expect(isExorcismActiveAt([zone], { x: 100, y: 100 }, zone.endsAtMs)).toBe(false);
    });
});

describe("obrona Wrót", () => {
    it("ogranicza napastników i rezerwuje miejsce dla machiny oblężniczej", () => {
        const selected = selectGateAttackers([
            ...Array.from({ length: 8 }, (_, index) => ({ id: index + 1, role: "penitent" as const, distanceToGate: index })),
            { id: 99, role: "siege-engine", distanceToGate: 999 },
        ]);

        expect([...selected]).toHaveLength(5);
        expect(selected.has(99)).toBe(true);
        expect(selected.has(5)).toBe(false);
    });

    it("zgłasza progi 50% i 25% dokładnie przy ich przekroczeniu", () => {
        expect(getCrossedGateThresholds(520, 490, 1_000)).toEqual([50]);
        expect(getCrossedGateThresholds(260, 240, 1_000)).toEqual([25]);
        expect(getCrossedGateThresholds(800, 200, 1_000)).toEqual([50, 25]);
        expect(getCrossedGateThresholds(490, 480, 1_000)).toEqual([]);
    });

    it("kolejkuje oba progi po jednym silnym ticku i pokazuje je po kolei", () => {
        const queue = new GateThresholdWarningQueue();
        queue.enqueue(getCrossedGateThresholds(800, 200, 1_000));

        expect(queue.advance(0)).toBe(50);
        expect(queue.advance(gateThresholdWarningDurationMs - 1)).toBe(50);
        expect(queue.advance(1)).toBe(25);
        expect(queue.advance(gateThresholdWarningDurationMs)).toBeUndefined();
    });
});

describe("szarża Paladina", () => {
    it("dosięga nieruchomego celu przy maksymalnym dystansie inicjacji", () => {
        const plan = createPaladinChargePlan({ x: 0, y: 0 }, { x: 680, y: 0 });

        expect(isPaladinChargeHit(plan, { x: 680, y: 0 }, plan.durationMs)).toBe(true);
    });

    it("nie trafia celu, który podczas telegrafu i szarży zszedł prostopadle z toru", () => {
        const plan = createPaladinChargePlan({ x: 0, y: 0 }, { x: 680, y: 0 });

        expect(isPaladinChargeHit(plan, { x: 680, y: 240 }, plan.durationMs)).toBe(false);
    });
});
