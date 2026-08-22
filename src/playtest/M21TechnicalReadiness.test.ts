import { describe, expect, it } from "vitest";

import { enemyDefinitions } from "../combat/EnemyDefinitions";
import { InputVectorMixer } from "../input/InputVector";
import { resolveDevour } from "../progression/DevouringMaw";
import { resolveTentacleAttack } from "../progression/Abyss";
import { resolveInfernalSpines } from "../progression/Hellspawn";
import { PauseReasons } from "../run/PauseReasons";
import { RunSession } from "../run/RunSession";
import {
    getDevelopmentScenarioEvidencePolicy,
    playtestScenarios,
    resolveDevelopmentScenarioMode,
} from "./PlaytestScenarios";

describe("techniczna bramka Milestone 21", () => {
    it("utrzymuje regresję sterowania i niezależnych powodów pauzy", () => {
        const mixer = new InputVectorMixer();
        const pauses = new PauseReasons();

        mixer.updateSource("keyboard", 1, 0);
        mixer.updateSource("gamepad", 0, -1);
        mixer.updateSource("touch", -1, 0);
        expect(mixer.getVector()).toMatchObject({ source: "touch", x: -1, y: 0 });

        pauses.set("manual", true);
        pauses.set("levelUp", true);
        pauses.set("manual", false);
        expect(pauses.isPaused).toBe(true);
        expect(pauses.reasons).toEqual(["levelUp"]);
    });

    it("utrzymuje level-up, obie porażki, zwycięstwo i świeży restart", () => {
        const levelUp = new RunSession(undefined, 21);
        levelUp.collectSouls(40);
        expect(levelUp.getSnapshot()).toMatchObject({ phase: "levelUp", level: 2 });
        expect(levelUp.chooseUpgrade(levelUp.getUpgradeOffer()[0]!.id)).toBe(true);
        expect(levelUp.getSnapshot().phase).toBe("playing");

        const leviathanLoss = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        leviathanLoss.damageLeviathan(20);
        expect(leviathanLoss.getResult()).toMatchObject({ outcome: "lost", reason: "leviathan-destroyed" });

        const gateLoss = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        gateLoss.damageGate(30);
        expect(gateLoss.getResult()).toMatchObject({ outcome: "lost", reason: "gate-destroyed" });

        const victory = new RunSession(undefined, 21);
        victory.defeatBoss();
        expect(victory.getResult()).toMatchObject({ outcome: "won", reason: "gabriel-defeated" });

        const restarted = new RunSession(undefined, 21);
        expect(restarted.runId).not.toBe(victory.runId);
        expect(restarted.getSnapshot()).toMatchObject({ phase: "playing", activeTimeMs: 0, level: 1 });
        expect(restarted.getResult()).toBeUndefined();
    });

    it("utrzymuje sześć niechronionych presetów z rzeczywistą drogą obrażeń po obu stronach", () => {
        const scenarios = Object.values(playtestScenarios);
        const boss = { id: 0, x: 100, y: 0, hp: 3_000, targetClass: "boss" as const };

        expect(scenarios).toHaveLength(6);
        for (const scenario of scenarios) {
            const mode = resolveDevelopmentScenarioMode(true, `?playtestScenario=${scenario.id}`)!;
            const policy = getDevelopmentScenarioEvidencePolicy(mode);
            const ranks = scenario.initialUpgradeRanks;
            const buildDamage = (ranks["devouring-maw"] ?? 0) > 0
                ? resolveDevour({ x: 0, y: 0 }, { x: 1, y: 0 }, [boss], ranks["devouring-maw"]!).at(0)?.damage
                : (ranks["grasp-of-the-abyss"] ?? 0) > 0
                    ? resolveTentacleAttack({ x: 0, y: 0 }, [boss], {
                        grasp: ranks["grasp-of-the-abyss"]!,
                        manyArmed: ranks["many-armed-horror"] ?? 0,
                        drag: ranks["drag-them-below"] ?? 0,
                        reach: ranks["abyssal-reach"] ?? 0,
                        eyes: ranks["eyes-of-the-deep"] ?? 0,
                    }).at(0)?.damage
                    : resolveInfernalSpines({ x: 0, y: 0 }, [boss], ranks["infernal-spines"] ?? 0).at(0)?.damage;

            expect(mode).toMatchObject({ kind: "validation", protectsRun: false, forcesBossDefeat: false });
            expect(policy).toMatchObject({ countsIncomingDamage: true, lossRemainedPossible: true });
            expect(buildDamage, scenario.id).toBeGreaterThan(0);
        }

        expect(Object.values(enemyDefinitions).some((definition) => definition.leviathanDamage > 0)).toBe(true);
        expect(Object.values(enemyDefinitions).some((definition) => definition.gateDamage > 0)).toBe(true);
    });
});
