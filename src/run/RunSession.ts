import type { HellRootsContext } from "../hellRoots/HellRootsContext";
import { HellOrgans } from "../hellRoots/HellOrgans";
import { BileBladder } from "../hellRoots/BileBladder";
import { ShacklingSinew } from "../hellRoots/ShacklingSinew";
import { SoulVessel } from "../hellRoots/SoulVessel";
import { RevengeNerve } from "../hellRoots/RevengeNerve";
import { WatchfulEye } from "../hellRoots/WatchfulEye";
import { BrandingTongue } from "../hellRoots/BrandingTongue";
import { SiegeLung } from "../hellRoots/SiegeLung";
import { evaluateTrial, type TrialProgress } from "../meta/TrialProgress";
import { normalizeTrialBook, type TrialBook } from "../meta/TrialBook";
import type { RunMetaSelection } from "../meta/RunMetaConfig";
import type { ManeuverSummary } from "../crusade/DoctrineManeuvers";
import { TerrainEventRuntime, type TerrainEventState, type TerrainEventSummary } from "../events/TerrainEvents";
import { SynergyState, type SynergyCounter, type SynergyId } from "../progression/Synergies";
import type { AwakensVariantId } from "../meta/MetaIdentifiers";
import { applyDamage } from "../combat/Combat";
import type { RunMetaConfig } from "../meta/RunMetaConfig";
import type { RunSettlementOutcome } from "../meta/Settlement";
import { deriveSeed, SeededRandom } from "../progression/SeededRandom";
import { createGateDraftOffer, type GateDraftCard } from "../progression/GateDraft";
import {
    createUpgradeOffer,
    availableUpgrades,
    getLegalUpgradeDefinitions,
    isHybridUpgrade,
    type UpgradeCard,
    type UpgradeDefinition,
    type UpgradePath,
} from "../progression/Upgrades";
import {
    bottomlessDevourThreshold,
    getBottomlessMaxHpCap,
    getBottomlessMaxHpGain,
    getFeastHealing,
    gluttonyAscendantThreshold,
    gluttonyAwakeningThreshold,
} from "../progression/Gluttony";
import { abyssAscendantThreshold, abyssAwakeningThreshold } from "../progression/Abyss";
import { hellspawnAscendantThreshold, hellspawnAwakeningThreshold } from "../progression/Hellspawn";
import type { DevourBatch } from "../progression/DevouringMaw";
import {
    soulFurnaceHealingSourceId,
    SoulFurnaceRuntime,
    type SoulFurnaceDeathResolution,
    type SoulFurnaceSnapshot,
} from "../combat/SoulFurnace";
import { getCrusadePhase } from "../crusade/CrusadeDirector";
import { playtestBalanceProfile } from "../playtest/BalanceProfile";
import {
    CorruptionProgression,
    type CorruptionBonusState,
    type CorruptionRunSummary,
    type CorruptionSnapshot,
    type CorruptionSpecialization,
} from "../corruption/CorruptionProgression";
import { getCrimsonLeviathanDamageMultiplier, getCrimsonRegeneration } from "../corruption/CorruptionSpecializations";
import {
    GateFortificationState,
    maximumGateDrafts,
    type GateFortificationSnapshot,
} from "./GateFortificationState";
import type { GateRunSummary } from "../progression/GateUpgrades";

export type RunPhase = "playing" | "levelUp" | "paused" | "won" | "lost";
export type LossReason = "leviathan-destroyed" | "gate-destroyed";
export type RunEndReason = LossReason | "gabriel-defeated";

export interface RunSoulSummary {
    readonly produced: number;
    readonly collected: number;
    readonly remaining: number;
    readonly lost: number;
}

export interface RunConfig {
    readonly hellRoots?: HellRootsContext;
    readonly trialSelection?: RunMetaSelection;
    readonly trialBook?: TrialBook;
    readonly leviathanMaxHp: number;
    readonly gateMaxHp: number;
    readonly firstLevelSouls?: number;
    readonly levelSoulGrowth?: number;
    readonly broodLimit?: number;
    readonly initialUpgradeRanks?: Readonly<Record<string, number>>;
}

