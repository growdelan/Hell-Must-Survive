import { describe, expect, it } from "vitest";
import { getGateBounds } from "./GateGeometry";
import { enemyDefinitions, getEnemyGateAttackRange } from "./EnemyDefinitions";

import {
    assignGateAttackPoints,
    createPaladinChargePlan,
    getPaladinChargeVelocity,
    exorcismDurationMs,
    gateThresholdWarningDurationMs,
    GateThresholdWarningQueue,
    getGateAttackPoints,
    getCrossedGateThresholds,
    getNearestPointOnGateOutline,
    isGateAttackInRange,
    isPaladinChargeHit,
    isExorcismActiveAt,
    paladinChargeSpeed,
    registerGateBodyColliders,
    selectGateAttackers,
} from "./LateEnemyBehaviors";

describe("egzorcyzm", () => {
    it("tłumi wyłącznie wewnątrz obszaru i tylko podczas jawnego czasu życia", () => {
        const zone = { x: 100, y: 100, startsAtMs: 1_000, endsAtMs: 1_000 + exorcismDurationMs };

        expect(isExorcismActiveAt([zone], { x: 100, y: 100 }, 999)).toBe(false);
        expect(isExorcismActiveAt([zone], { x: 289, y: 100 }, 1_000)).toBe(true);
        expect(isExorcismActiveAt([zone], { x: 291, y: 100 }, 1_000)).toBe(false);
        expect(isExorcismActiveAt([zone], { x: 100, y: 100 }, zone.endsAtMs)).toBe(false);
    });
});

