import { availableUpgrades, type UpgradePath } from "../progression/Upgrades";
import { RunSession, type RunPhase, type RunSnapshot } from "../run/RunSession";
import type { CanonicalBuildId } from "./AntiCamping";
import { playtestBalanceProfile, scaleSoulsReward } from "./BalanceProfile";

export interface ProgressionStateSample {
    readonly wallTimeMs: number;
    readonly activeTimeMs: number;
    readonly phase: RunPhase;
}

export interface ProgressionRewardSample {
    readonly activeTimeMs: number;
    readonly baseSouls: number;
    readonly finalSouls: number;
}

export interface ProgressionUpgradeSample {
    readonly activeTimeMs: number;
    readonly offeredIds: readonly string[];
    readonly selectedId: string;
    readonly pathPoints: Readonly<Record<UpgradePath, number>>;
}

export interface ProgressionMilestones {
    readonly firstLevelUpMs?: number;
    readonly awakensMs?: number;
    readonly ascendantMs?: number;
    readonly canonicalBuildMs?: number;
}

export type ProgressionAscendantRequirement =
    | Readonly<{ kind: "required"; earliestMs: number; latestMs: number }>
    | Readonly<{ kind: "not-required"; reason: "canonical-hybrid" }>;

export interface ProgressionTrace {
    readonly buildId: CanonicalBuildId;
    readonly ascendantRequirement: ProgressionAscendantRequirement;
    readonly states: readonly ProgressionStateSample[];
    readonly rewards: readonly ProgressionRewardSample[];
    readonly upgrades: readonly ProgressionUpgradeSample[];
    readonly milestones: ProgressionMilestones;
}

const canonicalUpgradeIds: Readonly<Record<CanonicalBuildId, readonly string[]>> = Object.freeze({
    "pure-gluttony": Object.freeze([
        "devouring-maw", "feast-of-flesh", "bottomless-stomach", "ruptured-belly", "second-mouth",
    ]),
    "pure-abyss": Object.freeze([
        "grasp-of-the-abyss", "many-armed-horror", "drag-them-below", "abyssal-reach", "eyes-of-the-deep",
    ]),
    "pure-hellspawn": Object.freeze([
        "brood-within", "parasitic-birth", "infernal-spines", "living-carcass", "broodmother",
    ]),
    "hybrid-feeding-tentacles": Object.freeze([
        "devouring-maw", "feast-of-flesh", "grasp-of-the-abyss", "many-armed-horror",
    ]),
    "hybrid-brood-feast": Object.freeze([
        "devouring-maw", "feast-of-flesh", "brood-within", "parasitic-birth",
    ]),
    "hybrid-tentacled-brood": Object.freeze([
        "grasp-of-the-abyss", "many-armed-horror", "brood-within", "parasitic-birth",
    ]),
});

const hybridUpgradeIds: Readonly<Partial<Record<CanonicalBuildId, string>>> = Object.freeze({
    "hybrid-feeding-tentacles": "feeding-tentacles",
    "hybrid-brood-feast": "brood-feast",
    "hybrid-tentacled-brood": "tentacled-brood",
});

export function isCanonicalBuildComplete(snapshot: RunSnapshot, buildId: CanonicalBuildId): boolean {
    const hybridId = hybridUpgradeIds[buildId];
    const expectedLevel = hybridId === undefined ? 16 : 14;
    return snapshot.level === expectedLevel
        && canonicalUpgradeIds[buildId].every((upgradeId) => (snapshot.upgradeRanks[upgradeId] ?? 0) === 3)
        && (hybridId === undefined || (snapshot.upgradeRanks[hybridId] ?? 0) === 1);
}

export class ProgressionTraceRecorder {
    private readonly states: ProgressionStateSample[] = [];
    private readonly rewards: ProgressionRewardSample[] = [];
    private readonly upgrades: ProgressionUpgradeSample[] = [];
    private firstLevelUpMs: number | undefined;
    private awakensMs: number | undefined;
    private ascendantMs: number | undefined;
    private canonicalBuildMs: number | undefined;

    public constructor(private readonly buildId: CanonicalBuildId) {}

    public recordState(wallTimeMs: number, snapshot: RunSnapshot): void {
        const previous = this.states.at(-1);
        if (previous?.phase !== snapshot.phase || previous.activeTimeMs !== snapshot.activeTimeMs) {
            this.states.push(Object.freeze({ wallTimeMs, activeTimeMs: snapshot.activeTimeMs, phase: snapshot.phase }));
        }
        this.firstLevelUpMs ??= snapshot.level >= 2 ? snapshot.activeTimeMs : undefined;
        this.awakensMs ??= snapshot.gluttonyAwakened || snapshot.abyssAwakened || snapshot.hellspawnAwakened
            ? snapshot.activeTimeMs
            : undefined;
        this.ascendantMs ??= snapshot.ascendantPath === undefined ? undefined : snapshot.activeTimeMs;
        this.canonicalBuildMs ??= isCanonicalBuildComplete(snapshot, this.buildId)
            ? snapshot.activeTimeMs
            : undefined;
    }