export interface RunSnapshot {
    readonly gateCooldowns?: readonly import("./GateCooldowns").GateCooldownSnapshot[];
    readonly hellRoots?: HellRootsContext;
    readonly synergies?: readonly Readonly<SynergyCounter & { id: SynergyId }>[];
    readonly trialProgress?: TrialProgress;
    readonly trialWarning?: string;
    readonly terrainEvent?: TerrainEventState;
    readonly bastionStatus?: { readonly charges: number; readonly preparing: boolean; readonly cooldownMs: number };
    readonly activeAwakensVariant?: AwakensVariantId;
    readonly runId: number;
    readonly phase: RunPhase;
    readonly activeTimeMs: number;
    readonly crusadePhaseId: string;
    readonly crusadePhaseName: string;
    readonly leviathanHp: number;
    readonly leviathanMaxHp: number;
    readonly gateHp: number;
    readonly gateMaxHp: number;
    readonly enemiesDefeated: number;
    readonly souls: number;
    readonly soulsForNextLevel: number;
    readonly level: number;
    readonly pendingLevelUps: number;
    readonly upgradeRanks: Readonly<Record<string, number>>;
    readonly pathPoints: Readonly<Record<UpgradePath, number>>;
    readonly gluttonyAwakened: boolean;
    readonly abyssAwakened: boolean;
    readonly hellspawnAwakened: boolean;
    readonly ascendantPath?: UpgradePath;
    readonly firstAwakenedPath?: UpgradePath;
    readonly devouredEnemies: number;
    readonly bottomlessDevoursTowardNext: number;
    readonly bottomlessBonusMaxHp: number;
    readonly bottomlessBonusCap: number;
    readonly corruption: CorruptionSnapshot;
    readonly gateFortifications: GateFortificationSnapshot & SoulFurnaceSnapshot;
    readonly lossReason?: LossReason;
}

export interface CombatOutcomeResolution {
    readonly gateDamageAccepted: boolean;
}

export interface RunResult {
    readonly hellRoots?: HellRootsContext;
    readonly activatedSynergies?: readonly SynergyId[];
    readonly doctrineManeuvers?: readonly Readonly<ManeuverSummary>[];
    readonly terrainEvents?: readonly Readonly<TerrainEventSummary>[];
    readonly synergies?: readonly Readonly<SynergyCounter & { id: SynergyId }>[];
    readonly runId: number;
    readonly outcome: "won" | "lost";
    readonly reason: RunEndReason;
    readonly seed: number;
    readonly activeTimeMs: number;
    readonly leviathanHp: number;
    readonly gateHp: number;
    readonly enemiesDefeated: number;
    readonly build: Readonly<{
        level: number;
        pathPoints: Readonly<Record<UpgradePath, number>>;
        ascendantPath?: UpgradePath;
        firstAwakenedPath?: UpgradePath;
        awakenedPaths?: readonly UpgradePath[];
        activeAwakensVariant?: AwakensVariantId;
        upgrades: readonly Readonly<{ id: string; name: string; rank: number }>[];
    }>;
    readonly stats: Readonly<{ enemiesDefeated: number; devouredEnemies: number }>;
    readonly hp: Readonly<{
        leviathan: Readonly<{ current: number; max: number }>;
        gate: Readonly<{ current: number; max: number }>;
    }>;
    readonly corruption: CorruptionRunSummary;
    readonly souls?: Readonly<RunSoulSummary>;
    readonly gate?: Readonly<GateRunSummary>;
    readonly metaConfig?: RunMetaConfig;
    readonly metaAudit?: Readonly<{
        formal: boolean;
        awakenedPaths: readonly UpgradePath[];
        firstAwakenedPath?: UpgradePath;
        reachedGabriel: boolean;
    }>;
    readonly settlement?: RunSettlementOutcome;
}

export interface DevourReward {
    readonly healed: number;
    readonly maxHpGained: number;
}

export function hasRunEnded(result: RunResult | undefined): result is RunResult {
    return result !== undefined;
}

export function attachRunSoulSummary(result: RunResult, souls: RunSoulSummary): RunResult {
    return Object.freeze({ ...result, souls: Object.freeze({ ...souls }) });
}

export function attachGateRunSummary(result: RunResult, gate: Readonly<GateRunSummary>): RunResult {
    const immutableGate = Object.freeze({
        ...gate,
        upgrades: Object.freeze({ ...gate.upgrades }),
        damageBySource: Object.freeze({ ...gate.damageBySource }),
    });
    return Object.freeze({ ...result, gate: immutableGate });
}

export function attachRunMetaConfig(result: RunResult, metaConfig: RunMetaConfig): RunResult {
    return Object.freeze({ ...result, metaConfig });
}

export function attachRunMetaAudit(result: RunResult, audit: NonNullable<RunResult["metaAudit"]>): RunResult {
    return Object.freeze({
        ...result,
        metaAudit: Object.freeze({ ...audit, awakenedPaths: Object.freeze([...audit.awakenedPaths]) }),
    });
}

export function attachRunSettlement(result: RunResult, settlement: RunSettlementOutcome): RunResult {
    return Object.freeze({ ...result, settlement });
}

const defaultConfig: RunConfig = {
    leviathanMaxHp: 420,
    gateMaxHp: 650,
    firstLevelSouls: playtestBalanceProfile.firstLevelSouls,
    levelSoulGrowth: playtestBalanceProfile.levelSoulGrowth,
    broodLimit: 24,
};

const emptyGateDraftOffer: readonly GateDraftCard[] = Object.freeze([]);

let nextRunId = 1;

