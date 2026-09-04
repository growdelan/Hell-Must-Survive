import { describe, expect, it } from "vitest";

import { FeedingFrenzyWindow, resolveAwakensVariantPlan } from "./AwakensVariants";
import { resolveTransformationRecoveryBatch, transformationRecoveryProfiles } from "./TransformationRecovery";

describe("warianty Awakens Gluttony", () => {
    it("zachowuje bazowy Infernal Rebirth dla domyślnej konfiguracji i innych ścieżek", () => {
        expect(resolveAwakensVariantPlan("gluttony", "infernal-rebirth").recovery)
            .toBe(transformationRecoveryProfiles.awakens);
        expect(resolveAwakensVariantPlan("abyss", "second-heart")).toMatchObject({
            variantId: "infernal-rebirth",
            recovery: transformationRecoveryProfiles.awakens,
        });
    });

    it("Second Heart leczy 24%, chroni 250 ms i nie przemieszcza", () => {
        const plan = resolveAwakensVariantPlan("gluttony", "second-heart");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            1_000,
            500,
            { x: 100, y: 100 },
            [{ id: 1, role: "crusader", x: 130, y: 100, collisionRadius: 10 }],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(batch).toMatchObject({
            healingAmount: 120,
            protectionUntilMs: 1_250,
            vfxRadius: 0,
            enemyPositions: [{ id: 1, x: 130, y: 100 }],
        });
    });

    it("Feeding Frenzy leczy 5%, chroni 450 ms i otwiera efekt Devour", () => {
        const plan = resolveAwakensVariantPlan("gluttony", "feeding-frenzy");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            2_000,
            400,
            { x: 100, y: 100 },
            [],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(plan.effect).toBe("feeding-frenzy");
        expect(batch).toMatchObject({ healingAmount: 20, protectionUntilMs: 2_450, vfxRadius: 0 });
    });
});

describe("warianty Awakens Abyss", () => {
    it("Void Shelter nie leczy ani nie przemieszcza i chroni przez 1800 ms", () => {
        const plan = resolveAwakensVariantPlan("abyss", "void-shelter");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            1_000,
            500,
            { x: 100, y: 100 },
            [{ id: 1, role: "crusader", x: 130, y: 100, collisionRadius: 10 }],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(batch).toMatchObject({
            healingAmount: 0,
            protectionUntilMs: 2_800,
            vfxRadius: 0,
            enemyPositions: [{ id: 1, x: 130, y: 100 }],
        });
    });

    it("Event Horizon leczy 5%, chroni 600 ms i przyciąga zwykłych oraz elity z różną siłą", () => {
        const plan = resolveAwakensVariantPlan("abyss", "event-horizon");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            2_000,
            400,
            { x: 100, y: 100 },
            [
                { id: 1, role: "crusader", x: 220, y: 100, collisionRadius: 10 },
                { id: 2, role: "templar", x: 220, y: 140, collisionRadius: 12 },
                { id: 3, role: "crusader", x: 400, y: 100, collisionRadius: 10 },
            ],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(batch).toMatchObject({ healingAmount: 20, protectionUntilMs: 2_600, vfxRadius: 240 });
        expect(batch?.enemyPositions[0]).toEqual({ id: 1, x: 130, y: 100 });
        expect(batch?.enemyPositions[1]?.x).toBeCloseTo(196.28, 1);
        expect(batch?.enemyPositions[1]?.y).toBeCloseTo(132.09, 1);
        expect(batch?.enemyPositions[2]).toEqual({ id: 3, x: 400, y: 100 });
    });

    it("Event Horizon respektuje granice świata i nie przeciąga celu przez Wrota", () => {
        const plan = resolveAwakensVariantPlan("abyss", "event-horizon");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            0,
            100,
            { x: 500, y: 400 },
            [
                { id: 1, role: "crusader", x: 15, y: 100, collisionRadius: 15 },
                { id: 2, role: "crusader", x: 300, y: 400, collisionRadius: 15 },
            ],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(batch?.enemyPositions[0]).toEqual({ id: 1, x: 15, y: 100 });
        expect(batch?.enemyPositions[1]?.x).toBeCloseTo(334.99);
        expect(batch?.enemyPositions[1]?.y).toBe(400);
    });

    it("Event Horizon nie przeciąga bliskiego celu przez Lewiatana i nie rusza celu w centrum", () => {
        const plan = resolveAwakensVariantPlan("abyss", "event-horizon");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"],
            0,
            100,
            { x: 100, y: 100 },
            [
                { id: 1, role: "crusader", x: 130, y: 100, collisionRadius: 10 },
                { id: 2, role: "crusader", x: 100, y: 100, collisionRadius: 10 },
            ],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(batch?.enemyPositions).toEqual([
            { id: 1, x: 100, y: 100 },
            { id: 2, x: 100, y: 100 },
        ]);
    });

    it("Event Horizon jest bezpieczny dla pustego pola, a Gabriel ma siłę zero", () => {
        const plan = resolveAwakensVariantPlan("abyss", "event-horizon");
        const enemies = [{ id: 0, role: "gabriel" as const, x: 180, y: 100, collisionRadius: 40 }];
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"], 0, 100, { x: 100, y: 100 }, enemies,
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );

        expect(batch?.enemyPositions).toEqual([{ id: 0, x: 180, y: 100 }]);
        const empty = resolveTransformationRecoveryBatch(
            ["awakens"], 0, 100, { x: 100, y: 100 }, [],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 },
            { awakens: plan.recovery },
        );
        expect(empty?.enemyPositions).toEqual([]);
    });
});

