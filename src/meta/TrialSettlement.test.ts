import { describe, expect, it } from "vitest";
import { createDefaultMetaProfile } from "./MetaProfile";
import { MetaProfileController } from "./MetaProfileController";
import { MetaProfileStorage } from "./MetaProfileStorage";
import { createRunMetaConfig } from "./RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";
import { RunSession, type RunResult } from "../run/RunSession";
import { settleRun } from "./Settlement";
import { evaluateTrial } from "./TrialProgress";
import { normalizeTrialBook, trialRevision, type TrialSelection } from "./TrialBook";

function result(trial: TrialSelection = { id: "T02", revision: trialRevision }): RunResult {
    const session = new RunSession();
    session.resolveCombatOutcome({}, true);
    return { ...session.getResult()!, metaConfig: createRunMetaConfig({ ...createDefaultMetaProfile().lastRunSelection, trial }, createRunSeed(42, "crypto"), () => "trial-run"),
        metaAudit: { formal: true, awakenedPaths: [], reachedGabriel: true } };
}

describe("Rozliczenie Księgi", () => {
    it.each([[49, 100, false], [50, 100, true], [51, 100, true], [50, 101, false], [NaN, 100, false], [100, 0, false]])("próg HP %s/%s", (current, max, earned) => {
        const run = result();
        const settled = settleRun(createDefaultMetaProfile(), { ...run, hp: { ...run.hp, gate: { current, max } } });
        expect(settled.profile.trialBook?.completed.includes("T02")).toBe(earned);
    });
    it("podgląd może odzyskać próg; porażka, brak celu i DEV nie przyznają nagrody", () => {
        const run = result();
        expect(evaluateTrial(run.metaConfig!, normalizeTrialBook(), { gateHp: 49, gateMaxHp: 100 })?.satisfied).toBe(false);
        expect(evaluateTrial(run.metaConfig!, normalizeTrialBook(), { gateHp: 80, gateMaxHp: 100 })?.satisfied).toBe(true);
        for (const candidate of [{ ...run, outcome: "lost" as const }, { ...run, metaConfig: undefined },
            { ...run, metaAudit: { ...run.metaAudit!, formal: false } }]) {
            expect(settleRun(createDefaultMetaProfile(), candidate).profile.trialBook?.completed).toEqual([]);
        }
    });
    it("T01 wymaga aktywacji wybranej synergii, lecz nie pierwszego trafienia", () => {
        const run = result({ id: "T01", revision: trialRevision, synergyId: "doom-spores" });
        for (const activatedSynergies of [undefined, ["bastion-feast"] as const, []]) {
            expect(settleRun(createDefaultMetaProfile(), { ...run, activatedSynergies }).profile.trialBook?.completed).toEqual([]);
        }
        expect(settleRun(createDefaultMetaProfile(), { ...run, activatedSynergies: ["doom-spores"] }).profile.trialBook?.completed).toEqual(["T01"]);
    });
    it("wydarzenia wymagają sukcesu właściwego rodzaju, Ołtarz dokładnie III progu", () => {
        for (const id of ["T03", "T05", "T06"] as const) {
            for (const kind of ["altar", "sinner", "reliquary"] as const) {
                for (const outcome of ["active", "success", "expired", "skipped", "cancelled"] as const) {
                    for (const tier of [2, 3]) {
                        const run = { ...result({ id, revision: trialRevision }), terrainEvents: [{ id: 1, kind, outcome, tier,
                            startedAt: 0, participationMs: 10, healing: 0, souls: 0, cells: 0, damage: 0 }] };
                        const expected = outcome === "success" && (id === "T03" ? kind === "altar" && tier === 3
                            : id === "T05" ? kind === "sinner" : kind === "reliquary");
                        expect(settleRun(createDefaultMetaProfile(), run).profile.trialBook?.completed.includes(id)).toBe(expected);
                        expect(settleRun(createDefaultMetaProfile(), { ...run, outcome: "lost" }).profile.trialBook?.completed).toEqual([]);
                    }
                }
            }
        }
    });
    it("T04 zapisuje tylko różne zwycięskie pierwsze Awakens, bez dawnych statystyk", () => {
        let profile = createDefaultMetaProfile();
        for (const [index, path] of (["abyss", "abyss", "gluttony", "hellspawn"] as const).entries()) {
            const run = result({ id: "T04", revision: trialRevision });
            const candidate = { ...run, metaConfig: { ...run.metaConfig!, settlementId: `step-${index}` },
                metaAudit: { ...run.metaAudit!, firstAwakenedPath: path, awakenedPaths: [path, "hellspawn"] as const },
                build: { ...run.build, ascendantPath: "hellspawn" as const } };
            expect(settleRun(profile, { ...candidate, outcome: "lost" }).profile.trialBook?.paths).toEqual(profile.trialBook?.paths);
            profile = settleRun(profile, candidate).profile;
            expect(profile.trialBook?.paths.length).toBe([1, 1, 2, 3][index]);
            expect(profile.trialBook?.completed.includes("T04")).toBe(index === 3);
        }
        const run = result({ id: "T04", revision: trialRevision });
        expect(settleRun(createDefaultMetaProfile(), run).profile.trialBook?.paths).toEqual([]);
    });
    it("próby doktryn liczą tylko właściwą autoryzowaną doktrynę", () => {
        for (const id of ["T07", "T08"] as const) for (const doctrineId of ["baseline", "iron-siege", "holy-procession"] as const) {
            const run = result({ id, revision: trialRevision });
            const candidate = { ...run, metaConfig: { ...run.metaConfig!, doctrine: { id: doctrineId, revision: "doctrines-v3" } } };
            const profile = { ...createDefaultMetaProfile(), completedChallenges: ["first-formal-result", "first-victory"] };
            expect(settleRun(profile, candidate).profile.trialBook?.completed.includes(id)).toBe(id === "T07" ? doctrineId === "iron-siege" : doctrineId === "holy-procession");
            expect(settleRun(createDefaultMetaProfile(), candidate).profile.trialBook?.completed).toEqual([]);
        }
    });
    it("T04 nie pokazuje nowego kroku po awarii i nie nagradza powtórki poza oknem settlementów", () => {
        const initial = { ...createDefaultMetaProfile(), trialBook: normalizeTrialBook({ paths: ["abyss", "gluttony"] }) };
        const controller = new MetaProfileController(new MetaProfileStorage({ getItem: () => JSON.stringify(initial),
            setItem: () => { throw Error("disk"); }, removeItem: () => {} }));
        const run = result({ id: "T04", revision: trialRevision });
        const candidate = { ...run, metaAudit: { ...run.metaAudit!, firstAwakenedPath: "hellspawn" as const } };
        const failed = controller.settle(candidate);
        expect(failed.status).toBe("save-failed");
        expect(failed.receipt.trial).toMatchObject({ status: "save-failed", paths: ["abyss", "gluttony"] });
        expect(controller.getState().profile.trialBook?.completed).toEqual([]);
        const earned = settleRun(initial, candidate).profile;
        const repeat = settleRun({ ...earned, recentSettlementIds: [] }, candidate);
        expect(repeat.receipt.trial?.status).toBe("already-completed");
        expect(repeat.profile.trialBook).toEqual(earned.trialBook);
    });
    it("nieznana rewizja celu nie odbiera zwykłego Żaru", () => {
        const run = result({ id: "T02", revision: trialRevision });
        const invalid = { ...run, metaConfig: { ...run.metaConfig!, trial: { id: "T02" as const, revision: "old" } } };
        const settled = settleRun(createDefaultMetaProfile(), invalid);
        expect(settled.receipt.totalAward).toBe(settleRun(createDefaultMetaProfile(), run).receipt.totalAward);
        expect(settled.profile.trialBook?.completed).toEqual([]);
    });
    it("zapisuje nagrodę i Żar atomowo; duplikat i awaria nie zmieniają zatwierdzonego profilu", () => {
        let stored: string | null = null;
        let fail = false;
        let writes = 0;
        const controller = new MetaProfileController(new MetaProfileStorage({ getItem: () => stored,
            setItem: (_key, value) => { writes++; if (fail) throw Error("disk"); stored = value; }, removeItem: () => { stored = null; } }));
        fail = true;
        expect(controller.settle(result()).status).toBe("save-failed");
        expect(controller.getState().profile.trialBook?.completed).toEqual([]);
        expect(controller.getState().profile.ember.balance).toBe(0);
        fail = false;
        expect(controller.settle(result()).status).toBe("settled");
        expect(writes).toBe(2);
        expect(controller.getState().profile.trialBook?.completed).toEqual(["T02"]);
        const profile = controller.getState().profile;
        expect(controller.settle(result()).status).toBe("duplicate");
        expect(controller.getState().profile).toBe(profile);
        expect(writes).toBe(2);
    });
});