export class RunSession {
    private leviathanHp: number;
    private leviathanMaxHp: number;
    private activeAwakensVariant?: AwakensVariantId;
    private gateHp: number;
    private activeTimeMs = 0;
    private enemiesDefeated = 0;
    private phase: RunPhase = "playing";
    private lossReason: LossReason | undefined;
    private won = false;
    private souls = 0;
    private level = 1;
    private pendingLevelUps = 0;
    private externallyPaused = false;
    private currentOffer: UpgradeCard[] = [];
    private readonly upgradeRanks = new Map<string, number>();
    private readonly hybridOfferDeadlines = new Map<string, number>();
    private readonly offeredHybridIds = new Set<string>();
    private offersPrepared = 0;
    private lastBaseUpgradePath: UpgradePath | undefined;
    private lastUnlockedUpgradeNames: readonly string[] = [];
    private devouredEnemies = 0;
    private bottomlessProgress = 0;
    private bottomlessBonusMaxHp = 0;
    private gluttonyAwakened = false;
    private abyssAwakened = false;
    private hellspawnAwakened = false;
    private ascendantPath: UpgradePath | undefined;
    private firstAwakenedPath: UpgradePath | undefined;
    private readonly random: SeededRandom;
    private readonly gateRandom: SeededRandom;
    private currentGateOffer = emptyGateDraftOffer;
    private readonly corruption: CorruptionProgression;
    private readonly gateFortifications = new GateFortificationState();
    public terrainShield = 0;
    public terrainShieldUntil = 0;
    public terrainMagnetUntil = 0;
    public terrainFrenzyUntil = 0;
    public terrainFrenzyMultiplier = 1;
    public terrainEvents: TerrainEventRuntime;
    public bastionStatus: RunSnapshot["bastionStatus"];
    public readonly synergies = new SynergyState();
    public readonly hellOrgans: HellOrgans;
    public readonly siegeLung = new SiegeLung();
    public readonly bileBladder = new BileBladder();
    public readonly shacklingSinew = new ShacklingSinew();
    public readonly soulVessel = new SoulVessel();
    public readonly revengeNerve = new RevengeNerve();
    public readonly watchfulEye = new WatchfulEye();
    public readonly brandingTongue = new BrandingTongue();
    private readonly soulFurnace = new SoulFurnaceRuntime();
    public readonly runId = nextRunId++;

    public constructor(
        private readonly config: RunConfig = defaultConfig,
        public readonly seed = 1,
        private readonly upgradeDefinitions: readonly UpgradeDefinition[] = availableUpgrades,
        offerSeed = seed,
        gateSeed = deriveSeed(seed, "gate"),
    ) {
        this.corruption = new CorruptionProgression(config.hellRoots?.experiment);
        this.hellOrgans = new HellOrgans(seed);
        this.terrainEvents = new TerrainEventRuntime(seed);
        this.leviathanMaxHp = config.leviathanMaxHp;
        this.leviathanHp = config.leviathanMaxHp;
        this.gateHp = config.gateMaxHp;
        this.random = new SeededRandom(offerSeed);
        this.gateRandom = new SeededRandom(gateSeed);
        for (const [upgradeId, requestedRank] of Object.entries(config.initialUpgradeRanks ?? {})) {
            const definition = this.upgradeDefinitions.find((candidate) => candidate.id === upgradeId);
            if (definition === undefined || !Number.isFinite(requestedRank) || requestedRank <= 0) {
                continue;
            }
            this.upgradeRanks.set(upgradeId, Math.min(definition.maxRank, Math.floor(requestedRank)));
        }
        this.level = 1 + [...this.upgradeRanks.values()].reduce((total, rank) => total + rank, 0);
        this.refreshTransformations();
        for (const path of ["gluttony", "abyss", "hellspawn"] as const) {
            this.tryClaimAscendant(path);
        }
    }

    public healGateFromTerrainEvent(): number {
        if (this.isEnded() || this.phase !== "playing") return 0;
        const before = this.gateHp;
        const amount = this.config.gateMaxHp * 0.15;
        this.gateHp = Math.min(this.config.gateMaxHp, this.gateHp + amount);
        this.terrainShield = Math.min(this.config.gateMaxHp * 0.15, this.terrainShield + amount - (this.gateHp - before));
        this.terrainShieldUntil = this.activeTimeMs + 45000;
        return this.gateHp - before;
    }

    public synchronizeSynergies(): void {
        this.synergies.synchronize({ upgradeRanks: Object.fromEntries(this.upgradeRanks),
            gateRanks: this.gateFortifications.getSnapshot().upgrades,
            specialization: this.corruption.getSnapshot().specialization }, this.activeTimeMs);
    }

    public addBastionWard(): number {
        if (this.isEnded() || this.gateHp <= 0 || !this.synergies.has("bastion-feast")) return 0;
        const gate = this.gateFortifications.getSnapshot();
        return this.soulFurnace.addBastionWard(this.gateHp, this.config.gateMaxHp, gate.upgrades.soul_furnace ?? 0, gate.ascended);
    }