describe("okno Feeding Frenzy", () => {
    it("skraca dwa pierwsze udane Devour o 40% i potem się czyści", () => {
        const window = new FeedingFrenzyWindow();
        window.activate(1_000);

        expect(window.applySuccessfulDevour(2_000, 4_000)).toBe(2_400);
        expect(window.applySuccessfulDevour(3_000, 4_000)).toBe(2_400);
        expect(window.applySuccessfulDevour(4_000, 4_000)).toBe(4_000);
        expect(window.getSnapshot()).toEqual({ expiresAtMs: 0, remainingProcs: 0 });
    });

    it("nie zużywa proca bez wywołania udanego Devour i wygasa po 8 sekundach aktywnego czasu", () => {
        const window = new FeedingFrenzyWindow();
        window.activate(5_000);
        expect(window.getSnapshot()).toEqual({ expiresAtMs: 13_000, remainingProcs: 2 });

        window.clearExpired(12_999);
        expect(window.getSnapshot().remainingProcs).toBe(2);
        expect(window.applySuccessfulDevour(13_000, 4_000)).toBe(4_000);
        expect(window.getSnapshot()).toEqual({ expiresAtMs: 0, remainingProcs: 0 });
    });

    it("pauza nie skraca okna, bo stan używa aktywnego czasu runu", () => {
        const window = new FeedingFrenzyWindow();
        window.activate(10_000);
        window.clearExpired(10_000);
        window.clearExpired(10_000);

        expect(window.applySuccessfulDevour(10_001, 3_200)).toBe(1_920);
    });

    it("jawne czyszczenie usuwa stan przy końcu lub restarcie", () => {
        const window = new FeedingFrenzyWindow();
        window.activate(0);
        window.clear();

        expect(window.applySuccessfulDevour(1, 4_800)).toBe(4_800);
        expect(window.getSnapshot()).toEqual({ expiresAtMs: 0, remainingProcs: 0 });
    });
});

describe("warianty Awakens Hellspawn", () => {
    it("Brood Bloom leczy 5%, chroni 500 ms, a Molting Brood tylko chroni", () => {
        const bloom = resolveAwakensVariantPlan("hellspawn", "brood-bloom");
        const molting = resolveAwakensVariantPlan("hellspawn", "molting-brood");

        expect(bloom).toMatchObject({
            effect: "brood-bloom",
            recovery: { healingFraction: 0.05, protectionMs: 500, radius: 0 },
        });
        expect(molting).toMatchObject({
            effect: "molting-brood",
            recovery: { healingFraction: 0, protectionMs: 500, radius: 0 },
        });
    });
});
