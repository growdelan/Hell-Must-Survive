import { describe, expect, it } from "vitest";

import { createPactRunProfile, getPactGateMaxHp } from "./PactRules";
import { createRunInitialization } from "../run/RunInitialization";
import { createRunSeed, SeededRandom } from "../progression/SeededRandom";
import { RunSession } from "../run/RunSession";

describe("baseline PRD 010 przy Potępieniu 0", () => {
    it("nie przesuwa RNG spawnów, ofert kart ani ekonomii runu dla 32 seedów", () => {
        for (let seed = 1; seed <= 32; seed += 1) {
            expect(captureBaseline(seed, true)).toEqual(captureBaseline(seed, false));
        }
    });
});

function captureBaseline(seed: number, createMetaConfig: boolean): object {
    const runSeed = createRunSeed(seed, "development");
    const initialization = createMetaConfig ? createRunInitialization({
        runSeed,
        leviathanMaxHp: 420,
        gateMaxHp: 650,
        broodLimit: 24,
    }) : undefined;
    const spawnRandom = new SeededRandom(runSeed.streams.spawn);
    const session = new RunSession(
        initialization?.sessionConfig,
        seed,
        undefined,
        initialization?.offerSeed ?? runSeed.streams.offers,
        initialization?.gateSeed ?? runSeed.streams.gate,
    );
    session.collectSouls(65);
    const firstOffer = session.getUpgradeOffer().map(({ id }) => id);
    session.chooseUpgrade(firstOffer[0]!);
    session.collectSouls(93);
    const secondOffer = session.getUpgradeOffer().map(({ id }) => id);
    const pact = initialization?.pactProfile
        ?? createPactRunProfile({ "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0 });
    const { runId: _runId, ...progression } = session.getSnapshot();
    return {
        streams: runSeed.streams,
        spawnRolls: Array.from({ length: 16 }, () => spawnRandom.next()),
        firstOffer,
        secondOffer,
        progression,
        gateMaxHp: initialization?.sessionConfig.gateMaxHp ?? getPactGateMaxHp(650, pact),
        damageMultiplier: pact.enemyLeviathanDamageMultiplier,
    };
}