    public advance(deltaMs: number): void {
        if (this.phase === "playing" && Number.isFinite(deltaMs) && deltaMs > 0) {
            this.synchronizeSynergies();
            this.activeTimeMs += deltaMs;
            if (this.activeTimeMs >= this.terrainShieldUntil) this.terrainShield = 0;
            if (this.activeTimeMs >= this.terrainFrenzyUntil) this.terrainFrenzyMultiplier = 1;
            const gateFortifications = this.gateFortifications.getSnapshot();
            this.soulFurnace.advance(
                deltaMs,
                true,
                this.config.gateMaxHp,
                gateFortifications.upgrades.soul_furnace ?? 0,
                gateFortifications.ascended,
            );
        }
    }

    public setPaused(paused: boolean): void {
        if (this.isEnded()) {
            return;
        }

        this.externallyPaused = paused;
        this.refreshPhase();
    }

    public activateAwakensVariant(variantId: AwakensVariantId): void {
        if (this.activeAwakensVariant !== undefined || this.isEnded()) return;
        this.activeAwakensVariant = variantId;
        if (variantId === "second-heart") {
            const bonus = this.leviathanMaxHp * 0.15;
            this.leviathanMaxHp += bonus;
            this.leviathanHp += bonus;
        }
    }

    public damageLeviathan(damage: number): void {
        this.damageTargets({ leviathan: damage });
    }

    public damageGate(damage: number): boolean {
        if (this.isEnded()) {
            return false;
        }
        const accepted = this.applyGateDamage(damage);
        this.resolveLoss();
        return accepted;
    }

    public damageTargets(damage: Readonly<{ leviathan?: number; gate?: number }>): void {
        if (this.isEnded()) {
            return;
        }

        if (damage.leviathan !== undefined) {
            const corruption = this.corruption.getSnapshot();
            this.leviathanHp = applyDamage(this.leviathanHp, damage.leviathan * (this.activeAwakensVariant === "void-shelter" ? 0.9 : 1)
                * getCrimsonLeviathanDamageMultiplier(
                    corruption.specialization,
                    corruption.stage,
                    corruption.bonusState,
                ));
        }
        if (damage.gate !== undefined) {
            this.applyGateDamage(damage.gate);
        }

        this.resolveLoss();
    }

    public resolveCombatOutcome(
        damage: Readonly<{ leviathan?: number; gate?: number }>,
        bossDefeated: boolean,
    ): CombatOutcomeResolution {
        if (this.isEnded()) {
            return { gateDamageAccepted: false };
        }
        if (damage.leviathan !== undefined) {
            const corruption = this.corruption.getSnapshot();
            this.leviathanHp = applyDamage(this.leviathanHp, damage.leviathan * (this.activeAwakensVariant === "void-shelter" ? 0.9 : 1)
                * getCrimsonLeviathanDamageMultiplier(
                    corruption.specialization,
                    corruption.stage,
                    corruption.bonusState,
                ));
        }
        const gateDamageAccepted = damage.gate === undefined ? false : this.applyGateDamage(damage.gate);
        this.resolveLoss();
        if (!this.isEnded() && bossDefeated) {
            this.won = true;
            this.phase = "won";
        }
        return { gateDamageAccepted };
    }

    public defeatBoss(): void {
        this.resolveCombatOutcome({}, true);
    }

    public recordEnemyDefeated(): void {
        if (!this.isEnded()) {
            this.enemiesDefeated += 1;
        }
    }

    public recordSoulFurnaceDeath(deathId: number, distanceFromGate: number): SoulFurnaceDeathResolution {
        if (this.isEnded() || this.phase !== "playing") {
            return {
                sourceId: soulFurnaceHealingSourceId,
                triggered: false,
                gateHp: this.gateHp,
                healed: 0,
                soulWardGained: 0,
            };
        }
        const gateFortifications = this.gateFortifications.getSnapshot();
        const resolution = this.soulFurnace.resolveDeath(
            deathId,
            distanceFromGate,
            this.gateHp,
            this.config.gateMaxHp,
            this.activeTimeMs,
            gateFortifications.upgrades.soul_furnace ?? 0,
            gateFortifications.ascended,
        );
        this.gateHp = resolution.gateHp;
        return resolution;
    }

    public healGateFromOrgan(ratio: number): number {
        if (this.isEnded() || this.phase !== "playing" || !this.gateFortifications.getSnapshot().upgrades.soul_furnace) return 0;
        const healed = this.soulFurnace.healFromOrgan(this.gateHp, this.config.gateMaxHp, ratio);
        this.gateHp += healed;
        return healed;
    }