describe("obrona Wrót", () => {
    it("rejestruje po jednym colliderze dla Lewiatana i całej grupy przeciwników", () => {
        const gate = { kind: "gate" };
        const leviathan = { kind: "leviathan" };
        const enemies = { kind: "enemy-group" };
        const registered: Array<readonly [object, object]> = [];

        registerGateBodyColliders(
            (body, targetGate) => registered.push([body, targetGate]),
            gate,
            [leviathan, enemies, enemies],
        );

        expect(registered).toEqual([[leviathan, gate], [enemies, gate]]);
    });

    it("ogranicza napastników i rezerwuje miejsce dla machiny oblężniczej", () => {
        const selected = selectGateAttackers([
            ...Array.from({ length: 8 }, (_, index) => ({ id: index + 1, role: "penitent" as const, distanceToGate: index })),
            { id: 99, role: "siege-engine", distanceToGate: 999 },
        ]);

        expect([...selected]).toHaveLength(8);
        expect(selected.has(99)).toBe(true);
        expect(selected.has(8)).toBe(false);
    });

    it("rozmieszcza osiem unikalnych miejsc równo wokół prostokątnego obwodu", () => {
        const points = getGateAttackPoints({ x: 1_200, y: 800, width: 300, height: 300 });

        expect(points).toEqual([
            { x: 1_050, y: 650 }, { x: 1_200, y: 650 }, { x: 1_350, y: 650 },
            { x: 1_350, y: 800 }, { x: 1_350, y: 950 }, { x: 1_200, y: 950 },
            { x: 1_050, y: 950 }, { x: 1_050, y: 800 },
        ]);
        expect(new Set(points.map((point) => `${point.x}:${point.y}`))).toHaveLength(8);
    });

    it("liczy najbliższy punkt obrysu zamiast środka także przy narożniku", () => {
        const gate = { x: 100, y: 100, width: 300, height: 300 };

        expect(getNearestPointOnGateOutline({ x: 350, y: -100 }, gate)).toEqual({ x: 250, y: -50 });
        expect(getNearestPointOnGateOutline({ x: 100, y: 100 }, gate)).toEqual({ x: 100, y: -50 });
    });

    it("przydziela najwyżej po jednym miejscu, z priorytetem machiny, dystansu i id", () => {
        const gate = { x: 0, y: 0, width: 300, height: 300 };
        const assignments = assignGateAttackPoints([
            ...Array.from({ length: 9 }, (_, index) => ({
                id: index + 1,
                role: "penitent" as const,
                position: { x: -500 - index, y: 0 },
            })),
            { id: 99, role: "siege-engine", position: { x: 2_000, y: 0 } },
        ], gate);

        expect(assignments.size).toBe(8);
        expect(assignments.has(99)).toBe(true);
        expect(assignments.has(8)).toBe(false);
        expect(assignments.has(9)).toBe(false);
        expect(new Set([...assignments.values()].map((point) => `${point.x}:${point.y}`)).size).toBe(8);
    });

    it("wybiera według dystansu do obrysu, a remis rozstrzyga stabilnym id", () => {
        const gate = { x: 0, y: 0, width: 300, height: 300 };
        const outlineWinner = assignGateAttackPoints([
            { id: 20, role: "penitent", position: { x: 0, y: 300 } },
            { id: 30, role: "penitent", position: { x: 230, y: 230 } },
        ], gate, 1);
        const stableWinner = assignGateAttackPoints([
            { id: 2, role: "penitent", position: { x: 0, y: 300 } },
            { id: 1, role: "penitent", position: { x: 0, y: -300 } },
        ], gate, 1);

        expect([...outlineWinner.keys()]).toEqual([30]);
        expect([...stableWinner.keys()]).toEqual([1]);
    });

    it("wymaga kontaktu korpusu z własnym punktem Wrót, zachowując ataki dystansowe", () => {
        const gate = getGateBounds({ x: 0, y: 0 });
        const attackPoint = getNearestPointOnGateOutline({ x: 500, y: 0 }, gate);
        const assignments = new Map([[7, attackPoint]]);
        const range = getEnemyGateAttackRange("penitent");
        const contact = { x: attackPoint.x + enemyDefinitions.penitent.collisionRadius, y: attackPoint.y };

        expect(isGateAttackInRange(assignments, 7, { x: attackPoint.x + 108, y: attackPoint.y }, range)).toBe(false);
        expect(isGateAttackInRange(assignments, 7, contact, range)).toBe(true);
        expect(isGateAttackInRange(assignments, 7, { x: attackPoint.x + range + 0.1, y: attackPoint.y }, range)).toBe(false);
        expect(isGateAttackInRange(assignments, 9, contact, range)).toBe(false);
        expect(isGateAttackInRange(assignments, 7, { x: attackPoint.x + 500, y: attackPoint.y },
            getEnemyGateAttackRange("longbowman"))).toBe(true);
        expect(isGateAttackInRange(assignments, 7, { x: attackPoint.x + 220, y: attackPoint.y },
            getEnemyGateAttackRange("siege-engine"))).toBe(true);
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
    it("zachowuje stałą prędkość zdolności niezależną od mnożnika fazy", () => {
        const lastCrusadeSpeedMultiplier = 1.12;
        const velocity = getPaladinChargeVelocity({ x: 0, y: 0 }, { x: 680, y: 0 });

        expect(Math.hypot(velocity.x, velocity.y)).toBe(paladinChargeSpeed);
        expect(Math.hypot(velocity.x, velocity.y)).not.toBe(paladinChargeSpeed * lastCrusadeSpeedMultiplier);
    });

    it("dosięga nieruchomego celu przy maksymalnym dystansie inicjacji", () => {
        const plan = createPaladinChargePlan({ x: 0, y: 0 }, { x: 680, y: 0 });

        expect(isPaladinChargeHit(plan, { x: 680, y: 0 }, plan.durationMs)).toBe(true);
    });

    it("nie trafia celu, który podczas telegrafu i szarży zszedł prostopadle z toru", () => {
        const plan = createPaladinChargePlan({ x: 0, y: 0 }, { x: 680, y: 0 });

        expect(isPaladinChargeHit(plan, { x: 680, y: 240 }, plan.durationMs)).toBe(false);
    });
});
