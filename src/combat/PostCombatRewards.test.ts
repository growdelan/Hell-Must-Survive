import { describe, expect, it } from "vitest";

import { CorruptionProgression } from "../corruption/CorruptionProgression";
import { RunSession } from "../run/RunSession";
import { hasRunEnded } from "../run/RunSession";
import { flushPostCombatRewards } from "./PostCombatRewards";

describe("nagrody śmierci rozliczane po wyniku ticku", () => {
    it.each([
        { target: "Lewiatan", damage: { leviathan: 100 } },
        { target: "Wrota", damage: { gate: 100 } },
    ])("nie uruchamia efektów śmierci wroga po śmiertelnych obrażeniach celu: $target", ({ damage }) => {
        const session = new RunSession({ leviathanMaxHp: 100, gateMaxHp: 100, broodLimit: 8 });
        const progression = new CorruptionProgression();
        let souls = 0;
        let healing = 0;
        let imps = 0;

        session.resolveCombatOutcome(damage, false);
        const resolved = flushPostCombatRewards(["enemy-death"], !hasRunEnded(session.getResult()), () => {
            souls += 20;
            progression.updateCoverage(0.2);
            healing += 5;
            imps += 1;
        });

        expect(resolved).toBe(0);
        expect({ souls, healing, imps }).toEqual({ souls: 0, healing: 0, imps: 0 });
        expect(progression.getSnapshot()).toMatchObject({ maximumCoverage: 0, stage: "stain" });
    });
});