    public recordDevourBatch(batch: DevourBatch): DevourReward {
        if (this.isEnded() || batch.victims.length === 0) {
            return { healed: 0, maxHpGained: 0 };
        }

        const previousHp = this.leviathanHp;
        let maxHpGained = 0;
        for (const victim of batch.victims) {
            this.devouredEnemies += 1;
            this.healLeviathan(getFeastHealing(this.getUpgradeRank("feast-of-flesh"), victim.targetClass));

            const bottomlessRank = this.getUpgradeRank("bottomless-stomach");
            const bottomlessCap = getBottomlessMaxHpCap(bottomlessRank);
            if (bottomlessRank > 0 && this.bottomlessBonusMaxHp < bottomlessCap) {
                this.bottomlessProgress += 1;
                if (this.bottomlessProgress >= bottomlessDevourThreshold) {
                    this.bottomlessProgress -= bottomlessDevourThreshold;
                    const gained = Math.min(
                        getBottomlessMaxHpGain(bottomlessRank),
                        bottomlessCap - this.bottomlessBonusMaxHp,
                    );
                    this.bottomlessBonusMaxHp += gained;
                    maxHpGained += gained;
                    this.increaseLeviathanMaxHp(gained);
                }
            }
        }

        return { healed: this.leviathanHp - previousHp, maxHpGained };
    }

    public healLeviathan(amount: number): void {
        if (this.isEnded() || !Number.isFinite(amount) || amount <= 0) {
            return;
        }
        this.leviathanHp = Math.min(this.leviathanMaxHp, this.leviathanHp + amount);
    }

    public tryClaimAscendant(path: UpgradePath): boolean {
        if (this.ascendantPath !== undefined) {
            return this.ascendantPath === path;
        }
        const threshold = path === "abyss"
            ? abyssAscendantThreshold
            : path === "hellspawn"
                ? hellspawnAscendantThreshold
                : gluttonyAscendantThreshold;
        if (this.getPathPoints(path) < threshold) {
            return false;
        }
        this.ascendantPath = path;
        return true;
    }

    public collectSouls(amount: number): void {
        if (this.isEnded() || !Number.isFinite(amount) || amount <= 0) {
            return;
        }

        this.souls += amount;
        if (this.config.hellRoots?.experiment) return;
        while (this.souls >= this.soulsRequiredForLevel(this.level)) {
            this.souls -= this.soulsRequiredForLevel(this.level);
            this.level += 1;
            this.pendingLevelUps += 1;
        }
        if (this.pendingLevelUps > 0 && this.currentOffer.length === 0) {
            this.prepareNextOffer();
        }
        this.refreshPhase();
    }

    public getUpgradeOffer(): readonly UpgradeCard[] {
        return this.currentOffer;
    }

    public chooseUpgrade(upgradeId: string): boolean {
        if (this.isEnded() || !this.currentOffer.some((card) => card.id === upgradeId)) {
            return false;
        }

        const legalBefore = new Set(this.getLegalDefinitions().map((definition) => definition.id));
        this.upgradeRanks.set(upgradeId, (this.upgradeRanks.get(upgradeId) ?? 0) + 1);
        const selectedDefinition = this.upgradeDefinitions.find((definition) => definition.id === upgradeId);
        const selectedPath = selectedDefinition?.path;
        if (selectedDefinition !== undefined && !isHybridUpgrade(selectedDefinition)) {
            this.lastBaseUpgradePath = selectedDefinition.path;
        }
        this.refreshTransformations();
        const gluttonyPoints = this.getPathPoints("gluttony");
        const abyssPoints = this.getPathPoints("abyss");
        const hellspawnPoints = this.getPathPoints("hellspawn");
        if (selectedPath === "gluttony" && gluttonyPoints >= gluttonyAscendantThreshold) {
            this.tryClaimAscendant(selectedPath);
        } else if (selectedPath === "abyss" && abyssPoints >= abyssAscendantThreshold) {
            this.tryClaimAscendant(selectedPath);
        } else if (selectedPath === "hellspawn" && hellspawnPoints >= hellspawnAscendantThreshold) {
            this.tryClaimAscendant(selectedPath);
        }
        this.lastUnlockedUpgradeNames = this.getLegalDefinitions()
            .filter((definition) => !legalBefore.has(definition.id))
            .map((definition) => definition.name);
        this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
        this.currentOffer = [];
        if (this.pendingLevelUps > 0) {
            this.prepareNextOffer();
        }
        this.refreshPhase();
        return true;
    }

    public getUpgradeRank(upgradeId: string): number {
        return this.upgradeRanks.get(upgradeId) ?? 0;
    }

    public prepareGateDraft(): boolean {
        if (this.isEnded() || this.currentGateOffer.length > 0
            || this.gateFortifications.getSnapshot().draftsCompleted >= maximumGateDrafts) {
            return false;
        }
        this.currentGateOffer = createGateDraftOffer(this.gateFortifications.getSnapshot(), this.gateRandom);
        return this.currentGateOffer.length === 3;
    }

    public getGateDraftOffer(): readonly GateDraftCard[] {
        return this.currentGateOffer;
    }