    public recordReward(activeTimeMs: number, baseSouls: number, finalSouls: number): void {
        this.rewards.push(Object.freeze({ activeTimeMs, baseSouls, finalSouls }));
    }

    public recordUpgrade(snapshot: RunSnapshot, offeredIds: readonly string[], selectedId: string): void {
        this.upgrades.push(Object.freeze({
            activeTimeMs: snapshot.activeTimeMs,
            offeredIds: Object.freeze([...offeredIds]),
            selectedId,
            pathPoints: Object.freeze({ ...snapshot.pathPoints }),
        }));
    }

    public finish(): ProgressionTrace {
        const ascendantRequirement: ProgressionAscendantRequirement = hybridUpgradeIds[this.buildId] === undefined
            ? Object.freeze({ kind: "required", earliestMs: 660_000, latestMs: 720_000 })
            : Object.freeze({ kind: "not-required", reason: "canonical-hybrid" });
        return Object.freeze({
            buildId: this.buildId,
            ascendantRequirement,
            states: Object.freeze([...this.states]),
            rewards: Object.freeze([...this.rewards]),
            upgrades: Object.freeze([...this.upgrades]),
            milestones: Object.freeze({
                ...(this.firstLevelUpMs === undefined ? {} : { firstLevelUpMs: this.firstLevelUpMs }),
                ...(this.awakensMs === undefined ? {} : { awakensMs: this.awakensMs }),
                ...(this.ascendantMs === undefined ? {} : { ascendantMs: this.ascendantMs }),
                ...(this.canonicalBuildMs === undefined ? {} : { canonicalBuildMs: this.canonicalBuildMs }),
            }),
        });
    }
}

export function getMedianAwakensMs(traces: readonly ProgressionTrace[]): number | undefined {
    const values = traces.flatMap((trace) => trace.milestones.awakensMs ?? []).sort((left, right) => left - right);
    if (values.length === 0) {
        return undefined;
    }
    const middle = Math.floor(values.length / 2);
    return values.length % 2 === 0 ? (values[middle - 1]! + values[middle]!) / 2 : values[middle];
}

export function createDeterministicProgressionValidationTraces(): readonly ProgressionTrace[] {
    return (Object.keys(canonicalUpgradeIds) as CanonicalBuildId[]).map((buildId, buildIndex) => {
        const recorder = new ProgressionTraceRecorder(buildId);
        const definitionIds = new Set([
            ...canonicalUpgradeIds[buildId],
            ...(hybridUpgradeIds[buildId] === undefined ? [] : [hybridUpgradeIds[buildId]!]),
        ]);
        const definitions = availableUpgrades.filter((definition) => definitionIds.has(definition.id));
        const session = new RunSession(undefined, 1900 + buildIndex, definitions);
        let wallTimeMs = 0;
        recorder.recordState(wallTimeMs, session.getSnapshot());

        for (let activeTimeMs = 10_000; activeTimeMs <= 900_000; activeTimeMs += 10_000) {
            session.advance(10_000);
            wallTimeMs += 10_000;
            const baseSouls = activeTimeMs <= 300_000 ? 20 : activeTimeMs <= 690_000 ? 55 : 150;
            const finalSouls = scaleSoulsReward(baseSouls, playtestBalanceProfile.soulsRewardMultiplier);
            recorder.recordReward(session.getSnapshot().activeTimeMs, baseSouls, finalSouls);
            session.collectSouls(finalSouls);
            recorder.recordState(wallTimeMs, session.getSnapshot());
            while (session.getSnapshot().phase === "levelUp") {
                const snapshot = session.getSnapshot();
                const offer = session.getUpgradeOffer();
                const selected = selectPresetUpgrade(buildId, snapshot, offer.map((card) => card.id));
                if (selected === undefined) {
                    break;
                }
                recorder.recordUpgrade(snapshot, offer.map((card) => card.id), selected);
                session.chooseUpgrade(selected);
                wallTimeMs += 2_000;
                recorder.recordState(wallTimeMs, session.getSnapshot());
            }
            if (activeTimeMs === 120_000) {
                session.setPaused(true);
                recorder.recordState(wallTimeMs, session.getSnapshot());
                wallTimeMs += 3_000;
                session.setPaused(false);
                recorder.recordState(wallTimeMs, session.getSnapshot());
            }
        }
        return recorder.finish();
    });
}

function selectPresetUpgrade(
    buildId: CanonicalBuildId,
    snapshot: RunSnapshot,
    offeredIds: readonly string[],
): string | undefined {
    const hybridId = hybridUpgradeIds[buildId];
    if (hybridId !== undefined && offeredIds.includes(hybridId)) {
        return hybridId;
    }
    return [...offeredIds]
        .filter((id) => canonicalUpgradeIds[buildId].includes(id))
        .sort((left, right) => (snapshot.upgradeRanks[left] ?? 0) - (snapshot.upgradeRanks[right] ?? 0)
            || canonicalUpgradeIds[buildId].indexOf(left) - canonicalUpgradeIds[buildId].indexOf(right))[0];
}
