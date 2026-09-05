import { describe, expect, it } from "vitest";
import { getAwakensDevourOutcome, resolveAwakensVariantPlan } from "./AwakensVariants";
import { resolveTransformationRecoveryBatch, transformationRecoveryProfiles } from "./TransformationRecovery";
import { RunSession } from "../run/RunSession";
import { resolveTentacleAttack } from "./Abyss";
import { gluttonyUpgrades } from "./Upgrades";

describe("trwałe warianty Awakens", () => {
    it("obcy wariant zachowuje recovery bazowe, a płatny nie odbiera leczenia ani ochrony", () => {
        expect(resolveAwakensVariantPlan("abyss", "second-heart").recovery).toBe(transformationRecoveryProfiles.awakens);
        const plan = resolveAwakensVariantPlan("gluttony", "second-heart");
        const batch = resolveTransformationRecoveryBatch(
            ["awakens"], 1_000, 500, { x: 100, y: 100 }, [],
            { left: 0, right: 1_000, top: 0, bottom: 800 },
            { x: 500, y: 400, width: 300, height: 300 }, { awakens: plan.recovery },
        );
        expect(batch).toMatchObject({ healingAmount: 150, protectionUntilMs: 1_900 });
    });

    it("Drugie Serce uzupełnia przyrost HP tylko raz, bez przenoszenia go do nowego runu", () => {
        const session = new RunSession();
        session.damageLeviathan(100);
        session.activateAwakensVariant("second-heart");
        session.activateAwakensVariant("second-heart");
        expect(session.getSnapshot()).toMatchObject({ leviathanMaxHp: 483, leviathanHp: 383 });
        expect(new RunSession().getSnapshot()).toMatchObject({ leviathanMaxHp: 420, leviathanHp: 420 });
    });

    it("bonus przeżywa Ascendant i nie zostaje zastąpiony przez następny wariant", () => {
        const session = new RunSession(undefined, 818, gluttonyUpgrades);
        session.collectSouls(3000);
        for (let point = 0; point < 10; point += 1) {
            session.chooseUpgrade(session.getUpgradeOffer()[0]!.id);
            if (point === 3) session.activateAwakensVariant("feeding-frenzy");
        }
        session.activateAwakensVariant("second-heart");
        expect(session.getSnapshot()).toMatchObject({ ascendantPath: "gluttony", activeAwakensVariant: "feeding-frenzy" });
        expect(getAwakensDevourOutcome(session.getSnapshot().activeAwakensVariant, [], 5_200, 420).cooldownMs).toBe(3_900);
    });

    it("Pancerz zmniejsza obrażenia Lewiatana również po długim czasie, ale nie chroni Wrót", () => {
        const session = new RunSession();
        session.activateAwakensVariant("void-shelter");
        session.advance(20_000);
        const before = session.getSnapshot();
        session.damageTargets({ leviathan: 100, gate: 100 });
        expect(session.getSnapshot().leviathanHp).toBe(before.leviathanHp - 90);
        expect(session.getSnapshot().gateHp).toBe(before.gateHp - 100);
    });

    it("Wieczny Głód leczy raz na udany atak wielocelowy i wzmacnia także atak na Gabriela", () => {
        const hits = [
            { targetId: 1, targetClass: "regular" as const, damage: 100, executed: true },
            { targetId: 2, targetClass: "elite" as const, damage: 100, executed: false },
            { targetId: 0, targetClass: "boss" as const, damage: 100, executed: false },
        ];
        const outcome = getAwakensDevourOutcome("feeding-frenzy", hits, 5_200, 420);
        expect(outcome.hits.map((hit) => hit.damage)).toEqual([100, 130, 130]);
        expect(outcome.cooldownMs).toBe(3_900);
        expect(outcome.healing).toBe(8.4);
        expect(getAwakensDevourOutcome("feeding-frenzy", [], 5_200, 420).healing).toBe(0);
        expect(getAwakensDevourOutcome(undefined, hits, 5_200, 420)).toMatchObject({ cooldownMs: 5_200, healing: 0 });
    });

    it("dwie dodatkowe macki trafiają jednego bossa ponad limit kart i sięgają dalszego celu", () => {
        const ranks = { grasp: 3, manyArmed: 3, drag: 0, reach: 0, eyes: 3 };
        const boss = [{ id: 0, targetClass: "boss" as const, hp: 10_000, x: 230, y: 0 }];
        expect(resolveTentacleAttack({ x: 0, y: 0 }, boss, ranks)).toEqual([]);
        const hits = resolveTentacleAttack({ x: 0, y: 0 }, boss, ranks, 1, true);
        expect(hits[0]?.strikeCount).toBe(6);
        const near = [{ ...boss[0]!, x: 100 }];
        expect(hits[0]!.damage).toBeGreaterThan(resolveTentacleAttack({ x: 0, y: 0 }, near, ranks)[0]!.damage);
    });
});