    public chooseGateUpgrade(upgradeId: string): boolean {
        if (this.isEnded() || !this.currentGateOffer.some((card) => card.id === upgradeId)) {
            return false;
        }
        if (!this.gateFortifications.applyUpgrade(upgradeId)) {
            return false;
        }
        this.currentGateOffer = emptyGateDraftOffer;
        return true;
    }

    public getLastUnlockedUpgradeNames(): readonly string[] {
        return this.lastUnlockedUpgradeNames;
    }

    public getBroodLimit(): number {
        const requested = this.config.broodLimit ?? defaultConfig.broodLimit!;
        return Math.max(1, Math.floor(Number.isFinite(requested) ? requested : defaultConfig.broodLimit!));
    }

    public updateCorruption(coverage: number, bonusState: CorruptionBonusState): boolean {
        if (this.isEnded()) {
            return false;
        }
        this.corruption.updateCoverage(coverage);
        this.corruption.updateBonusState(bonusState);
        if (this.config.hellRoots?.experiment || this.corruption.getSnapshot().maximumCoverage < 0.9) {
            return false;
        }
        return this.gateFortifications.ascend(this.activeTimeMs);
    }

    public initializeDevelopmentGatePreset(ranks: Readonly<Record<string, number>>): void {
        if ((import.meta as ImportMeta & { readonly env?: { readonly DEV?: boolean } }).env?.DEV && !this.isEnded()) this.gateFortifications.initializeDevelopmentPreset(ranks);
    }

    public applyGateUpgrade(upgradeId: string): boolean {
        if (this.isEnded()) {
            return false;
        }
        return this.gateFortifications.applyUpgrade(upgradeId);
    }

    public ascendGateFortifications(): boolean {
        if (this.isEnded()) {
            return false;
        }
        return this.gateFortifications.ascend(this.activeTimeMs);
    }

    public chooseCorruptionSpecialization(specialization: CorruptionSpecialization): boolean {
        if (this.isEnded()) {
            return false;
        }
        return this.corruption.chooseSpecialization(specialization);
    }

    public applyCrimsonRegeneration(deltaMs: number): number {
        if (this.isEnded()) {
            return 0;
        }
        const corruption = this.corruption.getSnapshot();
        const previousHp = this.leviathanHp;
        this.healLeviathan(getCrimsonRegeneration(
            this.leviathanMaxHp,
            deltaMs,
            corruption.specialization,
            corruption.bonusState,
            corruption.stage,
        ));
        return this.leviathanHp - previousHp;
    }

    public getSnapshot(): RunSnapshot {
        const crusadePhase = getCrusadePhase(this.activeTimeMs);
        const gateFortifications = this.gateFortifications.getSnapshot();
        const pathPoints = {
            gluttony: this.getPathPoints("gluttony"),
            abyss: this.getPathPoints("abyss"),
            hellspawn: this.getPathPoints("hellspawn"),
        } satisfies Record<UpgradePath, number>;
        return {
            ...(this.config.trialSelection === undefined ? {} : { trialProgress: evaluateTrial(this.config.trialSelection,
                normalizeTrialBook(this.config.trialBook), { gateHp: this.gateHp, gateMaxHp: this.config.gateMaxHp, activatedSynergies: [...this.synergies.activated], terrainEvents: this.terrainEvents.summaries, firstAwakenedPath: this.firstAwakenedPath }),
                trialWarning: this.config.trialSelection.trialWarning }),
            bastionStatus: this.bastionStatus === undefined ? undefined : { ...this.bastionStatus },
            terrainEvent: this.terrainEvents.snapshot(),
            ...(this.config.hellRoots === undefined ? {} : { hellRoots: this.config.hellRoots }),
            synergies: Object.freeze([...this.synergies.counters]
                .map(([id, counter]) => Object.freeze({ id, ...counter }))),
            runId: this.runId,
            phase: this.phase,
            activeTimeMs: this.activeTimeMs,
            crusadePhaseId: crusadePhase.id,
            crusadePhaseName: crusadePhase.name,
            leviathanHp: this.leviathanHp,
            leviathanMaxHp: this.leviathanMaxHp,
            activeAwakensVariant: this.activeAwakensVariant,
            gateHp: this.gateHp,
            gateMaxHp: this.config.gateMaxHp,
            enemiesDefeated: this.enemiesDefeated,
            souls: this.souls,
            soulsForNextLevel: this.soulsRequiredForLevel(this.level),
            level: this.level,
            pendingLevelUps: this.pendingLevelUps,
            upgradeRanks: Object.fromEntries(this.upgradeRanks),
            pathPoints,
            gluttonyAwakened: this.gluttonyAwakened,
            abyssAwakened: this.abyssAwakened,
            hellspawnAwakened: this.hellspawnAwakened,
            ...(this.ascendantPath === undefined ? {} : { ascendantPath: this.ascendantPath }),
            ...(this.firstAwakenedPath === undefined ? {} : { firstAwakenedPath: this.firstAwakenedPath }),
            devouredEnemies: this.devouredEnemies,
            bottomlessDevoursTowardNext: this.bottomlessProgress,
            bottomlessBonusMaxHp: this.bottomlessBonusMaxHp,
            bottomlessBonusCap: getBottomlessMaxHpCap(this.getUpgradeRank("bottomless-stomach")),
            corruption: this.corruption.getSnapshot(),
            gateFortifications: Object.freeze({
                ...gateFortifications,
                ...this.soulFurnace.getSnapshot(
                    this.config.gateMaxHp,
                    gateFortifications.upgrades.soul_furnace ?? 0,
                    gateFortifications.ascended,
                    this.synergies.has("bastion-feast"),
                ),
            }),
            ...(this.lossReason === undefined ? {} : { lossReason: this.lossReason }),
        };
    }

    public getResult(): RunResult | undefined {
        if (this.lossReason === undefined && !this.won) {
            return undefined;
        }
        const pathPoints = this.getSnapshot().pathPoints;
        const upgrades = [...this.upgradeRanks].map(([id, rank]) => Object.freeze({
            id,
            name: this.upgradeDefinitions.find((definition) => definition.id === id)?.name ?? id,
            rank,
        }));
        const build = Object.freeze({
            level: this.level,
            pathPoints: Object.freeze({ ...pathPoints }),
            ...(this.ascendantPath === undefined ? {} : { ascendantPath: this.ascendantPath }),
            ...(this.firstAwakenedPath === undefined ? {} : { firstAwakenedPath: this.firstAwakenedPath }),
            awakenedPaths: Object.freeze((["gluttony", "abyss", "hellspawn"] as const).filter(path => ({
                gluttony: this.gluttonyAwakened,
                abyss: this.abyssAwakened,
                hellspawn: this.hellspawnAwakened,
            })[path])),
            ...(this.activeAwakensVariant === undefined ? {} : { activeAwakensVariant: this.activeAwakensVariant }),
            upgrades: Object.freeze(upgrades),
        });
        const stats = Object.freeze({ enemiesDefeated: this.enemiesDefeated, devouredEnemies: this.devouredEnemies });
        const hp = Object.freeze({
            leviathan: Object.freeze({ current: this.leviathanHp, max: this.leviathanMaxHp }),
            gate: Object.freeze({ current: this.gateHp, max: this.config.gateMaxHp }),
        });
        return Object.freeze({
            ...(this.config.hellRoots === undefined ? {} : { hellRoots: this.config.hellRoots }),
            runId: this.runId,
            terrainEvents: Object.freeze(this.terrainEvents.summaries.map(summary => Object.freeze({ ...summary, outcome: summary.outcome === "active" ? "cancelled" as const : summary.outcome }))),
            outcome: this.won ? "won" : "lost",
            reason: this.won ? "gabriel-defeated" : this.lossReason!,
            seed: this.seed,
            activeTimeMs: this.activeTimeMs,
            leviathanHp: this.leviathanHp,
            gateHp: this.gateHp,
            enemiesDefeated: this.enemiesDefeated,
            build,
            stats,
            hp,
            corruption: this.corruption.getRunSummary(),
            activatedSynergies: Object.freeze([...this.synergies.activated]),
            synergies: Object.freeze([...this.synergies.counters].map(([id, counter]) => Object.freeze({ id, ...counter }))),
        });
    }

    private resolveLoss(): void {
        if (this.leviathanHp <= 0) {
            this.phase = "lost";
            this.lossReason = "leviathan-destroyed";
        } else if (this.gateHp <= 0) {
            this.phase = "lost";
            this.lossReason = "gate-destroyed";
        }
    }

    private applyGateDamage(damage: number): boolean {
        if (!Number.isFinite(damage) || damage <= 0) {
            return false;
        }
        const absorbed = Math.min(this.terrainShield, damage);
        this.terrainShield -= absorbed;
        const resolution = this.soulFurnace.absorbDamage(damage - absorbed);
        this.gateHp = applyDamage(this.gateHp, resolution.damageToGate);
        return true;
    }

    private refreshTransformations(): void {
        const newlyAwakened = !this.gluttonyAwakened && this.getPathPoints("gluttony") >= gluttonyAwakeningThreshold
            ? "gluttony"
            : !this.abyssAwakened && this.getPathPoints("abyss") >= abyssAwakeningThreshold
                ? "abyss"
                : !this.hellspawnAwakened && this.getPathPoints("hellspawn") >= hellspawnAwakeningThreshold
                    ? "hellspawn"
                    : undefined;
        this.gluttonyAwakened ||= this.getPathPoints("gluttony") >= gluttonyAwakeningThreshold;
        this.abyssAwakened ||= this.getPathPoints("abyss") >= abyssAwakeningThreshold;
        this.hellspawnAwakened ||= this.getPathPoints("hellspawn") >= hellspawnAwakeningThreshold;
        this.firstAwakenedPath ??= newlyAwakened;
    }

    private getPathPoints(path: UpgradePath): number {
        return this.upgradeDefinitions.reduce((total, definition) => definition.path === path && !isHybridUpgrade(definition)
            ? total + (this.upgradeRanks.get(definition.id) ?? 0)
            : total, 0);
    }

    private increaseLeviathanMaxHp(amount: number): void {
        if (!Number.isFinite(amount) || amount <= 0) {
            return;
        }
        const healthRatio = this.leviathanMaxHp > 0 ? this.leviathanHp / this.leviathanMaxHp : 0;
        this.leviathanMaxHp += amount;
        this.leviathanHp = Math.min(this.leviathanMaxHp, this.leviathanMaxHp * healthRatio);
    }

    private prepareNextOffer(): void {
        const pathPoints = this.getPathPointRecord();
        const beforeFirstAwakens = !this.gluttonyAwakened && !this.abyssAwakened && !this.hellspawnAwakened;
        const legalIds = new Set(this.getLegalDefinitions(pathPoints).map((definition) => definition.id));
        for (const definition of this.upgradeDefinitions) {
            if (!isHybridUpgrade(definition) || this.getUpgradeRank(definition.id) > 0
                || this.offeredHybridIds.has(definition.id) || this.hybridOfferDeadlines.has(definition.id)) {
                continue;
            }
            if (legalIds.has(definition.id)) {
                this.hybridOfferDeadlines.set(definition.id, 3);
            }
        }
        const guaranteedUpgradeIds = [...this.hybridOfferDeadlines]
            .filter(([, remainingOffers]) => remainingOffers <= 1)
            .map(([id]) => id);
        this.currentOffer = createUpgradeOffer(this.upgradeDefinitions, this.upgradeRanks, this.random, 3, {
            pathPoints,
            guaranteedUpgradeIds,
            firstOffer: this.offersPrepared === 0 && this.upgradeRanks.size === 0,
            ...(beforeFirstAwakens ? { leadingPath: this.getLeadingPath(pathPoints) } : {}),
            protectImmediatelyFunctionalSlot: beforeFirstAwakens,
        });
        this.offersPrepared += 1;
        const offeredIds = new Set(this.currentOffer.map((card) => card.id));
        for (const [id, remainingOffers] of this.hybridOfferDeadlines) {
            if (offeredIds.has(id)) {
                this.hybridOfferDeadlines.delete(id);
                this.offeredHybridIds.add(id);
            } else {
                this.hybridOfferDeadlines.set(id, remainingOffers - 1);
            }
        }
        if (this.currentOffer.length === 0) {
            this.pendingLevelUps = 0;
        }
    }

    private refreshPhase(): void {
        if (this.lossReason !== undefined) {
            this.phase = "lost";
        } else if (this.won) {
            this.phase = "won";
        } else if (this.pendingLevelUps > 0 && this.currentOffer.length > 0) {
            this.phase = "levelUp";
        } else {
            this.phase = this.externallyPaused ? "paused" : "playing";
        }
    }

    private getPathPointRecord(): Record<UpgradePath, number> {
        return {
            gluttony: this.getPathPoints("gluttony"),
            abyss: this.getPathPoints("abyss"),
            hellspawn: this.getPathPoints("hellspawn"),
        };
    }

    private getLegalDefinitions(
        pathPoints: Readonly<Record<UpgradePath, number>> = this.getPathPointRecord(),
    ): UpgradeDefinition[] {
        return getLegalUpgradeDefinitions(this.upgradeDefinitions, this.upgradeRanks, pathPoints);
    }

    private getLeadingPath(pathPoints: Readonly<Record<UpgradePath, number>>): UpgradePath | undefined {
        const paths = ["gluttony", "abyss", "hellspawn"] as const;
        const highest = Math.max(...paths.map((path) => pathPoints[path]));
        if (highest <= 0) {
            return undefined;
        }
        const tiedPaths = paths.filter((path) => pathPoints[path] === highest);
        if (tiedPaths.length === 1) {
            return tiedPaths[0];
        }
        if (this.lastBaseUpgradePath !== undefined && tiedPaths.includes(this.lastBaseUpgradePath)) {
            return this.lastBaseUpgradePath;
        }
        return tiedPaths[Math.floor(this.random.next() * tiedPaths.length)];
    }

    private isEnded(): boolean {
        return this.lossReason !== undefined || this.won;
    }

    private soulsRequiredForLevel(level: number): number {
        const first = this.config.firstLevelSouls ?? defaultConfig.firstLevelSouls!;
        const growth = this.config.levelSoulGrowth ?? defaultConfig.levelSoulGrowth!;
        return first + Math.max(0, level - 1) * growth;
    }
}
