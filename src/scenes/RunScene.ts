import { HellRootsPlacement } from "../hellRoots/HellRootsPlacement";
import { getMawBeneathGateProfile } from "../combat/MawBeneathGate";
import { HellOrgansPresentation } from "../presentation/HellOrgansPresentation";
import { hellOrganTypes, hellOrganUpgradeIds } from "../hellRoots/HellOrgans";
import type { OrganTarget } from "../hellRoots/OrganEffects";
import { selectManualOrgan } from "../hellRoots/BrandingTongue";
import { OrganAnatomyPresentation } from "../presentation/OrganAnatomyPresentation";
import { organAnatomyTextures } from "../presentation/HellRootsArt";
import { BileBladderPresentation } from "../presentation/BileBladderPresentation";
import { beginHellRootsMeasurement, recordHellRootsMeasurement, type HellRootsMeasurement } from "../hellRoots/HellRootsDiagnostics";
import type { HellRootsTelemetry } from "../hellRoots/HellRootsTelemetry";
import { HellRootsPresentation } from "../presentation/HellRootsPresentation";
import { createHellRootsFixture, hellRootsDurationMs, type HellRootsFixture } from "../hellRoots/HellRootsFixture";
import { HellRootsConnectivity, HellRootsSuppression } from "../hellRoots/HellRootsConnectivity";
import { HellRootsRuntime } from "../hellRoots/HellRootsRuntime";
import { getHellRootsContext, startHellRootsAttempt } from "../hellRoots/HellRootsBrowser";
import type { HellRootsContext } from "../hellRoots/HellRootsContext";
import type { UpgradePath } from "../progression/Upgrades";
import { TransformationPresentation } from "../presentation/TransformationPresentation";
import { collectGateCooldowns } from "../run/GateCooldowns";
import { getVariantDefinition } from "../meta/VariantCatalog";
import { addLocalizedText } from "../i18n/LocalizedText";
import { getKnownSynergyRecipes } from "../progression/SynergyDiscovery";
import { authorizeTrial } from "../meta/TrialBook";
import { authorizeDoctrine } from "../meta/DoctrineAccess";
import type { MetaProfileController } from "../meta/MetaProfileController";
import { DoctrinePresentation } from "../presentation/DoctrinePresentation";
import { baselineDoctrine, doctrinePerformanceProfile, doctrineRevision, type DoctrineId } from "../crusade/CrusadeDoctrines";
import { separateTerrainObstacle } from "../events/TerrainCollision";
import { TerrainEventRuntime, terrainEventBalance, type TerrainEventKind } from "../events/TerrainEvents";
import { TerrainEventPresentation } from "../presentation/TerrainEventPresentation";
import { HungerOfRuinRuntime } from "../progression/HungerOfRuin";
import { LivingArtilleryRuntime } from "../progression/LivingArtillery";
import { synergyPresets } from "../playtest/SynergyPresets";
import { redirectAbyssalPull } from "../progression/AbyssalMaw";
import { ChainsPresentation } from "../presentation/ChainsPresentation";
import { OutgoingDamageLedger } from "../telemetry/SynergyDiagnostics";
import { SynergyPresentation } from "../presentation/SynergyPresentation";
import { ScorchedChainsRuntime, BastionFeastRuntime, DoomSporesRuntime, type SynergyHit } from "../progression/Synergies";
import { getSoulFurnaceProfile } from "../combat/SoulFurnace";
import { trackLeviathanHealing } from "../telemetry/ObjectiveHealing";
import Phaser from "phaser";

import {
    chooseEnemyObjective,
    collectTickDamage,
    distanceBetween,
    leviathanAttackRange,
    rangedMovementTowardsBand,
    selectNearestLegalTarget,
    velocityTowardsTarget,
    type EnemyAttack,
    type EnemyRole,
} from "../combat/Combat";
import {
    applyEnemyDamage,
    enemyDefinitions,
    getEnemyDisplayWidth,
    getEnemyGateAttackRange,
    isEliteEnemyRole,
} from "../combat/EnemyDefinitions";
import { gateDisplaySize, getGateBounds, getPlayerGateBounds } from "../combat/GateGeometry";
import { resolveGateMovement, resolvePlayerGateMovement } from "../combat/GateMovement";
import { resolveTargetClass } from "../combat/TargetClassification";
import {
    CategorizedTimedEffectPool,
    EnemyAbilityScheduler,
    TimedEffectPool,
    beginEnemyAbility,
    enemyAbilityDefinitions,
    executeEnemyAbility,
    getAbilityZoneLimit,
    getPriestAbility,
    isPointInAbilityRadius,
    resolveFirstEnemyAbilityCooldown,
    resolveEnemySupportMultipliers,
    resolveSiegeImpact,
    resolveStrongestSlowMultiplier,
    resolveZoneTick,
    type EnemyAbilityExecution,
    type EnemyAbilityStartCandidate,
    type EnemyAbilityTelegraph,
    type PressureAbilityRole,
} from "../combat/EnemyAbilities";
import {
    assignGateAttackPoints,
    createPaladinChargePlan,
    getPaladinChargeVelocity,
    getCrossedGateThresholds,
    distanceToGateOutline,
    getNearestPointOnGateOutline,
    isGateAttackInRange,
    registerGateBodyColliders,
} from "../combat/LateEnemyBehaviors";
import { flushPostCombatRewards } from "../combat/PostCombatRewards";
import type { GateDamageHit, GateDamageSourceId } from "../combat/GateDamage";
import {
    BrandDamageSource,
    BrandOfRuinRuntime,
    getBossDamageSourceScalar,
    isBrandOfRuinMarked,
    isBrandOfRuinEligibleSource,
    resolveBrandOfRuinDamage,
    withBrandOfRuinAttribution,
} from "../combat/BrandOfRuin";
import { HellfireMoatPresentation } from "../presentation/HellfireMoatPresentation";
import { HellfireMoatRuntime, getHellfireMoatProfile, type HellfireMoatHit } from "../combat/HellfireMoat";
import {
    ChainsOfDamnationRuntime,
    refreshChainsSlow,
    type ChainsOfDamnationEffect,
    type ChainsOfDamnationHit,
} from "../combat/ChainsOfDamnation";
import {
    InfernalArtilleryRuntime,
    type InfernalArtilleryHit,
    type InfernalArtilleryImpact,
} from "../combat/InfernalArtillery";
import {
    FlamesOfRetaliationRuntime,
    type FlamesOfRetaliationBurst,
    type FlamesOfRetaliationHit,
    type FlamesOfRetaliationTarget,
} from "../combat/FlamesOfRetaliation";
import {
    InfernalPulseRuntime,
    type InfernalPulseEffect,
    type InfernalPulseHit,
} from "../combat/InfernalPulse";
import {
    DemonicBattlementsRuntime,
    type DemonicBattlementsHit,
    type HellwatcherState,
} from "../combat/DemonicBattlements";
import {
    createMawDevourHit,
    getMawTarSpeedMultiplier,
    getMawTargetClass,
    MawBeneathGateRuntime,
    type MawBeneathGateAdvance,
    type MawBeneathGateClosure,
    type MawBeneathGateHit,
    type MawBeneathGateTar,
} from "../combat/MawBeneathGate";
import {
    CorruptionGrid,
    getEnemyCorruptionRadius,
    type CorruptionCell,
} from "../corruption/CorruptionGrid";
import { advanceDirectAttackCooldowns } from "../corruption/CorruptionCooldowns";
import {
    corruptionBalanceProfile,
    isSecondaryCorruptionKill,
    toCorruptionKillProvenance,
    toCorruptionOffenseDeathProvenance,
} from "../corruption/CorruptionBalance";
import { CorruptionGrowth } from "../corruption/CorruptionGrowth";
import { CorruptionOffense, type CorruptionOffenseEffect } from "../corruption/CorruptionOffense";
import {
    isCorruptionEffectActive,
    type CorruptionBonusState,
    type CorruptionSpecialization,
    type CorruptionStage,
} from "../corruption/CorruptionProgression";
import {
    getAbyssalEnemySpeedMultiplier,
    getCrimsonStainRadiusMultiplier,
    getDirectAttackRangeMultiplier,
    resolveCrimsonDeathHealing,
    resolveInfernalFireDamage,
    shouldSpawnInfernalImp,
} from "../corruption/CorruptionSpecializations";
import { corruptionChoicePayload } from "../corruption/CorruptionChoices";
import { getCorruptionTerrainPolicy } from "../presentation/CorruptionArt";
import {
    CorruptionActionVfx,
    getCorruptionShowcaseSteps,
    type CorruptionVfxVariant,
} from "../presentation/CorruptionActionVfx";
import { mergeUpgradeUnlockPayload } from "../presentation/UpgradeCardPresentation";
import {
    gameEvents,
    registryKeys,
    type GateWarningPayload,
    type PauseChangedPayload,
    type UpgradeUnlockedPayload,
    type GateDraftOfferPayload,
} from "../gameEvents";
import { GameInputController } from "../input/GameInputController";
import { PauseReasons, type PauseReason } from "../run/PauseReasons";
import { GateDraftSelectionHandoff, PhaseModalQueue, clampAdvanceToGateDraft } from "../run/PhaseModalQueue";
import { RunEndRecordingGuard } from "../run/RunEndRecordingGuard";
import { createRunInitialization } from "../run/RunInitialization";
import {
    attachGateRunSummary,
    attachRunMetaAudit,
    attachRunMetaConfig,
    attachRunSoulSummary,
    hasRunEnded,
    RunSession,
    type RunSnapshot,
} from "../run/RunSession";
import { type RunMetaConfig, type RunMetaSelection } from "../meta/RunMetaConfig";
import {
    getPactLeviathanDamage,
    type PactRunProfile,
} from "../meta/PactRules";
import { LeviathanTrophyPresentation } from "../presentation/LeviathanTrophyPresentation";
import { createGateRunSummary, GateRunSummaryState } from "../run/GateRunSummary";
import {
    getDevourProfile,
    resolveDevour,
    type DevourBatch,
    type DevourBatchSource,
    type DevourTargetClass,
} from "../progression/DevouringMaw";
import {
    createRuptureCorruptionRequest,
    endlessMawCooldownMs,
    endlessMawRadius,
    getDevourAttackMode,
    getRuptureBatchDamage,
    getRuptureProfile,
    getSecondMouthProfile,
    resolveEndlessMaw,
    resolveRadialDamage,
    resolveSecondMouth,
} from "../progression/Gluttony";
import { deriveSeed, resolveRunSeed, type RunSeed } from "../progression/SeededRandom";
import { LeviathanPresentation } from "../presentation/LeviathanPresentation";
import {
    LeviathanAnimator,
    registerLeviathanAnimations,
    resolveLeviathanShowcaseOptions,
    type LeviathanAnimationState,
    type LeviathanShowcase,
    type LeviathanShowcaseOptions,
} from "../presentation/LeviathanAnimation";
import { LeviathanActionVfx } from "../presentation/LeviathanActionVfx";
import {
    EnemyAnimator,
    registerEnemyAnimations,
    type EnemyAnimationState,
} from "../presentation/EnemyAnimation";
import { EnemyActionVfx } from "../presentation/EnemyActionVfx";
import {
    GabrielAnimator,
    gabrielDeathPresentationMs,
    registerGabrielAnimations,
    shouldDelayGabrielDefeatPresentation,
    type GabrielAnimationState,
} from "../presentation/GabrielAnimation";
import { GabrielActionVfx } from "../presentation/GabrielActionVfx";
import { GateActionVfx } from "../presentation/GateActionVfx";
import {
    gateDestroyedPresentationMs,
    getGateShowcaseSteps,
    getGateShowcaseUpgrades,
    getGateDamagePresentation,
    getGateDamageTextureKeyForState,
    getGateDamageVisualState,
    isGateShowcase,
    resolveGateDamageShowcaseState,
    shouldDelayGateDestroyedPresentation,
    type GateDamageVisualState,
} from "../presentation/GatePresentation";
import {
    BroodAnimator,
    getBroodDisplayWidth,
    registerBroodAnimations,
    setBroodAnimatorsPaused,
    type BroodAnimationState,
} from "../presentation/BroodAnimation";
import {
    BroodActionVfx,
    resolveBroodVfxTargetPoints,
    type BroodVfxVariant,
} from "../presentation/BroodActionVfx";
import {
    getInfernalPulseVisualGeometry,
    getInfernalPulseVisualState,
    infernalPulseVfxDurationMs,
} from "../presentation/InfernalPulsePresentation";
import {
    broodAnimationTextureKeys,
    corruptionTerrainTextureKeys,
    enemyTextureKeys,
    gateBodyContract,
    gateRuntimeTextureKeys,
    getScaledCircleBody,
    gabrielAnimationTextureKey,
    leviathanAnimationTextureKey,
    shouldUseProceduralArt,
    worldTextureKeys,
} from "../presentation/GameArt";
import {
    advanceLayerReveal,
    getArenaMotePosition,
    getCorruptionLayerMotion,
    getSoulAnimatedScale,
} from "../presentation/WorldPresentation";
import { getLeviathanBehindGateDepth, groundAuraDepth } from "../presentation/PresentationDepth";
import {
    beneathAllThingsCooldownMs,
    beneathAllThingsRadius,
    getTentacleProfile,
    resolveBeneathAllThings,
    resolveTentacleAttack,
    type AbyssRanks,
    type TentacleHit,
} from "../progression/Abyss";
import {
    BroodSystem,
    BroodDefeatResolver,
    getInfernalSpinesProfile,
    getInfernalSpinesVfxExtension,
    resolveBroodExplosion,
    resolveInfernalSpines,
    type BroodKind,
    type EnemyDeathProvenance,
    type HellspawnRanks,
} from "../progression/Hellspawn";
import { FeedingTentaclesRuntime } from "../progression/Hybrids";
import {
    CrusadeDirector,
    CrusadePhasePopulationGate,
    getCrusadePhase,
    type CrusadeSpawnRequest,
    type CrusadeDirectorUpdate,
} from "../crusade/CrusadeDirector";
import {
    getCrusadePressureLimits,
    resolveLimitedSpawnRoles,
} from "../crusade/CrusadeRoleLimits";
import { SeededRandom } from "../progression/SeededRandom";
import {
    advanceGabrielAttackTelegraph,
    advanceGabrielPhaseTwoPurge,
    GabrielBattle,
    GabrielDefeatFinalizer,
    gabrielAttackCooldownMs,
    gabrielAttackDamage,
    gabrielAttackTelegraphMs,
    gabrielAuraRadius,
    gabrielAuraAttackCooldownMultiplier,
    gabrielAuraBuffDurationMs,
    gabrielAuraSpeedMultiplier,
    gabrielCorruptionClearRadius,
    gabrielDefeatCorruptionRadius,
    gabrielMaxHp,
    gabrielPhaseTwoPurgeTelegraphMs,
    gabrielRadius,
    gabrielSoulsValue,
    gabrielWideStrikeRadius,
    gabrielSpawnTimeMs,
    getGabrielAttack,
    isPointInBeam,
    isPointInChargeLane,
    isPointInWideStrike,
    resolveGabrielEscort,
    type GabrielAttack,
    type GabrielEscortTrigger,
} from "../combat/Gabriel";
import type { AudioCue } from "../audio/ProceduralAudio";
import {
    FrameBudgetMonitor,
    meetsPerformanceMeasurementHypothesis,
    performanceMeasurementContracts,
    resolvePerformanceMeasurementMode,
    selectPerformanceProfile,
    type PerformanceMeasurementMode,
    type PerformanceProfile,
} from "../playtest/PerformanceProfile";
import {
    getAntiCampingPresetUpgradeIds,
    getDevelopmentScenarioEvidencePolicy,
    playtestScenarios,
    resolveDevelopmentRunPolicy,
    resolveDevelopmentScenarioMode,
    type DevelopmentRunPolicy,
    type DevelopmentScenarioMode,
    type PlaytestScenario,
} from "../playtest/PlaytestScenarios";
import { availableUpgrades, isHybridUpgrade } from "../progression/Upgrades";
import { getAwakensDevourOutcome, resolveAwakensVariantPlan } from "../progression/AwakensVariants";
import { playtestBalanceProfile, scaleIncomingDamage, scaleSoulsReward } from "../playtest/BalanceProfile";
import { decideSoulSpawn, getSoulPresentation, SoulLedger } from "../progression/Souls";
import {
    isTransformationDamageProtected,
    resolveTransformationLeviathanDamage,
    resolveTransformationRecoveryBatch,
    TransformationRecoveryQueue,
} from "../progression/TransformationRecovery";
import { shouldPauseForPortrait } from "../playtest/MobileOrientation";
import { BalanceTelemetryRecorder } from "../telemetry/BalanceTelemetryRecorder";
import { LocalBalanceTelemetrySink } from "../telemetry/BalanceTelemetrySink";
import {
    balanceRevision,
    balanceRunSchemaVersion,
    createBalanceRunKey,
    type BalanceDamageSourceV1,
    type BalanceSnapshotV1,
    type ObjectiveDamagePayloadV1,
} from "../telemetry/BalanceRunTrace";

const worldWidth = 2400;
const worldHeight = 1600;
const playerSpeed = 260;
const gatePosition = { x: worldWidth / 2, y: worldHeight / 2 };
const gateBounds = getGateBounds(gatePosition);
const playerGateBounds = getPlayerGateBounds(gatePosition);
const enemyBlockDistance = 112;
const corruptionCellSize = 40;
const leviathanBaseAttackCooldownMs = 560;
const infernalSpinesVfxDurationMs = 160;
const corruptionOffenseVfxDurationMs = 360;
const infernalArtilleryImpactVfxDurationMs = 180;
const soulWispVfxDurationMs = 480;
const retaliationBurstVfxDurationMs = 220;
const mawOpenVfxDurationMs = 280;
const worldBounds = { left: 0, right: worldWidth, top: 0, bottom: worldHeight };

interface EnemyEntity {
    readonly id: number;
    readonly role: EnemyRole;
    readonly image: Phaser.Physics.Arcade.Sprite;
    readonly animator: EnemyAnimator | undefined;
    hp: number;
    attackCooldownMs: number;
    hitFlashMs: number;
    readonly targetClass: DevourTargetClass;
    readonly soulsValue: number;
    broodInfected: boolean;
    deathProvenance: EnemyDeathProvenance;
    abilityCooldownMs: number;
    abilityPlannedAtMs: number | undefined;
    abilityTelegraph: EnemyAbilityTelegraph | undefined;
    abilityActiveMs: number;
    abilityTarget: { x: number; y: number } | undefined;
    abilityUseCount: number;
    priestSupportBuffMs: number;
    gabrielAuraBuffMs: number;
    gateSlowRemainingMs: number;
    gateSlowMultiplier: number;
    gateApproachSide?: 1 | -1;
    plannedRole: EnemyRole;
    phaseId: string;
    groupKind: string;
}

interface ActiveAbilityZone {
    readonly kind: "consecration" | "exorcism";
    readonly x: number;
    readonly y: number;
    readonly startsAtMs: number;
    readonly endsAtMs: number;
    readonly radius: number;
    readonly tickMs: number;
    readonly damage: number;
    readonly speedMultiplier: number;
    readonly suppressesCorruption: boolean;
    readonly suppressesBrood: boolean;
    nextTickAtMs: number;
    readonly source: BalanceDamageSourceV1;
}

interface EnemyProjectile {
    x: number;
    y: number;
    readonly velocityX: number;
    readonly velocityY: number;
    readonly damage: number;
    endsAtMs: number;
    hit: boolean;
    readonly source: BalanceDamageSourceV1;
}

interface InfernalArtilleryImpactVisual {
    readonly image: Phaser.GameObjects.Image;
    remainingMs: number;
}

interface RetaliationBurstVisual {
    readonly image: Phaser.GameObjects.Image;
    remainingMs: number;
    diameter: number;
}

interface InfernalPulseVisual {
    readonly image?: Phaser.GameObjects.Image;
    remainingMs: number;
    range: number;
}

interface MawVisual {
    readonly image: Phaser.GameObjects.Image;
    remainingMs: number;
    durationMs: number;
}

interface SoulWispVisual {
    readonly image: Phaser.GameObjects.Image;
    from: { x: number; y: number };
    remainingMs: number;
}

interface ActiveCorruptionOffenseEffect extends CorruptionOffenseEffect {
    readonly endsAtMs: number;
}

interface SoulEntity {
    readonly id: number;
    readonly image: Phaser.Physics.Arcade.Image;
    readonly baseScale: number;
    value: number;
}

interface ArenaMote {
    readonly image: Phaser.GameObjects.Arc;
    readonly index: number;
}

interface DevelopmentM9SmokeState {
    readonly edgeLongbowman: EnemyEntity;
    readonly fallbackLongbowman: EnemyEntity;
    readonly templar: EnemyEntity;
    readonly templarStartingHp: number;
    reported: boolean;
}

interface DevelopmentM10SmokeState {
    readonly roles: readonly EnemyEntity[];
    reported: boolean;
}

interface GabrielEntity {
    readonly battle: GabrielBattle;
    readonly image: Phaser.Physics.Arcade.Sprite;
    readonly animator: GabrielAnimator | undefined;
    readonly healthText: Phaser.GameObjects.Text;
    attackSequence: number;
    cooldownMs: number;
    telegraphMs: number;
    attack: GabrielAttack | undefined;
    target: { x: number; y: number };
    phaseTwoHandled: boolean;
    phaseTwoPurgeMs: number | undefined;
    entryEscortPending: boolean;
    lastEscortAtMs: number;
}

interface GabrielEscortSpawnResult {
    readonly attempted: boolean;
    readonly spawnedCount: number;
}

export class RunScene extends Phaser.Scene {
    private replaySeed: number | undefined;
    private requestedMetaSelection: RunMetaSelection | undefined;
    private replayMetaConfig: RunMetaConfig | undefined;
    private runMetaConfig!: RunMetaConfig;
    private pactRunProfile!: PactRunProfile;
    private runSeed!: RunSeed;
    private inputController!: GameInputController;
    private leviathan!: Phaser.Physics.Arcade.Sprite;
    private leviathanTrophy: LeviathanTrophyPresentation | undefined;
    private gate!: Phaser.Physics.Arcade.Image;
    private terrainObstacle!: Phaser.GameObjects.Rectangle;
    private playerGateBody!: Phaser.GameObjects.Rectangle;
    private gateDamageVisualState: GateDamageVisualState | undefined;
    private developmentGateDamageState: GateDamageVisualState | undefined;
    private pauseKey!: Phaser.Input.Keyboard.Key;
    private alternatePauseKey!: Phaser.Input.Keyboard.Key;
    private wasFullscreen = false;
    private ignoreEscapeUntil = 0;
    private pauseReasons!: PauseReasons;
    private phaseModalQueue = new PhaseModalQueue();
    private gateDraftSelectionHandoff = new GateDraftSelectionHandoff();
    private session!: RunSession;
    private enemies: EnemyEntity[] = [];
    private souls: SoulEntity[] = [];
    private soulLedger = new SoulLedger();
    private soulPool!: Phaser.Physics.Arcade.Group;
    private enemyPool!: Phaser.Physics.Arcade.Group;
    private arenaSurface: Phaser.GameObjects.TileSprite | undefined;
    private arenaMotes: ArenaMote[] = [];
    private attackGraphics!: Phaser.GameObjects.Graphics;
    private groundAuraGraphics!: Phaser.GameObjects.Graphics;
    private hellfireMoatVisual: HellfireMoatPresentation | undefined;
    private hellfireMoatRuntime = new HellfireMoatRuntime();
    private infernalArtilleryRuntime = new InfernalArtilleryRuntime();
    private infernalArtilleryProjectileVisuals: Phaser.GameObjects.Image[] = [];
    private infernalArtilleryImpactVisuals: InfernalArtilleryImpactVisual[] = [];
    private hungerOfRuin = new HungerOfRuinRuntime();
    private readonly damageTargetIds = new WeakMap<object, number>();
    private readonly hungerBase = new Map<number, { damage: number; ignoresArmor: boolean }>();
    private doctrinePresentation?: DoctrinePresentation;
    private doctrineTraceState = "";
    private doctrinePreset?: DoctrineId;
    private terrainPresentation?: TerrainEventPresentation;
    private terrainEscort = new Set<number>();
    private terrainPreset?: TerrainEventKind;
    private livingArtillery = new LivingArtilleryRuntime();
    private synergyPresentation?: SynergyPresentation;
    private scorchedChains = new ScorchedChainsRuntime();
    private pendingBastionPulse = false;
    private bastionFeast = new BastionFeastRuntime();
    private doomSpores = new DoomSporesRuntime();
    private chainsOfDamnationRuntime = new ChainsOfDamnationRuntime();
    private chainsPresentation: ChainsPresentation | undefined;
    private soulWispVisuals: SoulWispVisual[] = [];
    private soulWardVisual: Phaser.GameObjects.Image | undefined;
    private flamesOfRetaliationRuntime = new FlamesOfRetaliationRuntime();
    private retaliationBurstVisuals: RetaliationBurstVisual[] = [];
    private infernalPulseRuntime = new InfernalPulseRuntime();
    private infernalPulseVisual: InfernalPulseVisual | undefined;
    private demonicBattlementsRuntime = new DemonicBattlementsRuntime();
    private hellwatcherVisuals: Phaser.GameObjects.Image[] = [];
    private hellwatcherBoltVisuals: Phaser.GameObjects.Image[] = [];
    private mawBeneathGateRuntime = new MawBeneathGateRuntime();
    private mawTelegraphVisual: MawVisual | undefined;
    private mawOpenVisual: MawVisual | undefined;
    private brandOfRuinRuntime = new BrandOfRuinRuntime();
    private brandOfRuinMarkVisuals: Phaser.GameObjects.Image[] = [];
    private gateRunSummaryState = new GateRunSummaryState();
    private nextEnemyId = 1;
    private nextSoulId = 1;
    private crusadeDirector!: CrusadeDirector;
    private crusadePopulationGate!: CrusadePhasePopulationGate;
    private attackCooldownMs = 0;
    private leviathanProtectionMs = 0;
    private transformationProtectionUntilMs = 0;
    private transformationPresentation?: TransformationPresentation;
    private pendingTransformationPaths: UpgradePath[] = [];
    private transformationRecoveryQueue = new TransformationRecoveryQueue();
    private ended = false;
    private devourCooldownMs = 0;
    private gateMovementSide: 1 | -1 | undefined;
    private facing = { x: 0, y: -1 };
    private developmentKeys: Phaser.Input.Keyboard.Key[] = [];
    private secondMouthCooldownMs = 0;
    private devourAttackNumber = 0;
    private leviathanPresentation!: LeviathanPresentation;
    private leviathanAnimator: LeviathanAnimator | undefined;
    private leviathanActionVfx: LeviathanActionVfx | undefined;
    private enemyActionVfx: EnemyActionVfx | undefined;
    private gabrielActionVfx: GabrielActionVfx | undefined;
    private gateActionVfx: GateActionVfx | undefined;
    private presentationShowcase: LeviathanShowcase | undefined;
    private presentationShowcaseOptions: LeviathanShowcaseOptions | undefined;
    private presentationShowcaseEvent: Phaser.Time.TimerEvent | undefined;
    private presentationShowcaseEnemyAnimator: EnemyAnimator | undefined;
    private presentationShowcaseGabrielAnimator: GabrielAnimator | undefined;
    private presentationShowcaseBroodAnimators: BroodAnimator[] = [];
    private finishingRun = false;
    private readonly runEndRecording = new RunEndRecordingGuard();
    private corruptionGrid!: CorruptionGrid;
    private corruptionTexture: Phaser.GameObjects.RenderTexture | undefined;
    private corruptionMaskGraphics: Phaser.GameObjects.Graphics | undefined;
    private corruptionArtLayers: Phaser.GameObjects.TileSprite[] = [];
    private corruptionLayerReveal = [1, 0, 0, 0];
    private corruptionGrowth!: CorruptionGrowth;
    private corruptionProcRandom!: SeededRandom;
    private corruptionOffense!: CorruptionOffense;
    private corruptionRiftPool!: TimedEffectPool<ActiveCorruptionOffenseEffect>;
    private corruptionSpikesPool!: TimedEffectPool<ActiveCorruptionOffenseEffect>;
    private corruptionActionVfx: CorruptionActionVfx | undefined;
    private lastCorruptionPresentationStage: CorruptionStage = "stain";
    private lastCrimsonDeathHealingAtMs = Number.NEGATIVE_INFINITY;
    private pendingCrimsonDeathHealing = 0;
    private outgoingDamage = new OutgoingDamageLedger();
    private synergyPoolPeaks = { burns: 0, trails: 0, spores: 0, defenders: 0, marks: 0 };
    private synergyNoticeAllowedAt = 0;
    private pendingUpgradeUnlock: UpgradeUnlockedPayload | undefined;
    private tentacleCooldownMs = 0;
    private abyssalPullWindow?: readonly import("../combat/MawBeneathGate").MawBeneathGateTelegraph[];
    private feedingTentaclesRuntime = new FeedingTentaclesRuntime();
    private beneathCooldownMs = 0;
    private broodSystem!: BroodSystem;
    private broodVisuals: Array<Phaser.GameObjects.Arc | Phaser.GameObjects.Sprite> = [];
    private broodAnimators: Array<BroodAnimator | undefined> = [];
    private broodKinds: Array<BroodKind | undefined> = [];
    private broodPositions: Array<{ readonly x: number; readonly y: number } | undefined> = [];
    private broodActionVfx: BroodActionVfx | undefined;
    private infernalSpinesCooldownMs = 0;
    private infernalSpinesVfxMs = 0;
    private infernalSpinesVfxTargets: Array<{ readonly x: number; readonly y: number }> = [];
    private broodDefeatResolver!: BroodDefeatResolver;
    private developmentM9SmokeState: DevelopmentM9SmokeState | undefined;
    private developmentM10SmokeState: DevelopmentM10SmokeState | undefined;
    private developmentM49Smoke = false;
    private developmentM49SmokeFiredReported = false;
    private developmentM49SmokeImpactReported = false;
    private developmentM50Smoke = false;
    private developmentM50SmokeReported = false;
    private developmentM51Smoke = false;
    private developmentM51SmokeReported = false;
    private developmentM52Smoke = false;
    private developmentM52SmokeReported = false;
    private developmentM53Smoke = false;
    private developmentM53SmokeReported = false;
    private developmentM54Smoke = false;
    private developmentM54SmokeReported = false;
    private developmentM55Smoke = false;
    private developmentM55SmokeReported = false;
    private developmentM56Smoke = false;
    private developmentM56SmokeReported = false;
    private developmentM57SmokePending = false;
    private pendingGateAscension = false;
    private gateAscensionUsesPhaseQueue = false;
    private abilityZonePool!: CategorizedTimedEffectPool<ActiveAbilityZone>;
    private enemyProjectilePool!: TimedEffectPool<EnemyProjectile>;
    private abilityRandom!: SeededRandom;
    private abilityScheduler = new EnemyAbilityScheduler();
    private leviathanSlows: Array<{ readonly speedMultiplier: number; readonly endsAtMs: number }> = [];
    private previousGateHp = 0;
    private gabriel: GabrielEntity | undefined;
    private gabrielDefeatFinalizer = new GabrielDefeatFinalizer();
    private proceduralArt = false;
    private performanceProfile!: PerformanceProfile;
    private performanceMonitor: FrameBudgetMonitor | undefined;
    private performanceReported = false;
    private performanceRepresentativeThroughout = true;
    private performanceMeasurementMode: PerformanceMeasurementMode | undefined;
    private developmentLateGamePerformance = false;
    private skippedCorruptionEffects = { imp: 0, rift: 0, spikes: 0 };
    private developmentScenario: PlaytestScenario | undefined;
    private developmentScenarioMode: DevelopmentScenarioMode | undefined;
    private developmentRunPolicy: DevelopmentRunPolicy | undefined;
    private protectDevelopmentRun = false;
    private developmentAutoCompleteAtMs: number | undefined;
    private developmentAutoChoose = false;
    private developmentNormalValidation = false;
    private scenarioBossBuildDamage = 0;
    private scenarioLeviathanDamageReceived = 0;
    private scenarioGateDamageReceived = 0;
    private balanceTelemetry: BalanceTelemetryRecorder | undefined;
    private telemetryGateAttackers = new Map<number, { readonly x: number; readonly y: number }>();
    private telemetryCorruptionThresholds = new Set<number>();
    private telemetryGateAscended = false;

    public constructor() {
        super("RunScene");
    }

    public init(data: {
        readonly seed?: number;
        readonly metaSelection?: RunMetaSelection;
        readonly replayMetaConfig?: RunMetaConfig;
    } = {}): void {
        this.replaySeed = data.seed;
        this.requestedMetaSelection = data.metaSelection;
        this.replayMetaConfig = data.replayMetaConfig;
    }

    public create(): void {
        this.resetRunState();
        this.createArena();
        this.createCorruptionSurface();
        if (this.proceduralArt) {
            this.createTextures();
        }
        const soulTexture = this.proceduralArt ? "soul-placeholder" : worldTextureKeys.soul;
        this.soulPool = this.physics.add.group({ defaultKey: soulTexture, maxSize: this.performanceProfile.soulLimit });
        this.enemyPool = this.physics.add.group({
            classType: Phaser.Physics.Arcade.Sprite,
            maxSize: this.performanceProfile.enemyLimit,
        });

        this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
        this.gate = this.physics.add.staticImage(
            gatePosition.x,
            gatePosition.y,
            this.proceduralArt ? "gate-placeholder" : worldTextureKeys.gate,
        ).setDisplaySize(gateDisplaySize, gateDisplaySize).setDepth(1);
        this.gate.refreshBody();
        this.gate.body!.setSize(gateBounds.width, gateBounds.height);
        this.gate.body!.setOffset(
            (gateDisplaySize - gateBounds.width) / 2,
            (gateDisplaySize - gateBounds.height) / 2 + gateBodyContract.offsetY,
        );
        this.syncGateDamagePresentation(this.session.getSnapshot());
        this.playerGateBody = this.add.rectangle(
            playerGateBounds.x, playerGateBounds.y, playerGateBounds.width, playerGateBounds.height,
        ).setVisible(false);
        this.physics.add.existing(this.playerGateBody, true);
        this.hellfireMoatVisual = this.proceduralArt ? undefined : new HellfireMoatPresentation(this, gateBounds);
        const artilleryPoolCapacity = this.getInfernalArtilleryPoolCapacity();
        this.infernalArtilleryProjectileVisuals = this.proceduralArt ? [] : Array.from(
            { length: artilleryPoolCapacity },
            () => this.add.image(0, 0, gateRuntimeTextureKeys.infernalFireball)
                .setDisplaySize(54, 54)
                .setDepth(3.8)
                .setVisible(false),
        );
        this.infernalArtilleryImpactVisuals = this.proceduralArt ? [] : Array.from(
            { length: artilleryPoolCapacity },
            () => ({
                image: this.add.image(0, 0, gateRuntimeTextureKeys.infernalFireballImpact)
                    .setDepth(3.7)
                    .setVisible(false),
                remainingMs: 0,
            }),
        );
        this.chainsPresentation = this.proceduralArt ? undefined : new ChainsPresentation(this, (id) =>
            this.enemies.find(enemy => enemy.id === id && enemy.hp > 0)?.image);
        this.soulWispVisuals = this.proceduralArt ? [] : Array.from(
            { length: 2 },
            () => ({
                image: this.add.image(0, 0, gateRuntimeTextureKeys.soulWisp)
                    .setDisplaySize(52, 52)
                    .setDepth(3.65)
                    .setVisible(false),
                from: { x: 0, y: 0 },
                remainingMs: 0,
            }),
        );
        this.soulWardVisual = this.proceduralArt ? undefined : this.add.image(
            gatePosition.x,
            gatePosition.y,
            gateRuntimeTextureKeys.soulWardArc,
        ).setDisplaySize(390, 390).setDepth(groundAuraDepth).setVisible(false);
        this.retaliationBurstVisuals = this.proceduralArt ? [] : Array.from(
            { length: 8 },
            () => ({
                image: this.add.image(0, 0, gateRuntimeTextureKeys.retaliationBurst)
                    .setDepth(3.75)
                    .setVisible(false),
                remainingMs: 0,
                diameter: 0,
            }),
        );
        const infernalPulseImage = this.proceduralArt ? undefined : this.add
            .image(gatePosition.x, gatePosition.y, gateRuntimeTextureKeys.infernalPulseRing)
            .setDepth(groundAuraDepth)
            .setBlendMode(Phaser.BlendModes.ADD)
            .setVisible(false);
        this.infernalPulseVisual = {
            ...(infernalPulseImage === undefined ? {} : { image: infernalPulseImage }),
            remainingMs: 0,
            range: 0,
        };
        this.hellwatcherVisuals = this.proceduralArt ? [] : Array.from(
            { length: 2 },
            () => this.add.image(gatePosition.x, gatePosition.y, gateRuntimeTextureKeys.hellwatcher)
                .setDisplaySize(72, 96)
                .setDepth(2.8)
                .setVisible(false),
        );
        this.hellwatcherBoltVisuals = this.proceduralArt ? [] : Array.from(
            { length: this.getDemonicBattlementsPoolCapacity() },
            () => this.add.image(0, 0, gateRuntimeTextureKeys.hellwatcherBolt)
                .setDisplaySize(42, 24)
                .setDepth(3.82)
                .setVisible(false),
        );
        this.mawTelegraphVisual = this.proceduralArt ? undefined : {
            image: this.add.image(0, 0, gateRuntimeTextureKeys.mawTelegraph)
                .setDepth(3.68)
                .setVisible(false),
            remainingMs: 0,
            durationMs: 0,
        };
        this.mawOpenVisual = this.proceduralArt ? undefined : {
            image: this.add.image(0, 0, gateRuntimeTextureKeys.mawOpen)
                .setDepth(3.7)
                .setVisible(false),
            remainingMs: 0,
            durationMs: mawOpenVfxDurationMs,
        };
        this.brandOfRuinMarkVisuals = this.proceduralArt ? [] : Array.from(
            { length: this.performanceProfile.enemyLimit + 1 },
            () => this.add.image(0, 0, gateRuntimeTextureKeys.brandOfRuinMark)
                .setDisplaySize(54, 54)
                .setDepth(4.1)
                .setVisible(false),
        );
        if (!this.proceduralArt) {
            registerLeviathanAnimations(this);
            registerEnemyAnimations(this);
            registerBroodAnimations(this);
            registerGabrielAnimations(this);
        }
        this.leviathan = this.physics.add.sprite(
            gatePosition.x,
            gatePosition.y + 250,
            this.proceduralArt ? "leviathan-placeholder" : leviathanAnimationTextureKey,
        );
        this.leviathanTrophy = this.runMetaConfig.cosmeticId === undefined ? undefined
            : new LeviathanTrophyPresentation(this, this.runMetaConfig.cosmeticId);
        if (this.proceduralArt) {
            this.leviathan.setCircle(42, 14, 14);
        } else {
            this.setAnimatedLeviathanBody(this.leviathan);
        }
        this.leviathan.setCollideWorldBounds(true).setDepth(3);
        this.leviathanAnimator = this.proceduralArt ? undefined : new LeviathanAnimator(this.leviathan);
        this.leviathanAnimator?.update(0, false);
        this.leviathanActionVfx = this.proceduralArt ? undefined : new LeviathanActionVfx(this);
        this.leviathanPresentation = new LeviathanPresentation(this, this.leviathan, !this.proceduralArt);
        this.transformationPresentation = new TransformationPresentation(this);
        registerGateBodyColliders(
            (body, gate) => this.physics.add.collider(body, gate),
            this.gate,
            [this.enemyPool],
        );
        this.physics.add.collider(this.leviathan, this.playerGateBody);
        this.terrainObstacle = this.add.rectangle(0, 0, 1, 1).setVisible(false);
        this.physics.add.existing(this.terrainObstacle, true);
        (this.terrainObstacle.body as Phaser.Physics.Arcade.StaticBody).enable = false;
        this.physics.add.collider(this.leviathan, this.terrainObstacle);
        this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.syncLeviathanGateOcclusion, this);
        this.attackGraphics = this.add.graphics().setDepth(4);
        this.groundAuraGraphics = this.add.graphics().setDepth(groundAuraDepth);
        this.enemyActionVfx = this.proceduralArt ? undefined : new EnemyActionVfx(
            this,
            this.performanceProfile.enemyProjectileLimit,
            this.performanceProfile.activeZoneLimit * 2,
        );
        this.gabrielActionVfx = this.proceduralArt ? undefined : new GabrielActionVfx(this);
        this.gateActionVfx = this.proceduralArt ? undefined : new GateActionVfx(
            this,
            Math.min(16, this.performanceProfile.activeZoneLimit),
        );
        this.broodVisuals = Array.from({ length: this.session.getBroodLimit() + 3 }, () => this.proceduralArt
            ? this.add.circle(0, 0, 8, 0x9f5b30).setDepth(2.6).setVisible(false)
            : this.add.sprite(0, 0, broodAnimationTextureKeys.larva).setDepth(2.6).setVisible(false));
        this.broodAnimators = this.broodVisuals.map((visual) => visual instanceof Phaser.GameObjects.Sprite
            ? new BroodAnimator(visual) : undefined);
        this.broodKinds = Array.from({ length: this.broodVisuals.length });
        this.broodPositions = Array.from({ length: this.broodVisuals.length });
        this.broodActionVfx = this.proceduralArt ? undefined : new BroodActionVfx(
            this,
            this.performanceProfile.activeZoneLimit,
        );
        this.corruptionActionVfx = this.proceduralArt ? undefined : new CorruptionActionVfx(
            this,
            this.performanceProfile.activeZoneLimit + this.performanceProfile.corruptionRiftLimit
                + this.performanceProfile.corruptionSpikesLimit,
            this.performanceProfile.enemyLimit + this.performanceProfile.corruptionRiftLimit
                + this.performanceProfile.corruptionSpikesLimit + 2,
        );

        this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
        this.cameras.main.startFollow(this.leviathan, true, 0.12, 0.12);
        this.cameras.main.setFollowOffset(0, 90);
        this.inputController = new GameInputController(this);
        this.pauseKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.alternatePauseKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.P);
        this.wasFullscreen = this.isDocumentFullscreen();
        this.ignoreEscapeUntil = 0;
        this.bindLifecycleEvents();
        this.game.events.on(gameEvents.collectionToggle, this.handleCollectionToggle, this);
        this.game.events.on(gameEvents.settingsToggle, this.handleSettingsToggle, this);
        this.game.events.on(gameEvents.upgradeChosen, this.handleUpgradeChosen, this);
        this.game.events.on(gameEvents.corruptionSpecializationChosen, this.handleCorruptionSpecializationChosen, this);
        this.game.events.on(gameEvents.gateUpgradeChosen, this.handleGateUpgradeChosen, this);
        this.game.events.on(gameEvents.gateDraftSelectionCompleted, this.handleGateDraftSelectionCompleted, this);
        this.game.events.on(gameEvents.gateAscensionCompleted, this.handleGateAscensionCompleted, this);
        if (!this.hellRootsContext.experiment) {
            this.installDevelopmentM9Smoke();
            this.installDevelopmentM10Smoke();
            this.installDevelopmentM13Scenario();
            this.installDevelopmentM35Smoke();
            this.installDevelopmentM49Smoke();
            this.installDevelopmentM50Smoke();
            this.installDevelopmentM51Smoke();
            this.installDevelopmentM52Smoke();
            this.installDevelopmentM53Smoke();
            this.installDevelopmentM54Smoke();
            this.installDevelopmentM55Smoke();
            this.installDevelopmentM56Smoke();
            this.installPresentationShowcase();
        }

        const presetKey = import.meta.env.DEV && !this.hellRootsContext.experiment ? new URLSearchParams(window.location.search).get("synergyPreset") : null;
        const preset = presetKey && Object.hasOwn(synergyPresets, presetKey) ? synergyPresets[presetKey as keyof typeof synergyPresets] : undefined;
        if (preset && "specialization" in preset) {
            this.addCorruption(gateBounds, 300);
            this.session.chooseCorruptionSpecialization(preset.specialization);
        }

        if (this.registry.get(registryKeys.settingsOpen)) this.pauseReasons.set("settings", true);
        this.handleOrientationChange();
        this.startBalanceTelemetry();
        this.hellRootsTelemetry = startHellRootsAttempt(this.hellRootsContext, this.runSeed.root, this.hellRootsFixture);
        this.hellRootsHintCount = 0;
        this.hellRootsMeasurement = this.hellRootsContext.mode === "off" ? undefined
            : beginHellRootsMeasurement(this.hellRootsContext.mode, this.game.renderer.type === Phaser.WEBGL ? "WebGL" : "Canvas");
        this.hellRootsReadyMs = { gate: 0, organ: 0 };
        this.emitPauseState();
        if (this.hellRootsOrgan !== undefined) this.hellRootsPresentation ??= new HellRootsPresentation(this, this.hellRootsContext.experiment);
        this.emitSnapshot();
        this.installHellRootsTechnicalSmoke();
        if (!this.proceduralArt) this.synergyPresentation = new SynergyPresentation(this, gateBounds);
        if (!this.hellRootsContext.experiment) this.installDevelopmentSmokeControls();
    }

    public update(_time: number, delta: number): void {
        if (this.ended || this.finishingRun) {
            this.doctrinePresentation?.destroy();
            this.doctrinePresentation = undefined;
            this.crusadeDirector.maneuvers.cancel();
            this.terrainPresentation?.destroy();
            this.terrainPresentation = undefined;
            this.game.events.emit("synergy-audio-stop");
            this.synergyPresentation?.destroy();
            this.synergyPresentation = undefined;
            this.scorchedChains = new ScorchedChainsRuntime();
            this.livingArtillery = new LivingArtilleryRuntime();
            this.hungerOfRuin = new HungerOfRuinRuntime();
            this.hungerBase.clear();
            this.doomSpores = new DoomSporesRuntime();
            this.bastionFeast = new BastionFeastRuntime();
            this.session.synergies.notifications.length = 0;
            return;
        }

        const escapePressed = Phaser.Input.Keyboard.JustDown(this.pauseKey);
        const alternatePausePressed = Phaser.Input.Keyboard.JustDown(this.alternatePauseKey);
        const menuPressed = this.inputController.consumeGamepadMenuPress();
        if ((escapePressed && !this.isDocumentFullscreen() && performance.now() >= this.ignoreEscapeUntil)
            || alternatePausePressed || menuPressed) {
            if (this.pauseReasons.has("settings")) {
                this.game.events.emit(gameEvents.settingsClose);
            } else if (this.pauseReasons.has("collection")) {
                this.game.events.emit(gameEvents.collectionClose);
            } else {
                this.pauseReasons.toggle("manual");
                this.applyPauseState();
            }
        }

        const input = this.inputController.read();
        this.bileStrikeRequested = this.inputController.consumeOrganStrike();
        if (this.pauseReasons.isPaused) {
            this.bileStrikeRequested = false;
            this.session.siegeLung.interrupt();
            const roots = this.hellRootsRuntime?.getSnapshot();
            if (roots !== undefined) this.hellRootsPresentation?.render(roots, this.hellRootsFixture?.gap, false);
            this.game.events.emit("synergy-audio-stop");
            this.leviathan.setVelocity(0, 0);
            if (input.x === 0 && input.y === 0) this.gateMovementSide = undefined;
            this.captureBalanceTelemetry();
            return;
        }

        this.measurePerformance(delta);
        if (this.hellRootsMeasurement) recordHellRootsMeasurement(this.hellRootsMeasurement.frameMs, delta);

        this.applyPendingTransformationRecovery();
        const snapshotBeforeAdvance = this.session.getSnapshot();
        const gateAdvance = this.hellRootsContext.experiment
            ? { deltaMs: Math.min(delta, Math.max(0, hellRootsDurationMs - snapshotBeforeAdvance.activeTimeMs)), boundaryMs: undefined }
            : clampAdvanceToGateDraft(
            snapshotBeforeAdvance.activeTimeMs,
            delta,
            snapshotBeforeAdvance.gateFortifications.draftsCompleted,
        );
        const activeDelta = gateAdvance.deltaMs;
        this.session.advance(activeDelta);
        if (this.hellRootsContext.experiment && this.session.getSnapshot().activeTimeMs >= hellRootsDurationMs) {
            this.finishHellRootsExperiment("segment-complete");
            return;
        }

        this.updateWorldPresentation(activeDelta, this.session.getSnapshot().activeTimeMs);
        if (this.developmentM57SmokePending) {
            this.developmentM57SmokePending = false;
            this.syncCorruptionState(0.9, "inactive");
        }
        const movementLocked = this.developmentScenarioMode?.kind === "anti-camping";
        if (!movementLocked && (input.x !== 0 || input.y !== 0)) {
            this.facing = { x: input.x, y: input.y };
        }
        const slowMultiplier = this.getLeviathanSlowMultiplier(this.session.getSnapshot().activeTimeMs);
        const movement = resolvePlayerGateMovement(
            this.leviathan.body!.center,
            {
                x: movementLocked ? 0 : input.x * playerSpeed * slowMultiplier,
                y: movementLocked ? 0 : input.y * playerSpeed * slowMultiplier,
            },
            42,
            playerGateBounds,
            delta,
            this.gateMovementSide,
        );
        this.gateMovementSide = movement.side;
        this.leviathan.setVelocity(movement.velocity.x, movement.velocity.y);
        this.updateCombat(activeDelta);
        this.syncGateDamagePresentation(this.session.getSnapshot());
        this.leviathanAnimator?.update(
            this.session.getSnapshot().activeTimeMs,
            !movementLocked && (input.x !== 0 || input.y !== 0),
        );
        if (hasRunEnded(this.session.getResult())) {
            this.finishRunIfNeeded();
            return;
        }
        this.leviathanPresentation.update(
            this.session.getSnapshot(),
            this.facing,
            this.session.getSnapshot().activeTimeMs,
            getInfernalSpinesVfxExtension(this.infernalSpinesVfxMs, infernalSpinesVfxDurationMs),
        );
        this.updateSouls(activeDelta);
        if (gateAdvance.boundaryMs !== undefined) {
            this.updateSpawns();
            if (this.pauseReasons.has("gateDraft")) {
                return;
            }
        }
        if (this.session.getSnapshot().corruption.pendingChoice && !this.pauseReasons.has("levelUp")) {
            if (this.developmentAutoChoose) {
                this.handleCorruptionSpecializationChosen(corruptionChoicePayload.options[0]!.id);
            } else {
                this.openCorruptionChoice();
            }
            return;
        }
        if (this.session.getSnapshot().phase === "levelUp") {
            if (this.developmentAutoChoose) {
                const firstLegalCard = this.session.getUpgradeOffer()[0];
                if (firstLegalCard !== undefined) {
                    this.handleUpgradeChosen(firstLegalCard.id);
                }
                return;
            }
            this.openUpgradeChoice();
            return;
        }
        if (gateAdvance.boundaryMs === undefined) {
            this.updateSpawns();
            if (this.pauseReasons.has("gateDraft")) {
                return;
            }
        }
        if (this.pendingGateAscension) {
            this.openGateAscension(false);
            return;
        }
        this.spawnGabrielIfDue();
        if (this.developmentAutoCompleteAtMs !== undefined
            && this.session.getSnapshot().activeTimeMs >= this.developmentAutoCompleteAtMs) {
            this.developmentAutoCompleteAtMs = undefined;
            this.damageGabriel(Number.MAX_SAFE_INTEGER, false, undefined, "debug");
        }
        if (import.meta.env.DEV) {
            this.reportDevelopmentM9Smoke();
            this.reportDevelopmentM10Smoke();
        }
        this.emitSnapshot();
        this.captureBalanceTelemetry();
    }

    private hellRootsPlacement?: HellRootsPlacement;
    private hellRootsPlacementFailed = false;
    private hellRootsPlacementFailureReported = false;
    private hellRootsMeasurement?: HellRootsMeasurement;
    private hellRootsReadyMs = { gate: 0, organ: 0 };
    private hellRootsContext!: HellRootsContext;
    private hellRootsFixture?: HellRootsFixture;
    private hellRootsPresentation?: HellRootsPresentation;
    private hellOrgansPresentation?: HellOrgansPresentation;
    private bilePresentation?: BileBladderPresentation;
    private sinewPresentation?: OrganAnatomyPresentation;
    private vesselPresentation?: OrganAnatomyPresentation;
    private nervePresentation?: OrganAnatomyPresentation;
    private eyePresentation?: OrganAnatomyPresentation;
    private tonguePresentation?: OrganAnatomyPresentation;
    private bileStrikeRequested = false;
    private organSmokePanel?: HTMLDivElement;
    private organSmokeOutput?: HTMLOutputElement;
    private organSmokeCross = 0;
    private hellRootsTelemetry?: HellRootsTelemetry;
    private hellRootsHintCount = 0;
    private hellRootsSpawnIndex = 0;
    private hellRootsRuntime?: HellRootsRuntime;
    private hellRootsConnectivity?: HellRootsConnectivity;
    private hellRootsSuppression?: HellRootsSuppression;
    private hellRootsOrgan?: { x: number; y: number };
    private pulseOrigin?: { x: number; y: number };

    private updateHellRoots(deltaMs: number): void {
        if (this.hellRootsRuntime === undefined || this.pauseReasons.isPaused || this.ended || hasRunEnded(this.session.getResult())) return;
        if (this.hellRootsOrgan === undefined && this.hellRootsPlacement !== undefined) {
            const body = this.terrainObstacle.body as Phaser.Physics.Arcade.StaticBody;
            const terrain = this.session.terrainEvents.state;
            const result = this.hellRootsPlacement.resolve({ active: true,
                ownsPulse: (this.session.getSnapshot().gateFortifications.upgrades.infernal_pulse ?? 0) > 0,
                gate: gateBounds, world: { width: worldWidth, height: worldHeight },
                obstacles: import.meta.env.DEV && new URLSearchParams(window.location.search).get("hellRootsSmoke") === "fallback"
                    ? [{ x: worldWidth/2, y: worldHeight/2, width: worldWidth, height: worldHeight }]
                    : body.enable ? [{ x: body.center.x, y: body.center.y, width: body.width, height: body.height }] : [],
                markers: [...(terrain ? [terrain.position, terrain.origin, terrain.destination].map(point => ({ ...point, radius: 160 })) : []),
                    ...this.session.hellOrgans.pulseExclusions()] });
            if (result.state === "placed") {
                this.hellRootsOrgan = result.organ;
                this.hellRootsPresentation ??= new HellRootsPresentation(this, this.hellRootsContext.experiment);
            } else if (result.state === "placement_failed" && !this.hellRootsPlacementFailed) {
                this.hellRootsPlacementFailed = true;
            }
        }
        if (this.hellRootsPlacementFailed && !this.hellRootsPlacementFailureReported && this.hellRootsTelemetry) {
            this.hellRootsPlacementFailureReported = true;
            this.hellRootsTelemetry.record("organ_unavailable", this.session.getSnapshot().activeTimeMs, { reason: "placement_failed" });
        }
        if (!this.hellRootsContext.experiment) {
            const body = this.terrainObstacle.body as Phaser.Physics.Arcade.StaticBody;
            const terrain = this.session.terrainEvents.state;
            const upgrades = this.session.getSnapshot().gateFortifications.upgrades;
            this.session.hellOrgans.place({ active: true, ownsPulse: false, gate: gateBounds,
                world: { width: worldWidth, height: worldHeight },
                obstacles: body.enable ? [{ x: body.center.x, y: body.center.y, width: body.width, height: body.height }] : [],
                markers: terrain ? [terrain.position, terrain.origin, terrain.destination].map(point => ({ ...point, radius: 160 })) : [] },
            Object.fromEntries(hellOrganTypes.map(type => [type, (upgrades[hellOrganUpgradeIds[type]] ?? 0) > 0])), this.hellRootsOrgan);
        }
        const now = this.session.getSnapshot().activeTimeMs;
        const zones = this.abilityZonePool.active(now).filter(zone => zone.suppressesCorruption);
        const terrain = this.session.terrainEvents.state;
        const circles = [...zones.map(zone => ({ id: `${zone.kind}:${zone.startsAtMs}:${zone.endsAtMs}`, x: zone.x, y: zone.y, radius: zone.radius })),
            ...(terrain?.kind === "reliquary" && terrain.stage === "active"
                ? [{ id: `terrain-${terrain.id}`, ...terrain.position, radius: terrainEventBalance.suppressionRadius }] : [])];
        const revision = this.hellRootsSuppression!.synchronize(circles);
        const networkStarted = performance.now();
        const computations = this.hellRootsConnectivity!.computations;
        if (!this.hellRootsContext.experiment) for (const type of hellOrganTypes) {
            const position = this.session.hellOrgans.position(type);
            if (position) this.session.hellOrgans.connect(type, this.hellRootsConnectivity!.resolve(this.corruptionGrid,
                gateBounds, position, revision, point => this.isCorruptionSuppressedAt(point, now)));
        }
        const connection = this.hellRootsOrgan === undefined ? undefined : this.hellRootsConnectivity!.resolve(this.corruptionGrid, gateBounds, this.hellRootsOrgan,
            revision, point => this.isCorruptionSuppressedAt(point, now));
        if (this.hellRootsMeasurement && this.hellRootsConnectivity!.computations !== computations)
            recordHellRootsMeasurement(this.hellRootsMeasurement.networkMs, performance.now() - networkStarted);
        if (connection === undefined || this.hellRootsOrgan === undefined) return;
        this.hellRootsRuntime.advance({ deltaMs, active: !this.ended && !hasRunEnded(this.session.getResult()),
            ownsPulse: (this.session.getSnapshot().gateFortifications.upgrades.infernal_pulse ?? 0) > 0,
            player: this.leviathan, organ: this.hellRootsOrgan, connection,
            cooldownRemainingMs: this.infernalPulseRuntime.getCooldownRemainingMs() });
    }


    private installHellRootsTechnicalSmoke(): void {
        if (!import.meta.env.DEV || this.hellRootsContext.experiment || this.hellRootsContext.mode === "off") return;
        const smoke = new URLSearchParams(window.location.search).get("hellRootsSmoke");
        if (!["connected", "selected", "suppressed"].includes(smoke ?? "")) return;
        this.updateHellRoots(0);
        const organ = this.hellRootsOrgan;
        if (!organ) return;
        const distance = Math.hypot(organ.x-gateBounds.x, organ.y-gateBounds.y);
        for (let t=0;t<=distance;t+=20) this.addCorruption({ x: gateBounds.x+(organ.x-gateBounds.x)*t/distance,
            y: gateBounds.y+(organ.y-gateBounds.y)*t/distance }, 45);
        if (smoke === "selected") {
            this.leviathan.setPosition(organ.x, organ.y);
            this.leviathan.body?.updateFromGameObject();
            this.spawnEnemy("penitent", organ.x+55, organ.y);
        }
        if (smoke === "suppressed") {
            const exorcist = this.spawnEnemy("exorcist", organ.x+250, organ.y);
            if (!exorcist) return;
            this.abilityZonePool.acquire({ kind: "exorcism", ...organ,
            startsAtMs: 0, endsAtMs: 60000, radius: 80, tickMs: 1000, damage: 0, speedMultiplier: 1,
            suppressesCorruption: true, suppressesBrood: false, nextTickAtMs: 1000, source: this.createDamageSource(exorcist, "zone", "technical-exorcism") }, 0, this.performanceProfile.activeZoneLimit);
        }
        this.updateHellRoots(0); this.emitSnapshot();
    }

    private resetRunState(): void {
        this.hellRootsTelemetry = undefined;
        this.hellRootsContext = getHellRootsContext();
        const runSearch = this.hellRootsContext.experiment ? "" : window.location.search;
        this.hellRootsRuntime = this.hellRootsContext.mode === "off" ? undefined : new HellRootsRuntime(this.hellRootsContext.mode);
        this.hellRootsConnectivity = this.hellRootsRuntime === undefined ? undefined : new HellRootsConnectivity();
        this.hellRootsSuppression = this.hellRootsRuntime === undefined ? undefined : new HellRootsSuppression();
        this.hellRootsOrgan = this.hellRootsContext.experiment
            ? { x: gateBounds.x + (this.hellRootsContext.seed === 41002 ? -1 : 1) * (gateBounds.width / 2 + 320), y: gateBounds.y }
            : undefined;
        this.pulseOrigin = undefined;
        this.hellRootsFixture = this.hellRootsContext.experiment ? createHellRootsFixture(this.hellRootsContext.seed!, gateBounds,
            { width: worldWidth, height: worldHeight }, corruptionCellSize) : undefined;
        this.hellRootsSpawnIndex = 0;
        this.outgoingDamage = new OutgoingDamageLedger();
        this.synergyPoolPeaks = { burns: 0, trails: 0, spores: 0, defenders: 0, marks: 0 };
        this.pauseReasons = new PauseReasons();
        this.phaseModalQueue = new PhaseModalQueue();
        this.gateDraftSelectionHandoff.reset();
        this.developmentM57SmokePending = false;
        this.pendingGateAscension = false;
        this.gateAscensionUsesPhaseQueue = false;
        this.runSeed = resolveRunSeed(import.meta.env.DEV, runSearch, this.hellRootsContext.seed ?? this.replaySeed);
        this.hellRootsPlacement = this.hellRootsContext.mode !== "off" && !this.hellRootsContext.experiment
            ? new HellRootsPlacement(this.runSeed.root) : undefined;
        this.hellRootsPlacementFailed = false;
        this.hellRootsPlacementFailureReported = false;
        const developmentParams = import.meta.env.DEV ? new URLSearchParams(runSearch) : undefined;
        this.gateDamageVisualState = undefined;
        this.developmentGateDamageState = resolveGateDamageShowcaseState(
            import.meta.env.DEV,
            runSearch,
        );
        this.developmentScenarioMode = resolveDevelopmentScenarioMode(import.meta.env.DEV, runSearch);
        this.developmentRunPolicy = resolveDevelopmentRunPolicy(import.meta.env.DEV, runSearch);
        this.developmentScenario = this.developmentScenarioMode?.scenario;
        this.presentationShowcaseOptions = resolveLeviathanShowcaseOptions(import.meta.env.DEV, runSearch);
        this.presentationShowcase = this.presentationShowcaseOptions?.showcase;
        this.performanceMeasurementMode = resolvePerformanceMeasurementMode(
            import.meta.env.DEV,
            runSearch,
        );
        const measuresGatePerformance = this.performanceMeasurementMode === "gate";
        const measuresLateGamePerformance = this.performanceMeasurementMode === "corruption" || measuresGatePerformance;
        this.developmentLateGamePerformance = measuresLateGamePerformance;
        this.performanceProfile = selectPerformanceProfile(
            navigator.maxTouchPoints,
            Math.min(window.innerWidth, window.innerHeight),
        );
        this.protectDevelopmentRun = this.developmentRunPolicy?.protectsRun === true
            || measuresLateGamePerformance || this.presentationShowcase !== undefined;
        const antiCampingUpgradeIds = getAntiCampingPresetUpgradeIds(this.developmentScenarioMode);
        const scenarioUpgradeDefinitions = antiCampingUpgradeIds.length === 0
            ? availableUpgrades
            : availableUpgrades.filter((upgrade) => antiCampingUpgradeIds.includes(upgrade.id));
        const doctrinePreset = developmentParams?.get("doctrinePreset");
        this.doctrinePreset = doctrinePreset === "iron-siege" || doctrinePreset === "holy-procession" ? doctrinePreset : undefined;
        const profile = (this.registry.get(registryKeys.metaProfileController) as MetaProfileController).getState().profile;
        const initialization = createRunInitialization({
            runSeed: this.runSeed,
            ...(this.hellRootsContext.experiment || this.requestedMetaSelection === undefined ? {} : { selection: authorizeTrial(authorizeDoctrine(this.requestedMetaSelection, profile), profile, getKnownSynergyRecipes()) }),
            ...(this.hellRootsContext.experiment || this.replayMetaConfig === undefined ? {} : { replayMetaConfig: authorizeTrial(authorizeDoctrine(this.replayMetaConfig, profile), profile, getKnownSynergyRecipes()) }),
            leviathanMaxHp: this.developmentRunPolicy?.leviathanMaxHp ?? 420,
            gateMaxHp: this.developmentRunPolicy?.gateMaxHp ?? 650,
            broodLimit: this.performanceProfile.broodLimit,
        });
        this.runMetaConfig = this.doctrinePreset ? Object.freeze({ ...initialization.metaConfig,
            doctrine: Object.freeze({ id: this.doctrinePreset, revision: doctrineRevision }) }) : initialization.metaConfig;
        this.performanceProfile = doctrinePerformanceProfile(this.performanceProfile, this.runMetaConfig.doctrine?.id ?? "baseline");
        this.doctrineTraceState = "";
        this.pactRunProfile = initialization.pactProfile;
        const presetKey = developmentParams?.get("synergyPreset");
        const synergyPreset = presetKey && Object.hasOwn(synergyPresets, presetKey) ? synergyPresets[presetKey as keyof typeof synergyPresets] : undefined;
        this.session = new RunSession({
            hellRoots: this.hellRootsContext,
            trialSelection: this.runMetaConfig,
            trialBook: profile.trialBook,
            ...initialization.sessionConfig,
            ...(this.hellRootsFixture !== undefined ? { initialUpgradeRanks: this.hellRootsFixture.upgrades } : synergyPreset !== undefined ? { initialUpgradeRanks: synergyPreset.upgradeRanks } : this.getPresentationShowcaseRanks() !== undefined
                ? { initialUpgradeRanks: this.getPresentationShowcaseRanks() }
                : this.developmentScenario !== undefined && this.developmentScenarioMode?.kind !== "anti-camping"
                    ? { initialUpgradeRanks: this.developmentScenario.initialUpgradeRanks }
                    : measuresLateGamePerformance
                        ? { initialUpgradeRanks: playtestScenarios["pure-hellspawn"].initialUpgradeRanks }
                        : {}),
        }, this.runSeed.root, scenarioUpgradeDefinitions, initialization.offerSeed, initialization.gateSeed);
        if (this.hellRootsContext.experiment) this.session.applyGateUpgrade("infernal_pulse");
        if (import.meta.env.DEV && this.hellRootsContext.mode !== "off" && !this.hellRootsContext.experiment
            && ["connected", "selected", "suppressed", "fallback"].includes(developmentParams?.get("hellRootsSmoke") ?? ""))
            this.session.applyGateUpgrade("infernal_pulse");
        const terrainPreset = developmentParams?.get("terrainEvent");
        this.terrainPreset = terrainPreset === "sinner" || terrainPreset === "reliquary" || terrainPreset === "altar" ? terrainPreset : undefined;
        this.session.terrainEvents = new TerrainEventRuntime(this.runSeed.root, this.terrainPreset);
        this.session.terrainEvents.enabled = !this.hellRootsContext.experiment && developmentParams?.get("terrainEvents") !== "off";
        this.terrainEscort.clear();
        this.session.synergies.enabled = !this.hellRootsContext.experiment && developmentParams?.get("synergies") !== "off";
        if (synergyPreset !== undefined) this.session.initializeDevelopmentGatePreset(synergyPreset.gateRanks);
        if (this.presentationShowcase !== undefined && isGateShowcase(this.presentationShowcase)) {
            const rank = this.presentationShowcaseOptions?.rank ?? 3;
            for (const upgradeId of getGateShowcaseUpgrades(this.presentationShowcase)) {
                for (let currentRank = 0; currentRank < rank; currentRank += 1) {
                    this.session.applyGateUpgrade(upgradeId);
                }
            }
            if (this.presentationShowcaseOptions?.ascended) {
                this.session.ascendGateFortifications();
            }
        }
        if (measuresGatePerformance) {
            this.session.applyGateUpgrade("hellfire_moat");
            this.session.applyGateUpgrade("infernal_artillery");
            this.session.applyGateUpgrade("demonic_battlements");
            this.session.applyGateUpgrade("brand_of_ruin");
        }
        if (developmentParams?.get("m48Smoke") === "1") {
            this.session.applyGateUpgrade("hellfire_moat");
        }
        if (developmentParams?.get("m49Smoke") === "1") {
            this.session.applyGateUpgrade("infernal_artillery");
            this.session.applyGateUpgrade("infernal_artillery");
            this.session.applyGateUpgrade("infernal_artillery");
        }
        if (developmentParams?.get("m50Smoke") === "1") {
            this.session.applyGateUpgrade("chains_of_damnation");
            this.session.applyGateUpgrade("chains_of_damnation");
            this.session.applyGateUpgrade("chains_of_damnation");
        }
        if (developmentParams?.get("m51Smoke") === "1") {
            this.session.applyGateUpgrade("soul_furnace");
            this.session.applyGateUpgrade("soul_furnace");
            this.session.applyGateUpgrade("soul_furnace");
        }
        if (developmentParams?.get("m52Smoke") === "1") {
            this.session.applyGateUpgrade("flames_of_retaliation");
            this.session.applyGateUpgrade("flames_of_retaliation");
            this.session.applyGateUpgrade("flames_of_retaliation");
            this.session.ascendGateFortifications();
        }
        if (developmentParams?.get("m53Smoke") === "1") {
            this.session.applyGateUpgrade("infernal_pulse");
            this.session.applyGateUpgrade("infernal_pulse");
            this.session.applyGateUpgrade("infernal_pulse");
            this.session.ascendGateFortifications();
        }
        if (developmentParams?.get("m54Smoke") === "1") {
            this.session.applyGateUpgrade("demonic_battlements");
            this.session.applyGateUpgrade("demonic_battlements");
            this.session.applyGateUpgrade("demonic_battlements");
            this.session.ascendGateFortifications();
        }
        if (developmentParams?.get("m55Smoke") === "1") {
            this.session.applyGateUpgrade("maw_beneath_gate");
            this.session.applyGateUpgrade("maw_beneath_gate");
            this.session.applyGateUpgrade("maw_beneath_gate");
            this.session.ascendGateFortifications();
        }
        if (developmentParams?.get("m56Smoke") === "1") {
            this.session.applyGateUpgrade("brand_of_ruin");
            this.session.applyGateUpgrade("brand_of_ruin");
            this.session.applyGateUpgrade("brand_of_ruin");
            this.session.ascendGateFortifications();
        }
        if (developmentParams?.get("m57Smoke") === "1") {
            this.session.applyGateUpgrade("hellfire_moat");
            this.session.applyGateUpgrade("infernal_artillery");
            this.session.applyGateUpgrade("chains_of_damnation");
            this.session.applyGateUpgrade("soul_furnace");
            this.session.updateCorruption(0.05, "active");
            this.session.chooseCorruptionSpecialization("crimson-dominion");
            this.developmentM57SmokePending = true;
        }
        this.enemies = [];
        this.souls = [];
        this.arenaSurface = undefined;
        this.arenaMotes = [];
        this.soulLedger = new SoulLedger();
        this.hellfireMoatRuntime.reset();
        this.infernalArtilleryRuntime = new InfernalArtilleryRuntime(this.getInfernalArtilleryPoolCapacity());
        this.chainsOfDamnationRuntime.reset();
        this.scorchedChains = new ScorchedChainsRuntime();
        this.livingArtillery = new LivingArtilleryRuntime();
        this.hungerOfRuin = new HungerOfRuinRuntime();
        this.hungerBase.clear();
        this.bastionFeast = new BastionFeastRuntime();
        this.pendingBastionPulse = false;
        this.doomSpores = new DoomSporesRuntime();
        this.gateRunSummaryState = new GateRunSummaryState();
        this.hellfireMoatVisual = undefined;
        this.infernalArtilleryProjectileVisuals = [];
        this.infernalArtilleryImpactVisuals = [];
        this.chainsPresentation = undefined;
        this.soulWispVisuals = [];
        this.soulWardVisual = undefined;
        this.leviathanTrophy = undefined;
        this.flamesOfRetaliationRuntime.reset();
        this.retaliationBurstVisuals = [];
        this.infernalPulseRuntime.reset();
        this.infernalPulseVisual = undefined;
        this.demonicBattlementsRuntime = new DemonicBattlementsRuntime(this.getDemonicBattlementsPoolCapacity());
        this.hellwatcherVisuals = [];
        this.hellwatcherBoltVisuals = [];
        this.mawBeneathGateRuntime.reset();
        this.mawTelegraphVisual = undefined;
        this.mawOpenVisual = undefined;
        this.brandOfRuinRuntime.reset();
        this.brandOfRuinMarkVisuals = [];
        this.gateActionVfx = undefined;
        this.nextEnemyId = 1;
        this.nextSoulId = 1;
        this.crusadeDirector = new CrusadeDirector(
            new SeededRandom(this.runSeed.streams.crusade),
            this.performanceProfile.id,
            this.runMetaConfig.doctrine,
            this.runSeed.root,
        );
        this.crusadePopulationGate = new CrusadePhasePopulationGate(this.performanceProfile.id, this.runMetaConfig.doctrine?.id);
        if (this.doctrinePreset) {
            const start = this.crusadeDirector.maneuvers.summaries[0]!.announceAtMs - 1_000;
            this.session.advance(start);
            this.crusadeDirector.advance(start);
            if (this.terrainPreset) this.session.terrainEvents = new TerrainEventRuntime(this.runSeed.root, this.terrainPreset, start + 500);
        }
        this.developmentM9SmokeState = undefined;
        this.developmentM10SmokeState = undefined;
        this.developmentM49Smoke = developmentParams?.get("m49Smoke") === "1";
        this.developmentM49SmokeFiredReported = false;
        this.developmentM49SmokeImpactReported = false;
        this.developmentM50Smoke = developmentParams?.get("m50Smoke") === "1";
        this.developmentM50SmokeReported = false;
        this.developmentM51Smoke = developmentParams?.get("m51Smoke") === "1";
        this.developmentM51SmokeReported = false;
        this.developmentM52Smoke = developmentParams?.get("m52Smoke") === "1";
        this.developmentM52SmokeReported = false;
        this.developmentM53Smoke = developmentParams?.get("m53Smoke") === "1";
        this.developmentM53SmokeReported = false;
        this.developmentM54Smoke = developmentParams?.get("m54Smoke") === "1";
        this.developmentM54SmokeReported = false;
        this.developmentM55Smoke = developmentParams?.get("m55Smoke") === "1";
        this.developmentM55SmokeReported = false;
        this.developmentM56Smoke = developmentParams?.get("m56Smoke") === "1";
        this.developmentM56SmokeReported = false;
        if (this.developmentScenario !== undefined && this.developmentScenarioMode?.kind !== "anti-camping") {
            this.session.advance(this.developmentScenario.startingActiveTimeMs);
            this.crusadeDirector.advance(this.developmentScenario.startingActiveTimeMs);
        }
        if (this.developmentScenario !== undefined) {
            console.info("[M13_SCENARIO]", JSON.stringify({
                event: "started",
                id: this.developmentScenario.id,
                label: this.developmentScenario.label,
                mode: this.developmentScenarioMode?.kind,
                profile: this.performanceProfile.id,
                build: this.session.getSnapshot().upgradeRanks,
                startingState: {
                    leviathanHp: this.session.getSnapshot().leviathanHp,
                    leviathanMaxHp: this.session.getSnapshot().leviathanMaxHp,
                    gateHp: this.session.getSnapshot().gateHp,
                    gateMaxHp: this.session.getSnapshot().gateMaxHp,
                    pathPoints: this.session.getSnapshot().pathPoints,
                },
            }));
        } else if (developmentParams?.get("hellRootsSmoke") === "draft" && this.hellRootsContext.mode === "network") {
            this.session.advance(179_500);
            this.crusadeDirector.advance(179_500);
        } else if (developmentParams?.get("m9Smoke") === "1") {
            this.session.advance(179_500);
            this.crusadeDirector.advance(179_500);
        } else if (developmentParams?.get("m10Smoke") === "1") {
            this.session.advance(719_500);
            this.crusadeDirector.advance(719_500);
        } else if (developmentParams?.get("m11Smoke") === "1") {
            this.session.advance(839_500);
            this.crusadeDirector.advance(839_500);
        } else if (measuresLateGamePerformance) {
            const startAtMs = performanceMeasurementContracts.corruption.startAtMs - 500;
            this.session.advance(startAtMs);
            this.crusadeDirector.advance(startAtMs);
        }
        this.attackCooldownMs = 0;
        this.leviathanProtectionMs = 0;
        this.transformationProtectionUntilMs = 0;
        this.pendingTransformationPaths = [];
        this.transformationRecoveryQueue = new TransformationRecoveryQueue();
        this.ended = false;
        this.finishingRun = false;
        this.runEndRecording.reset();
        this.devourCooldownMs = 0;
        this.facing = { x: 0, y: -1 };
        this.gateMovementSide = undefined;
        this.developmentKeys = [];
        this.secondMouthCooldownMs = 0;
        this.devourAttackNumber = 0;
        this.tentacleCooldownMs = 0;
        this.feedingTentaclesRuntime = new FeedingTentaclesRuntime();
        this.beneathCooldownMs = 0;
        this.broodSystem = new BroodSystem({
            maxActive: this.session.getBroodLimit(),
            impLimit: this.performanceProfile.corruptionImpLimit,
        }, this.runSeed.streams.spawn);
        this.corruptionProcRandom = new SeededRandom(deriveSeed(this.runSeed.streams.corruption, "proc"));
        this.corruptionOffense = new CorruptionOffense(
            new SeededRandom(deriveSeed(this.runSeed.streams.corruption, "offense")),
        );
        this.corruptionRiftPool = new TimedEffectPool(this.performanceProfile.corruptionRiftLimit);
        this.corruptionSpikesPool = new TimedEffectPool(this.performanceProfile.corruptionSpikesLimit);
        this.lastCorruptionPresentationStage = "stain";
        this.corruptionLayerReveal = [1, 0, 0, 0];
        this.skippedCorruptionEffects = { imp: 0, rift: 0, spikes: 0 };
        this.lastCrimsonDeathHealingAtMs = Number.NEGATIVE_INFINITY;
        this.pendingCrimsonDeathHealing = 0;
        this.pendingUpgradeUnlock = undefined;
        this.synergyNoticeAllowedAt = 0;
        this.broodVisuals = [];
        this.broodAnimators = [];
        this.broodKinds = [];
        this.broodPositions = [];
        this.broodActionVfx = undefined;
        this.infernalSpinesCooldownMs = 0;
        this.infernalSpinesVfxMs = 0;
        this.infernalSpinesVfxTargets = [];
        this.broodDefeatResolver = new BroodDefeatResolver();
        this.abilityZonePool = new CategorizedTimedEffectPool(this.performanceProfile.activeZoneLimit);
        this.enemyProjectilePool = new TimedEffectPool(this.performanceProfile.enemyProjectileLimit);
        this.abilityRandom = new SeededRandom(this.runSeed.streams.abilities);
        this.abilityScheduler = new EnemyAbilityScheduler();
        this.leviathanSlows = [];
        this.previousGateHp = this.session.getSnapshot().gateHp;
        this.gabriel = undefined;
        this.gabrielDefeatFinalizer = new GabrielDefeatFinalizer();
        this.proceduralArt = shouldUseProceduralArt(import.meta.env.DEV, runSearch);
        const measurementContract = this.performanceMeasurementMode === undefined
            ? undefined
            : performanceMeasurementContracts[this.performanceMeasurementMode];
        this.performanceMonitor = measurementContract === undefined
            ? undefined
            : new FrameBudgetMonitor(this.performanceProfile.targetFps, measurementContract.completion);
        this.performanceReported = false;
        this.performanceRepresentativeThroughout = true;
        this.developmentAutoCompleteAtMs = this.developmentRunPolicy?.forcesBossDefeat === true
            ? (this.developmentScenario?.startingActiveTimeMs ?? 0)
                + (measuresLateGamePerformance ? 31_000
                    : this.performanceMeasurementMode === "standard" ? 15_000 : 2_500)
            : undefined;
        this.developmentAutoChoose = this.developmentScenario !== undefined
            || this.developmentRunPolicy?.kind === "normal-validation"
            || measuresLateGamePerformance;
        this.developmentNormalValidation = this.developmentRunPolicy?.kind === "normal-validation";
        this.scenarioBossBuildDamage = 0;
        this.scenarioLeviathanDamageReceived = 0;
        this.scenarioGateDamageReceived = 0;
        this.balanceTelemetry = undefined;
        this.telemetryGateAttackers.clear();
        this.telemetryCorruptionThresholds.clear();
        this.telemetryGateAscended = false;
    }

    private readonly handleHellRootsHarness = (open: boolean): void => this.setPauseReason("hellRootsHarness", open);

    private bindLifecycleEvents(): void {
        this.game.events.on("hell-roots-harness", this.handleHellRootsHarness, this);
        window.addEventListener("blur", this.handleBlur);
        window.addEventListener("focus", this.handleFocus);
        document.addEventListener("visibilitychange", this.handleVisibilityChange);
        document.addEventListener("fullscreenchange", this.handleFullscreenChange);
        document.addEventListener("webkitfullscreenchange", this.handleFullscreenChange);
        window.addEventListener("resize", this.handleOrientationChange);
        window.addEventListener("pagehide", this.handlePageHide);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    }

    private updateTerrainEvents(): void {
        const snapshot = this.session.getSnapshot();
        const runtime = this.session.terrainEvents;
        const candidates = this.terrainPreset ? [{ x: 1700, y: 800 }] : [
            { x: 420, y: 400 }, { x: 1980, y: 400 }, { x: 420, y: 1200 }, { x: 1980, y: 1200 },
        ];
        this.terrainPresentation ??= new TerrainEventPresentation(this);
        const before = runtime.state;
        const commands = runtime.advance({ now: snapshot.activeTimeMs, playing: snapshot.phase === "playing",
            ended: !!this.session.getResult(), player: this.leviathan, candidates });
        if (!before && runtime.state && this.terrainPreset) {
            this.leviathan.setPosition(1700, 920);
            if (this.terrainPreset === "sinner") this.session.resolveCombatOutcome({ gate: 100 }, false);
        }
        for (const command of commands) {
            if (command.type === "spawn" || command.type === "reinforce") {
                this.emitAudioCue("synergy-activation");
                const count = command.kind === "altar" ? 6 : terrainEventBalance.escortLimit;
                for (let index = 0; index < count && this.enemies.length < this.performanceProfile.enemyLimit; index++) {
                    const angle = index * Math.PI * 2 / count;
                    const role: EnemyRole = command.kind === "reliquary" ? index === 0 ? "priest" : "templar" : "penitent";
                    const radius = command.kind === "altar" ? 260 : 160;
                    const enemy = this.spawnEnemy(role, command.position.x + Math.cos(angle) * radius, command.position.y + Math.sin(angle) * radius);
                    this.terrainEscort.add(enemy.id);
                }
            } else if (command.type === "cleanup") {
                const summary = runtime.summary()!;
                this.terrainPresentation.complete(summary.outcome === "success"
                    ? command.kind === "sinner" ? `UWOLNIONY • naprawa +${Math.round(summary.healing)} HP • osłona ${Math.round(summary.shield ?? 0)} / 45 s`
                        : command.kind === "reliquary" ? `TRANSPORT ZDOBYTY • ${summary.souls} Souls • przyciąganie dusz przez 20 s`
                        : `RYTUAŁ ${summary.tier}/3 • ataki +${[0, 15, 25, 40][summary.tier ?? 0]}% przez ${Math.round((summary.buffMs ?? 0) / 1000)} s`
                    : "Wydarzenie dobiegło końca", snapshot.activeTimeMs);
                this.enemies = this.enemies.filter(enemy => {
                    if (!this.terrainEscort.has(enemy.id) || enemy.hp <= 0) return true;
                    this.balanceTelemetry?.record("enemy-removed", snapshot.activeTimeMs, {
                        enemyId: enemy.id, role: enemy.role, plannedRole: enemy.plannedRole,
                        phaseId: enemy.phaseId, groupKind: enemy.groupKind, reason: "terrain-cleanup",
                    });
                    enemy.image.disableBody(true, true); return false;
                });
                this.terrainEscort.clear();
            } else {
                const summary = runtime.summary()!;
                if (command.kind === "sinner") {
                    const healed = this.session.healGateFromTerrainEvent();
                    summary.healing += healed;
                    if (healed > 0) this.recordObjectiveHealing("gate", "terrain-sinner", healed, snapshot.activeTimeMs);
                    summary.shield = this.session.terrainShield;
                    this.emitAudioCue("corruption-heal");
                } else {
                    if (command.kind === "reliquary") {
                        this.session.terrainMagnetUntil = snapshot.activeTimeMs + 20000;
                        summary.buffMs = 20000;
                        const beforeSouls = this.soulLedger.getSnapshot().soulsProduced;
                        this.spawnSoul(command.position.x, command.position.y, terrainEventBalance.souls);
                        summary.souls += this.soulLedger.getSnapshot().soulsProduced - beforeSouls;
                    } else {
                        summary.tier = command.tier;
                        summary.buffMs = 20000 + command.tier * 10000;
                        this.session.terrainFrenzyUntil = snapshot.activeTimeMs + summary.buffMs;
                        this.session.terrainFrenzyMultiplier = [1, 1.15, 1.25, 1.4][command.tier]!;
                        for (const enemy of this.enemies) {
                            if (enemy.hp <= 0 || distanceBetween(enemy.image, command.position) > terrainEventBalance.ritualRadius) continue;
                            const hp = enemy.hp;
                            enemy.hp = applyEnemyDamage(enemy.role, hp, terrainEventBalance.waveDamage * Math.max(1, command.tier));
                            summary.damage += hp - enemy.hp;
                            this.recordOutgoingDamage(enemy.id, "terrain-altar", hp, enemy.hp);
                            if (enemy.hp <= 0) enemy.deathProvenance = "terrain-altar";
                            enemy.hitFlashMs = 150;
                        }
                        if (this.gabriel && distanceBetween(this.gabriel.image, command.position) <= terrainEventBalance.ritualRadius) {
                            const hp = this.gabriel.battle.snapshot.hp;
                            this.damageGabriel(terrainEventBalance.waveDamage, false, undefined, "gate");
                            summary.damage += Math.max(0, hp - this.gabriel.battle.snapshot.hp);
                            this.recordOutgoingDamage(0, "terrain-altar", hp, this.gabriel.battle.snapshot.hp);
                        }
                    }
                    summary.cells += this.addCorruption(command.position, terrainEventBalance.corruptionRadius).length;
                    this.emitAudioCue("synergy-burst");
                }
            }
        }
        this.terrainPresentation ??= new TerrainEventPresentation(this);
        // Ground footprints, independent of the animated upper silhouette and ritual ring.
        const obstacleBody = this.terrainObstacle.body as Phaser.Physics.Arcade.StaticBody;
        const solid = runtime.state && runtime.state.stage !== "delivery" ? runtime.state : undefined;
        obstacleBody.enable = !!solid;
        if (solid) {
            const footprint = solid.kind === "altar" ? { width: 174, height: 90, y: 32 }
                : solid.kind === "reliquary" ? { width: 150, height: 76, y: 28 }
                    : { width: 64, height: 58, y: 45 };
            this.terrainObstacle.setPosition(solid.position.x, solid.position.y + footprint.y);
            obstacleBody.setSize(footprint.width, footprint.height);
            obstacleBody.reset(this.terrainObstacle.x, this.terrainObstacle.y);
            const playerBody = this.leviathan.body as Phaser.Physics.Arcade.Body;
            const shift = separateTerrainObstacle(playerBody, obstacleBody);
            if (shift.x !== 0 || shift.y !== 0) {
                // Body is already advanced; World.postUpdate will synchronize the sprite.
                playerBody.position.x += shift.x;
                playerBody.position.y += shift.y;
                playerBody.updateCenter();
            }
        }
        this.terrainPresentation.update(runtime.state, snapshot.activeTimeMs, gatePosition, {
            shield: this.session.terrainShield, shieldMs: this.session.terrainShieldUntil - snapshot.activeTimeMs,
            magnetMs: this.session.terrainMagnetUntil - snapshot.activeTimeMs,
            frenzyMs: this.session.terrainFrenzyUntil - snapshot.activeTimeMs, frenzy: this.session.terrainFrenzyMultiplier,
            player: this.leviathan,
        });
    }

    private updateCombat(delta: number): void {
        this.session.synchronizeSynergies();
        const enemyAttacks: EnemyAttack[] = [];
        const pendingEnemyDeaths: Array<{
            readonly enemy: EnemyEntity;
            readonly position: { readonly x: number; readonly y: number };
        }> = [];
        this.attackGraphics.clear();
        this.groundAuraGraphics.clear();
        this.enemyActionVfx?.beginFrame();
        this.gateActionVfx?.beginFrame(delta);
        this.gabrielActionVfx?.beginFrame(delta);
        this.corruptionActionVfx?.beginFrame(this.session.getSnapshot().activeTimeMs);
        this.advanceSoulFurnaceVisuals(delta);
        this.advanceRetaliationBurstVisuals(delta);
        this.advanceInfernalPulseVisual(delta);
        this.advanceMawVisuals(delta);
        if (this.presentationShowcase !== "world") {
            this.syncCorruptionState(this.corruptionGrid.coverage, this.getCorruptionBonusState(this.leviathan));
        }
        const bonusState = this.session.getSnapshot().corruption.bonusState;
        const cooldowns = advanceDirectAttackCooldowns({
            "auto-attack": this.attackCooldownMs,
            devour: this.devourCooldownMs,
            "second-mouth": this.secondMouthCooldownMs,
            tentacles: this.tentacleCooldownMs,
            "beneath-all-things": this.beneathCooldownMs,
            "infernal-spines": this.infernalSpinesCooldownMs,
        }, delta * this.session.terrainFrenzyMultiplier, bonusState === "active");
        this.attackCooldownMs = cooldowns["auto-attack"];
        this.devourCooldownMs = cooldowns.devour;
        this.secondMouthCooldownMs = cooldowns["second-mouth"];
        this.tentacleCooldownMs = cooldowns.tentacles;
        this.beneathCooldownMs = cooldowns["beneath-all-things"];
        this.infernalSpinesCooldownMs = cooldowns["infernal-spines"];
        this.feedingTentaclesRuntime.advance(delta);
        this.infernalSpinesVfxMs = Math.max(0, this.infernalSpinesVfxMs - delta);
        this.leviathanProtectionMs = Math.max(0, this.leviathanProtectionMs - delta);
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        const corruptionGrew = this.advanceCorruptionGrowth(delta, activeTimeMs);
        this.updateHellRoots(0);
        this.session.bileBladder.advance(delta, true,
            this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment ? 0
                : this.session.getSnapshot().gateFortifications.upgrades.hellfire_moat ?? 0,
            this.getBroodTargets());
        const sinew = this.session.hellOrgans.snapshot("sinew");
        for (const hit of this.session.shacklingSinew.advance(delta, true,
            this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment ? 0
                : this.session.getSnapshot().gateFortifications.upgrades.chains_of_damnation ?? 0,
            sinew.position, sinew.available, this.getOrganTargets())) this.applyGateDamage(hit);
        const vessel = this.session.hellOrgans.snapshot("vessel");
        const vesselRank = this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment ? 0
            : this.session.getSnapshot().gateFortifications.upgrades.soul_furnace ?? 0;
        this.session.soulVessel.advance(delta, true, vesselRank);
        const vesselGate = this.session.getSnapshot();
        const vesselHealing = this.session.healGateFromOrgan(this.session.soulVessel.collect(vesselRank, this.leviathan, vessel.position,
            vessel.available, vesselGate.gateMaxHp - vesselGate.gateHp));
        if (vesselHealing > 0) this.recordObjectiveHealing("gate", "soul-furnace", vesselHealing, activeTimeMs);
        for (const hit of this.session.revengeNerve.advance(delta, true,
            this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment ? 0
                : this.session.getSnapshot().gateFortifications.upgrades.flames_of_retaliation ?? 0,
            this.getOrganTargets())) this.applyGateDamage(hit);
        this.session.brandingTongue.advance(delta, true,
            this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment ? 0
                : this.session.getSnapshot().gateFortifications.upgrades.brand_of_ruin ?? 0, this.getOrganTargets());
        if (this.bileStrikeRequested) {
            const type = selectManualOrgan(this.leviathan, [this.session.hellOrgans.snapshot("bile"), this.session.hellOrgans.snapshot("tongue")]);
            if (type === "bile") this.strikeBileBladder();
            if (type === "tongue") this.strikeBrandingTongue();
        }
        const eye = this.session.hellOrgans.snapshot("eye");
        for (const hit of this.session.watchfulEye.advance(delta, true,
            this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment ? 0
                : this.session.getSnapshot().gateFortifications.upgrades.demonic_battlements ?? 0,
            eye.position, eye.available, this.getOrganTargets())) this.applyGateDamage(hit);
        this.bileStrikeRequested = false;
        const phaseSpeedMultiplier = getCrusadePhase(activeTimeMs, this.performanceProfile.id).speedMultiplier;
        enemyAttacks.push(...this.updateEnemyProjectiles(delta, activeTimeMs));
        enemyAttacks.push(...this.updateAbilityZones(activeTimeMs));
        this.performAutoAttack();
        this.performDevour();
        this.performSecondMouth();
        this.abyssalPullWindow = this.session.synergies.has("abyssal-maw") ? this.mawBeneathGateRuntime.getPullTelegraphs(delta) : undefined;
        this.performTentacleAttack();
        this.performBeneathAllThings();
        this.performInfernalSpines();
        this.renderInfernalSpinesVfx();
        this.updateBrood(delta, activeTimeMs);
        const gabrielDamage = this.updateGabriel(delta);
        this.applyInfernalFire(delta, activeTimeMs);
        this.updateCorruptionOffense(delta, activeTimeMs);
        this.renderCorruptionOffense(activeTimeMs);
        this.renderCorruptionSpecialization(activeTimeMs);
        this.captureSynergyPoolPeaks();
        this.updateSynergies(delta, activeTimeMs);
        this.captureSynergyPoolPeaks();
        this.synergyPresentation?.update(activeTimeMs, this.session.synergies, this.scorchedChains, this.bastionFeast, this.doomSpores, this.getBroodTargets().map(target => ({
                ...target, ...this.chainsPresentation?.getTargetPosition(target.id),
            })),
            this.phaseModalQueue.next === undefined && activeTimeMs >= this.synergyNoticeAllowedAt, this.livingArtillery, this.hungerOfRuin,
            { x: this.leviathan.x, y: this.leviathan.y }, {
                maw: this.mawBeneathGateRuntime.getOrganPullTelegraph(0) ?? this.mawBeneathGateRuntime.getPullTelegraph(0),
                artillery: this.session.siegeLung.snapshot ? this.session.hellOrgans.position("artillery") : undefined,
            });
        this.updateHellfireMoat(delta);
        this.updateFlamesOfRetaliationBurn(delta);

        const gateAttackerLimit = getCrusadePressureLimits(
            activeTimeMs,
            this.performanceProfile.id,
        ).gateAttackers;
        const gateAttackers = assignGateAttackPoints(this.enemies.flatMap((enemy) => {
            if (enemy.hp <= 0) {
                return [];
            }
            const definition = enemyDefinitions[enemy.role];
            const objective = chooseEnemyObjective(enemy.role, enemy.image, this.leviathan, enemyBlockDistance, {
                leviathanInContact: enemy.role !== "longbowman"
                    || distanceBetween(enemy.image, this.leviathan) <= definition.leviathanContactRange!,
            });
            return objective === "gate"
                ? [{ id: enemy.id, role: enemy.role, position: { x: enemy.image.x, y: enemy.image.y } }]
                : [];
        }), gateBounds, gateAttackerLimit);
        this.telemetryGateAttackers = new Map(gateAttackers);

        const abilityStarts = this.prepareEnemyAbilityStarts(delta, activeTimeMs, gateAttackers);
        for (const enemy of this.enemies) {
            enemy.gateSlowRemainingMs = Math.max(0, enemy.gateSlowRemainingMs - delta);
            if (enemy.gateSlowRemainingMs === 0) {
                enemy.gateSlowMultiplier = 1;
            }
        }
        this.updateHellRoots(delta);
        this.updateInfernalArtillery(delta, gateAttackers);
        this.updateChainsOfDamnation(delta, gateAttackers);
        this.updateHellRoots(0);
        this.updateInfernalPulse(delta);
        this.updateDemonicBattlements(delta, gateAttackers);
        this.updateHellRoots(0);
        this.updateMawBeneathGate(delta);
        this.syncBrandOfRuinMarks();
        this.resolveBrandOfRuinExplosions(activeTimeMs);

        for (const enemy of this.enemies) {
            if (enemy.hp <= 0) {
                const deathPosition = { x: enemy.image.x, y: enemy.image.y };
                enemy.animator?.trigger("death", activeTimeMs);
                this.enemyActionVfx?.playDeath(
                    enemy.role,
                    deathPosition,
                    getEnemyDisplayWidth(enemy.role, false),
                );
                enemy.image.disableBody(true, true);
                pendingEnemyDeaths.push({ enemy, position: deathPosition });
                continue;
            }

            enemy.hitFlashMs = Math.max(0, enemy.hitFlashMs - delta);
            enemy.priestSupportBuffMs = Math.max(0, enemy.priestSupportBuffMs - delta);
            enemy.gabrielAuraBuffMs = Math.max(0, enemy.gabrielAuraBuffMs - delta);
            enemy.image.setTint(enemy.hitFlashMs > 0
                ? 0xffffff
                : enemy.priestSupportBuffMs > 0 || enemy.gabrielAuraBuffMs > 0
                    ? 0xffef8a
                : enemy.broodInfected
                    ? 0xcf3c68
                    : enemyDefinitions[enemy.role].tint);
            enemy.attackCooldownMs -= delta;
            const attacks = this.updateEnemy(
                enemy,
                delta,
                gateAttackers,
                activeTimeMs,
                phaseSpeedMultiplier,
                abilityStarts,
            );
            enemy.animator?.update(
                activeTimeMs,
                (enemy.image.body?.velocity.lengthSq() ?? 0) > 0.01,
                enemy.hitFlashMs > 0,
            );
            enemyAttacks.push(...attacks);
        }

        this.enemies = this.enemies.filter((enemy) => enemy.hp > 0);
        this.syncBroodVisuals(activeTimeMs);
        for (const { enemy, position } of pendingEnemyDeaths) {
            this.balanceTelemetry?.record("enemy-removed", activeTimeMs, {
                enemyId: enemy.id,
                role: enemy.role,
                plannedRole: enemy.plannedRole,
                phaseId: enemy.phaseId,
                groupKind: enemy.groupKind,
                reason: enemy.deathProvenance,
            });
            const resolution = this.session.recordSoulFurnaceDeath(
                enemy.id,
                distanceToGateOutline(position, gateBounds),
            );
            if (resolution.triggered) {
                if (resolution.healed > 0) {
                    this.recordObjectiveHealing("gate", "soul-furnace", resolution.healed, activeTimeMs);
                }
                this.renderSoulFurnaceDeath(position);
                this.advanceSoulFurnaceVisuals(0);
                if (this.developmentM51Smoke && !this.developmentM51SmokeReported) {
                    this.developmentM51SmokeReported = true;
                    console.info("[M51_SMOKE]", JSON.stringify({
                        event: "soul-furnace",
                        sourceId: resolution.sourceId,
                        soulWardHp: this.session.getSnapshot().gateFortifications.soulWardHp,
                        wispVisible: this.soulWispVisuals.some(({ image }) => image.visible),
                        wardVisible: this.soulWardVisual?.visible === true,
                    }));
                }
            }
        }
        const tickDamage = collectTickDamage(enemyAttacks);
        const bossDefeated = this.gabriel?.battle.snapshot.defeated ?? false;
        if (tickDamage.gate > 0) {
            this.emitAudioCue("gate-damage");
        }
        const pactDamage = getPactLeviathanDamage(tickDamage.leviathan, gabrielDamage, this.pactRunProfile);
        const pactLeviathanDamage = resolveTransformationLeviathanDamage(
            pactDamage.enemy,
            pactDamage.gabriel,
            activeTimeMs,
            this.transformationProtectionUntilMs,
        );
        const balancedLeviathanDamage = scaleIncomingDamage(
            pactLeviathanDamage,
            playtestBalanceProfile.incomingLeviathanDamageMultiplier,
        );
        const balancedGateDamage = scaleIncomingDamage(tickDamage.gate, playtestBalanceProfile.incomingGateDamageMultiplier);
        if (tickDamage.leviathan > 0 || tickDamage.gate > 0 || gabrielDamage > 0 || bossDefeated) {
            if (this.isGameplayValidation()) {
                this.scenarioLeviathanDamageReceived += balancedLeviathanDamage;
                this.scenarioGateDamageReceived += balancedGateDamage;
            }
            const beforeDamage = this.session.getSnapshot();
            const resolution = this.session.resolveCombatOutcome({
                leviathan: this.protectDevelopmentRun ? 0 : balancedLeviathanDamage,
                gate: this.protectDevelopmentRun ? 0 : balancedGateDamage,
            }, false);
            const afterDamage = this.session.getSnapshot();
            this.recordObjectiveDamage(enemyAttacks, gabrielDamage, beforeDamage, afterDamage);
            if (afterDamage.leviathanHp < beforeDamage.leviathanHp) {
                const nerve = this.session.hellOrgans.snapshot("nerve");
                if (afterDamage.leviathanHp > 0 && afterDamage.gateHp > 0 && this.hellRootsContext.mode !== "off" && !this.hellRootsContext.experiment)
                    this.session.revengeNerve.onDamage(beforeDamage.leviathanHp - afterDamage.leviathanHp,
                        afterDamage.gateFortifications.upgrades.flames_of_retaliation ?? 0, this.leviathan, nerve.position, nerve.available);
                this.leviathanAnimator?.trigger("hit", afterDamage.activeTimeMs);
                this.emitAudioCue("leviathan-hit");
                if (afterDamage.corruption.specialization === "crimson-dominion"
                    && afterDamage.corruption.stage !== "stain"
                    && afterDamage.corruption.stage !== "blood-soil"
                    && afterDamage.corruption.bonusState === "active") {
                    this.corruptionActionVfx?.play("crimson-shield", this.leviathan, 170);
                    this.emitAudioCue("corruption-impact");
                }
            }
            if (afterDamage.gateHp > 0 && (afterDamage.gateHp < beforeDamage.gateHp
                || afterDamage.gateFortifications.soulWardHp < beforeDamage.gateFortifications.soulWardHp)) {
                const rank = Math.max(1, ...Object.values(afterDamage.gateFortifications.upgrades));
                this.gateActionVfx?.react(this.gate, "hit");
                this.gateActionVfx?.play(
                    "gate-hit",
                    this.gate,
                    gateDisplaySize * 1.05,
                    rank,
                    afterDamage.gateFortifications.ascended,
                );
            }
            if (resolution.gateDamageAccepted && !hasRunEnded(this.session.getResult())) {
                const attackerIds = enemyAttacks.flatMap((attack) => attack.target === "gate"
                    && attack.attackerId !== undefined && scaleIncomingDamage(
                        attack.damage,
                        playtestBalanceProfile.incomingGateDamageMultiplier,
                    ) > 0 ? [attack.attackerId] : []);
                this.resolveFlamesOfRetaliation(attackerIds, activeTimeMs);
            }
        }
        if (this.pendingBastionPulse) {
            this.pendingBastionPulse = false;
            if (!hasRunEnded(this.session.getResult())) {
                const added = this.session.addBastionWard();
                this.session.synergies.counters.get("bastion-feast")!.wardAdded += added;
                this.synergyPresentation?.feastPulse(activeTimeMs, added);
            }
        }
        if (!hasRunEnded(this.session.getResult())) {
            if (corruptionGrew) {
                this.syncCorruptionState(
                    this.corruptionGrid.coverage,
                    this.getCorruptionBonusState(this.leviathan),
                );
                this.refreshCorruptionArtLayers();
            }
            flushPostCombatRewards(pendingEnemyDeaths, true, ({ enemy, position }) => {
                const resolution = this.broodDefeatResolver.resolve({
                    enemyId: enemy.id,
                    ...position,
                    soulsValue: enemy.soulsValue,
                    infected: enemy.broodInfected,
                    provenance: enemy.deathProvenance,
                    distanceFromLeviathan: Math.hypot(position.x - this.leviathan.x, position.y - this.leviathan.y),
                }, this.broodSystem, (point) => this.isBroodSuppressedAt(point, activeTimeMs));
                if (resolution === undefined) {
                    return;
                }
                const ritual = this.session.terrainEvents.state;
                const progressBefore = ritual?.progress;
                this.session.terrainEvents.recordDeath(enemy.id, position, this.leviathan, activeTimeMs);
                if (ritual && ritual.progress !== progressBefore) this.terrainPresentation?.feed(position, ritual.position, activeTimeMs);
                this.session.recordEnemyDefeated();
                const vessel = this.session.hellOrgans.snapshot("vessel");
                this.session.soulVessel.recordDeath(enemy.id, position,
                    this.session.getSnapshot().gateFortifications.upgrades.soul_furnace ?? 0, vessel.position,
                    this.hellRootsContext.mode !== "off" && !this.hellRootsContext.experiment && vessel.available);
                this.resolveEnemyCorruptionDeath(enemy, position, activeTimeMs);
                this.spawnSoul(position.x, position.y, resolution.soulsValue);
            });
            if (bossDefeated) {
                this.gabrielDefeatFinalizer.finalize(() => {
                    const gabriel = this.gabriel!;
                    this.session.recordEnemyDefeated();
                    this.addCorruption(gabriel.image, gabrielDefeatCorruptionRadius);
                    this.spawnSoul(gabriel.image.x, gabriel.image.y, gabrielSoulsValue);
                });
                this.session.defeatBoss();
            }
        }
        if (!hasRunEnded(this.session.getResult())) {
            const hpBeforeHealing = this.session.getSnapshot().leviathanHp;
            const deathHealing = this.pendingCrimsonDeathHealing;
            this.session.healLeviathan(deathHealing);
            const regeneration = this.session.applyCrimsonRegeneration(delta);
            const healed = this.session.getSnapshot().leviathanHp - hpBeforeHealing;
            if (healed > 0) {
                this.recordObjectiveHealing("leviathan", "crimson", healed, activeTimeMs);
                if (deathHealing > 0) {
                    this.corruptionActionVfx?.play("crimson-death-heal", this.leviathan, 180);
                    this.emitAudioCue("corruption-heal");
                } else if (regeneration > 0) {
                    this.corruptionActionVfx?.renderUnder("crimson-regeneration", this.leviathan, 135, 0.58);
                    this.emitAudioCue("corruption-active");
                }
            }
        }
        this.pendingCrimsonDeathHealing = 0;
        this.updateTerrainEvents();
        const gateHp = this.session.getSnapshot().gateHp;
        const offscreen = !this.cameras.main.worldView.contains(this.gate.x, this.gate.y);
        const direction = this.getGateWarningDirection().direction;
        const thresholds = getCrossedGateThresholds(this.previousGateHp, gateHp, this.session.getSnapshot().gateMaxHp);
        this.game.events.emit(gameEvents.gateWarning, {
            direction,
            offscreen,
            underAttack: tickDamage.gate > 0,
            ...(thresholds.length === 0 ? {} : { thresholds }),
        } satisfies GateWarningPayload);
        this.previousGateHp = gateHp;
        if (tickDamage.gate > 0 && offscreen) {
            this.cameras.main.shake(90, 0.0025);
        }
    }

    private updateHellfireMoat(deltaMs: number): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.hellfire_moat ?? 0;
        this.renderHellfireMoat(rank, gateFortifications.ascended);
        const targets = [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
            }]),
        ];
        const hits = this.hellfireMoatRuntime.advance(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            gateBounds,
            targets,
        );
        for (const hit of hits) {
            this.applyGateDamage(hit);
        }
    }

    private getOrganTargets(): OrganTarget[] {
        return [
            ...this.enemies.filter(enemy => enemy.hp > 0).map(enemy => ({ id: enemy.id, hp: enemy.hp,
                x: enemy.image.x, y: enemy.image.y, isElite: isEliteEnemyRole(enemy.role), isBoss: false })),
            ...(this.gabriel && !this.gabriel.battle.snapshot.defeated ? [{ id: 0, hp: this.gabriel.battle.snapshot.hp,
                x: this.gabriel.image.x, y: this.gabriel.image.y, isElite: false, isBoss: true }] : []),
        ];
    }

    private strikeBileBladder(): void {
        if (this.pauseReasons.isPaused || this.ended || hasRunEnded(this.session.getResult())
            || this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment) return;
        this.updateHellRoots(0);
        const organ = this.session.hellOrgans.snapshot("bile");
        if (this.session.bileBladder.strike(this.session.getSnapshot().gateFortifications.upgrades.hellfire_moat ?? 0,
            this.leviathan, organ.position, organ.available)) {
            this.showLeviathanBasicAttack(organ.position!);
        }
    }

    private strikeBrandingTongue(): void {
        if (this.pauseReasons.isPaused || this.ended || hasRunEnded(this.session.getResult())
            || this.hellRootsContext.mode === "off" || this.hellRootsContext.experiment) return;
        this.updateHellRoots(0);
        const organ = this.session.hellOrgans.snapshot("tongue");
        if (this.session.brandingTongue.strike(this.session.getSnapshot().gateFortifications.upgrades.brand_of_ruin ?? 0,
            this.leviathan, organ.position, organ.available, this.getOrganTargets()) && organ.position)
            this.showLeviathanBasicAttack(organ.position);
    }

    private updateInfernalArtillery(
        deltaMs: number,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
    ): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.infernal_artillery ?? 0;
        const targets = [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
                isGateAttacker: isGateAttackInRange(
                    gateAttackers,
                    enemy.id,
                    enemy.image,
                    getEnemyGateAttackRange(enemy.role),
                ),
                isElite: isEliteEnemyRole(enemy.role),
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
                isGateAttacker: false,
                isElite: false,
            }]),
        ];
        this.advanceInfernalArtilleryImpactVisuals(deltaMs);
        const organ = this.session.hellOrgans.snapshot("artillery");
        if (import.meta.env.DEV && this.organSmokeCross > 0 && organ.position) {
            this.organSmokeCross = Math.max(0, this.organSmokeCross - deltaMs);
            this.leviathan.setPosition(organ.position.x - 100 + 200 * (1 - this.organSmokeCross / 1000), organ.position.y);
        }
        const wasPrepared = this.session.siegeLung.snapshot !== undefined;
        this.session.siegeLung.advance(deltaMs, this.leviathan, organ.available ? organ.position : undefined);
        const preparation = this.session.siegeLung.snapshot;
        if (import.meta.env.DEV && this.organSmokeOutput && !wasPrepared && preparation)
            console.info("[ORGANS_SMOKE] prepared", JSON.stringify(preparation));
        const advance = this.infernalArtilleryRuntime.advance(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            gatePosition,
            targets,
            preparation && organ.position ? { origin: organ.position, direction: preparation.direction } : undefined,
        );
        if (advance.fired > 0) {
            if (import.meta.env.DEV && this.organSmokeOutput) console.info("[ORGANS_SMOKE] volley", JSON.stringify({
                gate: advance.fired - advance.organFired, organ: advance.organFired, prepared: preparation !== undefined }));
            if (preparation && advance.organFired > 0) {
                this.hellOrgansPresentation?.fired(this.session.getSnapshot().activeTimeMs, preparation.direction);
                this.session.siegeLung.consume();
            }
        }
        if (this.developmentM49Smoke && advance.fired > 0 && !this.developmentM49SmokeFiredReported) {
            this.developmentM49SmokeFiredReported = true;
            console.info("[M49_SMOKE]", JSON.stringify({ event: "fired", projectiles: advance.fired }));
        }
        if (advance.fired > 0) this.emitAudioCue("gate-execution");
        const now = this.session.getSnapshot().activeTimeMs;
        const artilleryCounter = this.session.synergies.has("living-artillery") ? this.session.synergies.counters.get("living-artillery") : undefined;
        for (const impact of [...advance.impacts].sort((a, b) => a.instanceId - b.instanceId)) {
            if (artilleryCounter !== undefined && !hasRunEnded(this.session.getResult())) this.livingArtillery.accept(impact, now,
                point => this.corruptionGrid.isCorrupted(point) && !this.isCorruptionSuppressedAt(point, now), artilleryCounter);
            this.showInfernalArtilleryImpact(impact);
            if (this.developmentM49Smoke && !this.developmentM49SmokeImpactReported) {
                this.developmentM49SmokeImpactReported = true;
                console.info("[M49_SMOKE]", JSON.stringify({
                    event: "impact",
                    radius: impact.radius,
                    hits: impact.hits.length,
                }));
            }
            for (const hit of impact.hits) {
                this.applyGateDamage(hit);
            }
        }
        this.renderInfernalArtilleryProjectiles(advance.projectiles);
    }

    private updateChainsOfDamnation(
        deltaMs: number,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
    ): void {
        this.chainsPresentation?.update(deltaMs);
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.chains_of_damnation ?? 0;
        const effects = this.chainsOfDamnationRuntime.advance(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            gateBounds,
            worldBounds,
            [
                ...this.enemies.map((enemy) => ({
                    id: enemy.id,
                    x: enemy.image.x,
                    y: enemy.image.y,
                    hp: enemy.hp,
                    collisionRadius: enemyDefinitions[enemy.role].collisionRadius,
                    isGateAttacker: isGateAttackInRange(
                        gateAttackers,
                        enemy.id,
                        enemy.image,
                        getEnemyGateAttackRange(enemy.role),
                    ),
                    isElite: isEliteEnemyRole(enemy.role),
                    isBoss: false,
                })),
                ...(this.gabriel === undefined ? [] : [{
                    id: 0,
                    x: this.gabriel.image.x,
                    y: this.gabriel.image.y,
                    hp: this.gabriel.battle.snapshot.hp,
                    collisionRadius: gabrielRadius,
                    isGateAttacker: false,
                    isElite: false,
                    isBoss: true,
                }]),
            ],
        );
        for (const effect of effects) {
            const target = this.enemies.find(enemy => enemy.id === effect.targetId);
            const start = target === undefined ? effect.to : { x: target.image.x, y: target.image.y };
            this.applyGateDamage(effect.hit);
            this.applyChainsOfDamnationControl(effect);
            this.chainsPresentation?.play(effect, start, this.scorchedChains.burns.has(effect.targetId));
            if (this.proceduralArt) {
                this.attackGraphics.lineStyle(7, 0xc7a36a, 0.9)
                    .lineBetween(effect.from.x, effect.from.y, effect.to.x, effect.to.y);
            }
        }
        if (effects.length > 0) this.emitAudioCue("gate-execution");
        if (this.developmentM50Smoke && effects.length > 0 && !this.developmentM50SmokeReported) {
            this.developmentM50SmokeReported = true;
            console.info("[M50_SMOKE]", JSON.stringify({
                event: "chains",
                targets: effects.length,
                pulled: effects.filter(({ pullDistance }) => pullDistance > 0).length,
                damage: effects.map(({ hit }) => hit.damage),
            }));
        }
    }

    private updateFlamesOfRetaliationBurn(deltaMs: number): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.flames_of_retaliation ?? 0;
        const hits = this.flamesOfRetaliationRuntime.advanceBurn(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            this.getFlamesOfRetaliationTargets(),
        );
        for (const hit of hits) {
            this.applyGateDamage(hit);
        }
    }

    private updateInfernalPulse(deltaMs: number): void {
        if (this.ended || hasRunEnded(this.session.getResult())) return;
        const route = this.hellRootsRuntime?.getSnapshot();
        const obstacle = this.terrainObstacle.body as Phaser.Physics.Arcade.StaticBody;
        const emission = route?.emitter === "organ" && route.organ !== undefined
            ? { origin: route.organ, obstacles: obstacle.enable
                ? [{ x: obstacle.center.x, y: obstacle.center.y, width: obstacle.width, height: obstacle.height }] : [] }
            : undefined;
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.infernal_pulse ?? 0;
        const previousCooldownMs = this.infernalPulseRuntime.getCooldownRemainingMs();
        const burst = this.infernalPulseRuntime.advance(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            gateBounds,
            worldBounds,
            [
                ...this.enemies.map((enemy) => ({
                    id: enemy.id,
                    x: enemy.image.x,
                    y: enemy.image.y,
                    hp: enemy.hp,
                    collisionRadius: enemyDefinitions[enemy.role].collisionRadius,
                    isElite: isEliteEnemyRole(enemy.role),
                    isBoss: false,
                })),
                ...(this.gabriel === undefined ? [] : [{
                    id: 0,
                    x: this.gabriel.image.x,
                    y: this.gabriel.image.y,
                    hp: this.gabriel.battle.snapshot.hp,
                    collisionRadius: gabrielRadius,
                    isElite: false,
                    isBoss: true,
                }]),
            ],
            emission,
        );
        if (burst === undefined) {
            if (rank > 0 && this.hellRootsTelemetry && this.infernalPulseRuntime.getCooldownRemainingMs() === 0)
                this.hellRootsReadyMs[route?.emitter ?? "gate"] += Math.max(0, deltaMs - previousCooldownMs);
            return;
        }
        const now = this.session.getSnapshot().activeTimeMs;
        this.hellRootsTelemetry?.cast(now, burst.castId, burst.emitterId, rank, gateFortifications.ascended, burst.effects.length);
        let damage = 0; let hits = 0; let kills = 0; let knockedBack = 0;
        for (const effect of burst.effects) {
            const hp = (): number => effect.targetId === 0 ? this.gabriel?.battle.snapshot.hp ?? 0
                : this.enemies.find(enemy => enemy.id === effect.targetId)?.hp ?? 0;
            const before = hp();
            const knockbacks = this.infernalPulseRuntime.getEnemiesKnockedBack();
            this.applyGateDamage(effect.hit);
            this.applyInfernalPulseKnockback(effect);
            const applied = Math.max(0, before - hp());
            damage += applied; if (applied > 0) hits++;
            if (before > 0 && hp() <= 0) kills++;
            knockedBack += this.infernalPulseRuntime.getEnemiesKnockedBack() - knockbacks;
        }
        this.hellRootsTelemetry?.record("pulse_resolved", now, { castId: burst.castId, emitterId: burst.emitterId,
            hits, damage, knockedBack, kills });
        this.pulseOrigin = burst.emitterId === "organ" ? burst.origin : undefined;
        this.showInfernalPulse(burst.radius);
        this.emitAudioCue("gate-execution");
        if (this.developmentM53Smoke && !this.developmentM53SmokeReported) {
            this.developmentM53SmokeReported = true;
            console.info("[M53_SMOKE]", JSON.stringify({
                event: "pulse",
                sourceId: burst.effects[0]?.hit.sourceId,
                targets: burst.effects.length,
                damage: burst.effects.map(({ hit }) => hit.damage),
                knockedBack: burst.effects.filter(({ knockbackDistance }) => knockbackDistance > 0).length,
                ringVisible: (this.infernalPulseVisual?.remainingMs ?? 0) > 0,
            }));
        }
    }

    private updateDemonicBattlements(
        deltaMs: number,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
    ): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.demonic_battlements ?? 0;
        const targets = [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
                collisionRadius: enemyDefinitions[enemy.role].collisionRadius,
                isGateAttacker: isGateAttackInRange(
                    gateAttackers,
                    enemy.id,
                    enemy.image,
                    getEnemyGateAttackRange(enemy.role),
                ),
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
                collisionRadius: gabrielRadius,
                isGateAttacker: false,
            }]),
        ];
        const advance = this.demonicBattlementsRuntime.advance(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            gateBounds,
            targets,
        );
        if (advance.fired > 0) this.emitAudioCue("gate-execution");
        this.renderHellwatchers(advance.guardians, targets);
        this.renderHellwatcherBolts(advance.bolts);
        for (const impact of advance.impacts) {
            for (const hit of impact.hits) {
                this.applyGateDamage(hit);
            }
            if (impact.radius > 0 && this.gateActionVfx !== undefined) {
                this.gateActionVfx.play(
                    "demonic-battlements",
                    impact,
                    impact.radius * 2,
                    rank,
                    gateFortifications.ascended,
                );
            } else if (impact.radius > 0) {
                this.attackGraphics.fillStyle(0xff6b1a, 0.24).fillCircle(impact.x, impact.y, impact.radius);
                this.attackGraphics.lineStyle(3, 0xffc65a, 0.68).strokeCircle(impact.x, impact.y, impact.radius);
            }
        }
        if (this.developmentM54Smoke && advance.impacts.length > 0 && !this.developmentM54SmokeReported) {
            this.developmentM54SmokeReported = true;
            console.info("[M54_SMOKE]", JSON.stringify({
                event: "battlements",
                sourceId: advance.impacts[0]?.hits[0]?.sourceId,
                guardians: advance.guardians.length,
                targets: advance.guardians.map(({ targetId }) => targetId),
                hits: advance.impacts.flatMap(({ hits }) => hits.map(({ damage, kind }) => ({ damage, kind }))),
                rasterVisible: this.hellwatcherVisuals.every(({ visible }) => visible),
            }));
        }
    }

    private updateMawBeneathGate(deltaMs: number): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.maw_beneath_gate ?? 0;
        const suctionTelegraph = this.mawBeneathGateRuntime.getOrganPullTelegraph(0);
        if (suctionTelegraph && rank > 0) {
            const targets = this.enemies.map(enemy => ({ id: enemy.id, x: enemy.image.x, y: enemy.image.y,
                hp: enemy.hp, targetClass: getMawTargetClass(enemy.role) }));
            for (const suction of this.mawBeneathGateRuntime.getOrganSuction(deltaMs, targets)) {
                const enemy = this.enemies.find(candidate => candidate.id === suction.id)!;
                const from = { x: enemy.image.x, y: enemy.image.y };
                const pull = redirectAbyssalPull({ targetId: enemy.id, targetClass: "regular", damage: 0,
                    strikeCount: 1, pull: { x: suction.distance, y: 0 } }, from, suctionTelegraph,
                    gateBounds, worldBounds, enemy.image.body?.halfWidth ?? 12);
                if (pull) enemy.image.setPosition(from.x + pull.x, from.y + pull.y);
            }
        }
        const targets = [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
                targetClass: getMawTargetClass(enemy.role),
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
                targetClass: resolveTargetClass("gabriel"),
            }]),
        ];
        const advance = this.mawBeneathGateRuntime.advance(
            deltaMs,
            true,
            rank,
            gateFortifications.ascended,
            gateBounds,
            targets,
            this.session.hellOrgans.snapshot("maw").available ? this.session.hellOrgans.position("maw") : undefined,
        );
        this.renderMawTelegraph(advance.telegraph);
        this.applyMawTar(advance.tar, deltaMs);
        this.applyMawTar(advance.organ.tar, deltaMs, true);
        for (const emission of [advance, advance.organ]) {
            if (emission.closure === undefined) continue;
            this.resolveMawClosure(emission.closure, emission.tar);
        }
    }

    private resolveMawClosure(closure: MawBeneathGateClosure, tar: MawBeneathGateTar | undefined): void {
        if (import.meta.env.DEV && this.organSmokeOutput)
            console.info("[ORGANS_SMOKE] closure", JSON.stringify({ emitter: closure.emitterId, devoured: closure.devouredTargetIds.length }));

        let devoured = 0;
        for (const targetId of closure.devouredTargetIds) {
            if (this.applyGateDevour(targetId)) {
                devoured += 1;
            }
        }
        this.mawBeneathGateRuntime.recordDevours(devoured);
        for (const hit of closure.hits) {
            this.applyGateDamage(hit);
        }
        this.showMawClosure(closure);
        this.emitAudioCue("gate-execution");
        if (this.developmentM55Smoke && !this.developmentM55SmokeReported) {
            this.developmentM55SmokeReported = true;
            console.info("[M55_SMOKE]", JSON.stringify({
                event: "maw",
                sourceId: "gate_maw",
                devoured,
                hits: closure.hits.map(({ damage, kind }) => ({ damage, kind })),
                tarActive: tar !== undefined,
                preparationTelegraphSuppressed: this.mawTelegraphVisual !== undefined,
                openRasterVisible: this.mawOpenVisual?.image.visible === true,
            }));
        }
    }

    private applyGateDevour(targetId: number): boolean {
        const enemy = this.enemies.find((candidate) => candidate.id === targetId && candidate.hp > 0);
        if (enemy === undefined || getMawTargetClass(enemy.role) !== "regular") {
            return false;
        }
        const resolution = this.gateRunSummaryState.damage.apply(
            enemy.hp,
            createMawDevourHit(targetId, enemy.hp),
            () => 0,
        );
        this.recordOutgoingDamage(enemy.id, "gate_maw", enemy.hp, resolution.hp);
        enemy.hp = resolution.hp;
        enemy.hitFlashMs = Math.max(enemy.hitFlashMs, 180);
        if (resolution.killed) {
            enemy.deathProvenance = "gateMaw";
        }
        return resolution.killed;
    }

    private applyMawTar(tar: MawBeneathGateTar | undefined, deltaMs: number, organ = false): void {
        if (tar === undefined) {
            return;
        }
        for (const enemy of this.enemies) {
            const speedMultiplier = getMawTarSpeedMultiplier(tar, {
                x: enemy.image.x,
                y: enemy.image.y,
                targetClass: getMawTargetClass(enemy.role),
            });
            if (speedMultiplier >= 1) {
                continue;
            }
            enemy.gateSlowMultiplier = Math.min(enemy.gateSlowMultiplier, speedMultiplier);
            enemy.gateSlowRemainingMs = Math.max(enemy.gateSlowRemainingMs, Math.max(1, deltaMs + 1));
        }
        if (organ) return;
        if (this.mawTelegraphVisual !== undefined) {
            this.mawTelegraphVisual.image
                .setPosition(tar.x, tar.y)
                .setDisplaySize(tar.radius * 2.1, tar.radius * 2.1)
                .setAlpha(0.34)
                .setVisible(true);
        } else {
            this.attackGraphics.fillStyle(0x2b0908, 0.34).fillCircle(tar.x, tar.y, tar.radius);
            this.attackGraphics.lineStyle(3, 0x8f2b16, 0.7).strokeCircle(tar.x, tar.y, tar.radius);
        }
    }

    private renderMawTelegraph(telegraph: MawBeneathGateAdvance["telegraph"]): void {
        const visual = this.mawTelegraphVisual;
        if (telegraph?.emitterId === "organ") { visual?.image.setVisible(false); return; }
        if (telegraph === undefined) {
            visual?.image.setVisible(false);
            return;
        }
        const progress = 1 - telegraph.remainingMs / telegraph.durationMs;
        if (visual !== undefined) {
            visual.remainingMs = telegraph.remainingMs;
            visual.durationMs = telegraph.durationMs;
            this.gateActionVfx?.renderMawPreparation(telegraph, telegraph.radius, progress);
            visual.image.setVisible(false);
            return;
        }
        this.attackGraphics.fillStyle(0x5e170e, 0.16 + progress * 0.18).fillCircle(
            telegraph.x,
            telegraph.y,
            telegraph.radius,
        );
        this.attackGraphics.lineStyle(4, 0xff5d28, 0.62 + progress * 0.3).strokeCircle(
            telegraph.x,
            telegraph.y,
            telegraph.radius,
        );
    }

    private showMawClosure(closure: MawBeneathGateClosure): void {
        if (closure.emitterId === "organ") {
            this.hellOrgansPresentation?.closed(this.session.getSnapshot().activeTimeMs);
            return;
        }
        if (this.gateActionVfx !== undefined) {
            const gate = this.session.getSnapshot().gateFortifications;
            this.gateActionVfx.play("maw-closure", closure, closure.radius * 3,
                gate.upgrades.maw_beneath_gate ?? 1, gate.ascended);
            return;
        }
        const visual = this.mawOpenVisual;
        if (visual !== undefined) {
            visual.remainingMs = mawOpenVfxDurationMs;
            visual.durationMs = mawOpenVfxDurationMs;
            visual.image
                .setPosition(closure.x, closure.y)
                .setDisplaySize(closure.radius * 2.15, closure.radius * 2.15)
                .setAlpha(1)
                .setVisible(true);
            return;
        }
        this.attackGraphics.fillStyle(0x180404, 0.82).fillCircle(closure.x, closure.y, closure.radius);
        this.attackGraphics.lineStyle(7, 0xff6a22, 0.92).strokeCircle(closure.x, closure.y, closure.radius);
    }

    private advanceMawVisuals(deltaMs: number): void {
        const visual = this.mawOpenVisual;
        if (visual === undefined || visual.remainingMs <= 0) {
            return;
        }
        visual.remainingMs = Math.max(0, visual.remainingMs - deltaMs);
        if (visual.remainingMs === 0) {
            visual.image.setVisible(false);
            return;
        }
        const progress = 1 - visual.remainingMs / visual.durationMs;
        visual.image.setAlpha(1 - progress * 0.35);
    }

    private applyInfernalPulseKnockback(effect: InfernalPulseEffect): void {
        if (effect.targetId === 0 || effect.knockbackDistance <= 0) {
            return;
        }
        const enemy = this.enemies.find((candidate) => candidate.id === effect.targetId && candidate.hp > 0);
        if (enemy === undefined) {
            return;
        }
        enemy.image.setPosition(effect.to.x, effect.to.y);
        enemy.image.body?.updateFromGameObject();
        this.infernalPulseRuntime.recordKnockback();
    }

    private showInfernalPulse(range: number): void {
        if (this.infernalPulseVisual === undefined) {
            return;
        }
        this.infernalPulseVisual.remainingMs = infernalPulseVfxDurationMs;
        this.infernalPulseVisual.range = range;
        this.infernalPulseVisual.image
            ?.setPosition(this.pulseOrigin?.x ?? gatePosition.x, this.pulseOrigin?.y ?? gatePosition.y)
            .setDisplaySize(120, 120)
            .setAlpha(0.35)
            .setVisible(true);
    }

    private advanceInfernalPulseVisual(deltaMs: number): void {
        const visual = this.infernalPulseVisual;
        if (visual === undefined) {
            return;
        }
        visual.remainingMs = Math.max(0, visual.remainingMs - Math.max(0, deltaMs));
        if (visual.remainingMs <= 0) {
            visual.image?.setVisible(false);
            return;
        }
        const progress = 1 - visual.remainingMs / infernalPulseVfxDurationMs;
        const visualState = getInfernalPulseVisualState(progress);
        if (this.pulseOrigin !== undefined) {
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                || import.meta.env.DEV && new URLSearchParams(window.location.search).get("hellRootsReducedMotion") === "1";
            const radius = visual.range * (reducedMotion ? 1 : visualState.expansionProgress);
            visual.image?.setDisplaySize(radius * 2, radius * 2).setAlpha(visualState.alpha);
            this.groundAuraGraphics.lineStyle(6, 0xffb13b, visualState.alpha)
                .strokeCircle(this.pulseOrigin.x, this.pulseOrigin.y, radius);
            return;
        }
        const geometry = getInfernalPulseVisualGeometry(gateBounds, visual.range, visualState.expansionProgress);
        if (visual.image !== undefined) {
            visual.image
                .setDisplaySize(geometry.width, geometry.height)
                .setAlpha(visualState.alpha);
        }
        this.groundAuraGraphics
            .lineStyle(18, 0xb51f0f, visualState.alpha * 0.72)
            .strokeRoundedRect(geometry.x, geometry.y, geometry.width, geometry.height, geometry.cornerRadius)
            .lineStyle(6, 0xffb13b, visualState.alpha)
            .strokeRoundedRect(geometry.x, geometry.y, geometry.width, geometry.height, geometry.cornerRadius);
    }

    private resolveFlamesOfRetaliation(attackerIds: readonly number[], activeTimeMs: number): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.flames_of_retaliation ?? 0;
        const bursts = this.flamesOfRetaliationRuntime.resolveApprovedGateHits(
            attackerIds,
            activeTimeMs,
            rank,
            gateFortifications.ascended,
            this.getFlamesOfRetaliationTargets(),
        );
        for (const burst of bursts) {
            this.emitAudioCue("gate-execution");
            for (const hit of burst.hits) {
                this.applyGateDamage(hit);
            }
            this.showRetaliationBurst(burst);
            if (this.developmentM52Smoke && !this.developmentM52SmokeReported) {
                this.developmentM52SmokeReported = true;
                console.info("[M52_SMOKE]", JSON.stringify({
                    event: "retaliation",
                    attackerId: burst.attackerId,
                    sourceId: burst.hits[0]?.sourceId,
                    damage: burst.hits.map((hit) => hit.damage),
                    burstVisible: this.retaliationBurstVisuals.some(({ image }) => image.visible),
                }));
            }
        }
    }

    private getFlamesOfRetaliationTargets(): readonly FlamesOfRetaliationTarget[] {
        return [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
            }]),
        ];
    }

    private showRetaliationBurst(burst: FlamesOfRetaliationBurst): void {
        if (this.gateActionVfx !== undefined) {
            const gate = this.session.getSnapshot().gateFortifications;
            this.gateActionVfx.play("flames-of-retaliation", burst, Math.max(110, burst.splashRadius * 2.6),
                gate.upgrades.flames_of_retaliation ?? 1, gate.ascended);
            return;
        }
        const diameter = Math.max(88, burst.splashRadius * 2);
        const visual = this.retaliationBurstVisuals.find((candidate) => candidate.remainingMs <= 0);
        if (visual !== undefined) {
            visual.remainingMs = retaliationBurstVfxDurationMs;
            visual.diameter = diameter;
            visual.image.setPosition(burst.x, burst.y)
                .setDisplaySize(diameter * 0.45, diameter * 0.45)
                .setAlpha(0.92)
                .setVisible(true);
        } else if (this.proceduralArt) {
            this.attackGraphics.fillStyle(0xff4a18, 0.35).fillCircle(burst.x, burst.y, diameter / 2);
        }
    }

    private advanceRetaliationBurstVisuals(deltaMs: number): void {
        for (const visual of this.retaliationBurstVisuals) {
            visual.remainingMs = Math.max(0, visual.remainingMs - deltaMs);
            if (visual.remainingMs <= 0) {
                visual.image.setVisible(false);
                continue;
            }
            const progress = 1 - visual.remainingMs / retaliationBurstVfxDurationMs;
            const size = visual.diameter * (0.45 + progress * 0.75);
            visual.image.setDisplaySize(size, size).setAlpha(0.92 * (1 - progress));
        }
    }

    private applyChainsOfDamnationControl(effect: ChainsOfDamnationEffect): void {
        if (effect.targetId === 0) {
            return;
        }
        const enemy = this.enemies.find((candidate) => candidate.id === effect.targetId && candidate.hp > 0);
        if (enemy === undefined) {
            return;
        }
        if (effect.pullDistance > 0) {
            const previous = { x: enemy.image.x, y: enemy.image.y };
            enemy.image.setPosition(effect.to.x, effect.to.y);
            const counter = this.session.synergies.enabled ? this.session.synergies.counters.get("scorched-chains") : undefined;
            const gate = this.session.getSnapshot().gateFortifications;
            const moatRank = gate.upgrades.hellfire_moat ?? 0;
            if (counter !== undefined && moatRank !== 0) {
                const now = this.session.getSnapshot().activeTimeMs;
                if (this.scorchedChains.ignite({ id: enemy.id, hp: enemy.hp, x: enemy.image.x, y: enemy.image.y }, previous,
                    now, gateBounds, getHellfireMoatProfile(moatRank, gate.ascended).radius, counter)) {
                    this.synergyPresentation?.ignite(enemy.id, now);
                    this.emitAudioCue("synergy-ignite");
                }
            }
            enemy.image.body?.updateFromGameObject();
            this.chainsOfDamnationRuntime.recordPull();
        }
        if (effect.slowDurationMs > 0) {
            const slow = refreshChainsSlow({
                speedMultiplier: enemy.gateSlowMultiplier,
                remainingMs: enemy.gateSlowRemainingMs,
            }, effect.speedMultiplier, effect.slowDurationMs);
            enemy.gateSlowMultiplier = slow.speedMultiplier;
            enemy.gateSlowRemainingMs = slow.remainingMs;
        }
    }

    private renderSoulFurnaceDeath(position: { readonly x: number; readonly y: number }): void {
        const visual = this.soulWispVisuals.find((candidate) => candidate.remainingMs <= 0)
            ?? (this.soulWispVisuals.length === 0 ? undefined
                : this.soulWispVisuals.reduce((oldest, candidate) => candidate.remainingMs < oldest.remainingMs
                    ? candidate : oldest));
        if (visual === undefined) {
            return;
        }
        visual.from = { x: position.x, y: position.y };
        visual.remainingMs = soulWispVfxDurationMs;
        visual.image
            .setPosition(position.x, position.y)
            .setAlpha(1)
            .setScale(0.2)
            .setVisible(true);
        const snapshot = this.session.getSnapshot().gateFortifications;
        this.gateActionVfx?.play(
            "soul-furnace",
            position,
            92,
            snapshot.upgrades.soul_furnace ?? 1,
            snapshot.ascended,
        );
        this.emitAudioCue("gate-sustain");
    }

    private advanceSoulFurnaceVisuals(deltaMs: number): void {
        const snapshot = this.session.getSnapshot();
        const wardHp = snapshot.gateFortifications.soulWardHp;
        const wardCap = snapshot.gateFortifications.soulWardMaxHp;
        const wardRatio = wardCap > 0 ? Math.min(1, wardHp / wardCap) : 0;
        if (this.soulWardVisual !== undefined) {
            const rank = snapshot.gateFortifications.upgrades.soul_furnace ?? 1;
            const pulse = 1 + Math.sin(snapshot.activeTimeMs / 220) * (0.01 + rank * 0.006);
            this.soulWardVisual
                .setDisplaySize(390 * pulse, 390 * pulse)
                .setAlpha(0.32 + wardRatio * 0.58)
                .setVisible(wardHp > 0);
        } else if (wardHp > 0) {
            this.attackGraphics.lineStyle(8, 0x6df5ff, 0.35 + wardRatio * 0.45)
                .strokeCircle(gatePosition.x, gatePosition.y, 194);
        }

        const safeDeltaMs = Number.isFinite(deltaMs) ? Math.max(0, deltaMs) : 0;
        for (const visual of this.soulWispVisuals) {
            visual.remainingMs = Math.max(0, visual.remainingMs - safeDeltaMs);
            const visible = visual.remainingMs > 0;
            visual.image.setVisible(visible);
            if (!visible) {
                continue;
            }
            const progress = 1 - visual.remainingMs / soulWispVfxDurationMs;
            visual.image
                .setPosition(
                    Phaser.Math.Linear(visual.from.x, gatePosition.x, progress),
                    Phaser.Math.Linear(visual.from.y, gatePosition.y, progress),
                )
                .setScale(0.2 + Math.sin(progress * Math.PI) * 0.18)
                .setAlpha(1 - progress * 0.65);
        }
    }

    private updateSynergies(deltaMs: number, now: number): void {
        if (hasRunEnded(this.session.getResult())) return;
        this.session.bastionStatus = this.session.synergies.has("bastion-feast") ? { charges: this.bastionFeast.charges, preparing: this.bastionFeast.preparingAt !== undefined, cooldownMs: Math.max(0, this.bastionFeast.cooldownUntil - now) } : undefined;
        const targets = this.getBroodTargets();
        this.hungerOfRuin.prune(now, targets);
        if (!this.session.synergies.enabled) return;
        const chains = this.session.synergies.counters.get("scorched-chains");
        if (chains !== undefined) for (const hit of this.scorchedChains.advance(now, targets, chains)) this.applySynergyHit(hit);
        const feast = this.session.synergies.counters.get("bastion-feast");
        if (feast !== undefined) {
            const hits = this.bastionFeast.advance(now, gateBounds, this.getBroodTargets());
            if (hits !== undefined) {
                feast.firstTriggerAtMs ??= now;
                feast.triggers += 1;
                this.pendingBastionPulse = true;
                this.synergyPresentation?.feastPulse(now, 0);
                this.emitAudioCue("synergy-pulse");
                for (const hit of hits) this.applySynergyHit(hit);
            }
        }
        const artillery = this.session.synergies.counters.get("living-artillery");
        if (artillery !== undefined) {
            const result = this.livingArtillery.advance(now, deltaMs, this.getBroodTargets(),
                point => this.corruptionGrid.isCorrupted(point) && !this.isCorruptionSuppressedAt(point, now),
                point => this.isExorcismActiveAt(point, now), gateBounds, worldBounds, artillery);
            for (const hit of result.hits) this.applySynergyHit(hit);
            this.synergyPresentation?.artilleryEvents(result, now);
            if (result.hatched.length > 0 || result.hits.length > 0) this.emitAudioCue("synergy-defender");
        }
        const spores = this.session.synergies.counters.get("doom-spores");
        if (spores !== undefined) {
            const result = this.doomSpores.advance(now, deltaMs, this.getBroodTargets(),
                (point) => this.corruptionGrid.isCorrupted(point) && !this.isCorruptionSuppressedAt(point, now),
                (point) => this.isExorcismActiveAt(point, now), gateBounds, worldBounds, spores);
            for (const hit of result.hits) this.applySynergyHit(hit);
            this.synergyPresentation?.sporeEvents(result, now);
            if (result.hatched.length > 0) this.emitAudioCue("synergy-hatch");
            if (result.bursts.length > 0) this.emitAudioCue("synergy-burst");
        }
    }

    private applySynergyHit(hit: SynergyHit): void {
        if (!this.session.synergies.enabled) return;
        if (hasRunEnded(this.session.getResult())) return;
        const counter = this.session.synergies.counters.get(hit.source);
        if (counter === undefined) return;
        if (hit.targetId === 0) {
            const before = this.gabriel?.battle.snapshot.hp ?? 0;
            if (before <= 0) return;
            this.damageGabriel(this.resolveBrandDamage(this.gabriel!.image, hit.damage,
                (hit.source === "doom-spores" || hit.source === "living-artillery") ? BrandDamageSource.LeviathanAutonomous : BrandDamageSource.GateUpgrade, undefined, true), false, undefined, "gate");
            const after = this.gabriel?.battle.snapshot.hp ?? 0;
            counter.damage += Math.max(0, before - after);
            this.recordOutgoingDamage(0, hit.source, before, after);
            return;
        }
        const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId && candidate.hp > 0);
        if (enemy === undefined) return;
        const before = enemy.hp;
        enemy.hp = applyEnemyDamage(enemy.role, enemy.hp, this.resolveBrandDamage(enemy.image, hit.damage,
            (hit.source === "doom-spores" || hit.source === "living-artillery") ? BrandDamageSource.LeviathanAutonomous : BrandDamageSource.GateUpgrade));
        counter.damage += before - enemy.hp;
        this.recordOutgoingDamage(enemy.id, hit.source, before, enemy.hp);
        enemy.hitFlashMs = Math.max(enemy.hitFlashMs, 100);
        if (enemy.hp <= 0) enemy.deathProvenance = hit.source;
    }

    private applyGateDamage(
        hit: GateDamageHit & Partial<Pick<
            HellfireMoatHit | InfernalArtilleryHit | ChainsOfDamnationHit | FlamesOfRetaliationHit | InfernalPulseHit
                | DemonicBattlementsHit | MawBeneathGateHit,
            "kind"
        >>,
    ): void {
        const bileTarget = hit.targetId === 0 ? this.gabriel?.image : this.enemies.find(enemy => enemy.id === hit.targetId)?.image;
        if (bileTarget) hit = { ...hit, damage: this.session.bileBladder.amplifyFire(
            { id: hit.targetId, x: bileTarget.x, y: bileTarget.y, hp: 1 }, hit.damage, hit.sourceId) };
        if (hit.targetId === 0) {
            const gabriel = this.gabriel;
            if (gabriel === undefined || gabriel.battle.snapshot.defeated) {
                return;
            }
            const amplifiedDamage = this.resolveBrandDamage(
                gabriel.image,
                hit.damage,
                BrandDamageSource.GateUpgrade,
                hit.sourceId,
                true,
            );
            const currentHp = gabriel.battle.snapshot.hp;
            const baseDamageDealt = Math.min(
                currentHp,
                Math.max(0, hit.damage) * getBossDamageSourceScalar(BrandDamageSource.GateUpgrade),
            );
            const amplifiedHit = this.hungerBase.has(0) ? { ...hit, damage: amplifiedDamage, externalBonusDamage: Math.max(0, Math.min(currentHp, amplifiedDamage) - baseDamageDealt) } : withBrandOfRuinAttribution(
                hit,
                amplifiedDamage,
                baseDamageDealt,
                Math.min(currentHp, amplifiedDamage),
            );
            const resolution = this.gateRunSummaryState.damage.apply(currentHp, amplifiedHit, (hp, damage) => {
                this.damageGabriel(damage, false, undefined, "gate");
                return this.gabriel?.battle.snapshot.hp ?? hp;
            });
            this.recordOutgoingDamage(0, hit.sourceId, currentHp, resolution.hp);
            this.renderGateDamageHit(gabriel.image, hit.kind);
            if (resolution.damageDealt > 0) this.playGateDamagePresentation(hit.sourceId, gabriel.image);
            return;
        }

        const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
        if (enemy === undefined || enemy.hp <= 0) {
            return;
        }
        const amplifiedDamage = this.resolveBrandDamage(
            enemy.image,
            hit.damage,
            BrandDamageSource.GateUpgrade,
            hit.sourceId,
        );
        const hpWithoutBrand = applyEnemyDamage(enemy.role, enemy.hp, hit.damage);
        const hpWithBrand = applyEnemyDamage(enemy.role, enemy.hp, amplifiedDamage);
        const resolution = this.gateRunSummaryState.damage.apply(
            enemy.hp,
            this.hungerBase.has(enemy.id) ? { ...hit, damage: amplifiedDamage, externalBonusDamage: Math.max(0, hpWithoutBrand - hpWithBrand) } : withBrandOfRuinAttribution(
                hit,
                amplifiedDamage,
                enemy.hp - hpWithoutBrand,
                enemy.hp - hpWithBrand,
            ),
            (hp, damage) => applyEnemyDamage(enemy.role, hp, damage),
        );
        this.recordOutgoingDamage(enemy.id, hit.sourceId, enemy.hp, resolution.hp);
        enemy.hp = resolution.hp;
        enemy.hitFlashMs = Math.max(enemy.hitFlashMs, hit.kind === "burn" ? 100 : 150);
        if (resolution.killed) {
            enemy.deathProvenance = hit.sourceId === "gate_artillery"
                ? "gateArtillery"
                : hit.sourceId === "gate_chains" ? "gateChains"
                    : hit.sourceId === "gate_retaliation" ? "gateRetaliation"
                        : hit.sourceId === "gate_pulse" ? "gatePulse"
                            : hit.sourceId === "gate_battlements" ? "gateBattlements"
                                : hit.sourceId === "gate_maw" ? "gateMaw"
                                    : hit.sourceId === "gate_brand_explosion" ? "gateBrandExplosion" : "gateMoat";
        }
        this.renderGateDamageHit(enemy.image, hit.kind);
        if (resolution.damageDealt > 0) this.playGateDamagePresentation(hit.sourceId, enemy.image);
    }

    private resolveBrandDamage(
        target: { readonly x: number; readonly y: number },
        damage: number,
        source: BrandDamageSource,
        sourceId?: GateDamageSourceId,
        boss = false,
        ignoresArmor = false,
    ): number {
        const targetId = boss ? 0 : this.damageTargetIds.get(target);
        const transferredMark = targetId !== undefined && this.hasTransferredBrand(targetId, target);
        const organMark = targetId !== undefined && this.session.brandingTongue.has(targetId);
        if (targetId !== undefined) {
            this.hungerBase.delete(targetId);
            if (transferredMark && isBrandOfRuinEligibleSource(source, sourceId)) this.hungerBase.set(targetId,
                { damage: damage * (boss ? getBossDamageSourceScalar(source) : 1), ignoresArmor });
        }
        return resolveBrandOfRuinDamage(
            this.session.getSnapshot().gateFortifications.upgrades.brand_of_ruin ?? 0,
            gateBounds,
            target,
            {
                damage,
                source,
                transferredMark: transferredMark || organMark,
                ...(sourceId === undefined ? {} : { sourceId }),
                ...(boss ? { bossSourceScalar: getBossDamageSourceScalar(source) } : {}),
            },
        );
    }

    private applyLeviathanDamage(
        enemy: EnemyEntity,
        damage: number,
        ignoresArmor = false,
        source: BrandDamageSource.LeviathanDirect | BrandDamageSource.LeviathanAutonomous
            = BrandDamageSource.LeviathanAutonomous,
        telemetrySource: string = source,
    ): number {
        const resolvedDamage = this.resolveBrandDamage(enemy.image, damage, source, undefined, false, ignoresArmor);
        const hpWithoutBrand = applyEnemyDamage(enemy.role, enemy.hp, damage, ignoresArmor);
        const hp = applyEnemyDamage(
            enemy.role,
            enemy.hp,
            resolvedDamage,
            ignoresArmor,
        );
        if (!this.hungerBase.has(enemy.id)) this.gateRunSummaryState.damage.recordAttributedDamage(
            "gate_brand_amplification", Math.max(0, hpWithoutBrand - hp));
        this.recordOutgoingDamage(enemy.id, telemetrySource, enemy.hp, hp);
        return hp;
    }

    private resolveBrandOfRuinExplosions(activeTimeMs: number): void {
        const gateFortifications = this.session.getSnapshot().gateFortifications;
        const rank = gateFortifications.upgrades.brand_of_ruin ?? 0;
        if (rank === 0 || !gateFortifications.ascended) {
            return;
        }
        const deaths = this.enemies
            .filter((enemy) => enemy.hp <= 0)
            .sort((left, right) => left.id - right.id);
        if (deaths.length === 0) {
            return;
        }
        const targets = [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
            }]),
        ];
        for (const enemy of deaths) {
            if (["scorched-chains", "bastion-feast", "doom-spores", "living-artillery", "terrain-altar"].includes(enemy.deathProvenance)) continue;
            const explosion = this.brandOfRuinRuntime.tryExplode(
                activeTimeMs,
                rank,
                true,
                gateBounds,
                { id: enemy.id, x: enemy.image.x, y: enemy.image.y, hp: enemy.hp },
                enemy.deathProvenance === "gateBrandExplosion" ? "gate_brand_explosion" : undefined,
                targets,
            );
            if (explosion === undefined) {
                continue;
            }
            for (const hit of explosion.hits) {
                this.applyGateDamage(hit);
            }
            if (this.gateActionVfx !== undefined) {
                const snapshot = this.session.getSnapshot().gateFortifications;
                this.gateActionVfx.play(
                    "brand-proc",
                    explosion,
                    explosion.radius * 2,
                    rank,
                    snapshot.ascended,
                );
            } else {
                this.attackGraphics.fillStyle(0xe03b2f, 0.3)
                    .fillCircle(explosion.x, explosion.y, explosion.radius);
                this.attackGraphics.lineStyle(5, 0xffb13b, 0.88)
                    .strokeCircle(explosion.x, explosion.y, explosion.radius);
            }
            this.emitAudioCue("gate-impact");
            if (this.developmentM56Smoke && !this.developmentM56SmokeReported) {
                this.developmentM56SmokeReported = true;
                console.info("[M56_SMOKE]", JSON.stringify({
                    event: "brand-of-ruin",
                    sourceId: "gate_brand_explosion",
                    hitCount: explosion.hits.length,
                    damage: explosion.hits[0]?.damage ?? 0,
                    radius: explosion.radius,
                    markRasterVisible: this.brandOfRuinMarkVisuals.some((visual) => visual.visible),
                }));
            }
            break;
        }
    }

    private syncBrandOfRuinMarks(): void {
        if (this.brandOfRuinMarkVisuals.length === 0) {
            return;
        }
        const rank = this.session.getSnapshot().gateFortifications.upgrades.brand_of_ruin ?? 0;
        if (rank === 0) {
            return;
        }
        const targets = [
            ...this.enemies
                .filter((enemy) => enemy.hp > 0)
                .map((enemy) => ({ point: enemy.image, size: 54 })),
            ...(this.gabriel === undefined || this.gabriel.battle.snapshot.defeated
                ? []
                : [{ point: this.gabriel.image, size: 82 }]),
        ].filter(({ point }) => isBrandOfRuinMarked(rank, gateBounds, point));
        for (let index = 0; index < this.brandOfRuinMarkVisuals.length; index += 1) {
            const visual = this.brandOfRuinMarkVisuals[index]!;
            const target = targets[index];
            if (target === undefined) {
                visual.setVisible(false);
                continue;
            }
            visual.setPosition(target.point.x, target.point.y - target.size * 0.45)
                .setDisplaySize(
                    target.size * (1 + Math.sin(this.session.getSnapshot().activeTimeMs / 180 + index) * 0.05),
                    target.size * (1 + Math.sin(this.session.getSnapshot().activeTimeMs / 180 + index) * 0.05),
                )
                .setRotation(this.session.getSnapshot().activeTimeMs / 1_600 + index * 0.2)
                .setAlpha(0.72)
                .setVisible(true);
        }
    }

    private renderHellfireMoat(rank: 0 | 1 | 2 | 3, ascended: boolean): void {
        if (this.hellfireMoatVisual !== undefined) {
            this.hellfireMoatVisual.update(rank, ascended, this.session.getSnapshot().activeTimeMs);
            return;
        }
        if (rank === 0) return;
        const profile = getHellfireMoatProfile(rank, ascended);
        this.attackGraphics.fillStyle(0x8f210e, 0.13 + rank * 0.03)
            .fillRoundedRect(
                gateBounds.x - gateBounds.width / 2 - profile.radius,
                gateBounds.y - gateBounds.height / 2 - profile.radius,
                gateBounds.width + profile.radius * 2,
                gateBounds.height + profile.radius * 2,
                profile.radius,
            );
        this.attackGraphics.lineStyle(5 + rank, ascended ? 0xffb02e : 0xe4471c, 0.75)
            .strokeRoundedRect(
                gateBounds.x - gateBounds.width / 2 - profile.radius,
                gateBounds.y - gateBounds.height / 2 - profile.radius,
                gateBounds.width + profile.radius * 2,
                gateBounds.height + profile.radius * 2,
                profile.radius,
            );
    }

    private renderGateDamageHit(
        target: { readonly x: number; readonly y: number },
        kind: HellfireMoatHit["kind"] | InfernalArtilleryHit["kind"] | ChainsOfDamnationHit["kind"]
            | FlamesOfRetaliationHit["kind"] | InfernalPulseHit["kind"] | DemonicBattlementsHit["kind"]
            | MawBeneathGateHit["kind"] | undefined,
    ): void {
        if (this.gateActionVfx !== undefined) return;
        const isBurn = kind === "burn" || kind === "retaliation-burn";
        const radius = isBurn ? 12 : kind?.startsWith("artillery") ? 14 : kind?.startsWith("battlements") ? 13
            : kind?.startsWith("maw") ? 20
            : kind === "chains" ? 16
            : kind === "pulse" ? 20 : 18;
        const color = kind?.startsWith("artillery") ? 0xffc247 : kind?.startsWith("battlements") ? 0xff9e2f
            : kind?.startsWith("maw") ? 0xb92916
            : kind === "chains" ? 0xd7b47a
            : kind === "pulse" ? 0xff6a28 : isBurn ? 0xff8c24 : 0xff4c18;
        this.attackGraphics.fillStyle(color, isBurn ? 0.42 : 0.3)
            .fillCircle(target.x, target.y, radius);
    }

    private playGateDamagePresentation(
        sourceId: GateDamageSourceId,
        target: { readonly x: number; readonly y: number },
    ): void {
        // Te akcje mają jeden pełny VFX na zdarzenie, niezależnie od liczby trafionych celów.
        if (sourceId === "gate_maw" || sourceId === "gate_artillery" || sourceId === "gate_retaliation") {
            this.emitAudioCue("gate-impact");
            return;
        }
        const presentation = getGateDamagePresentation(sourceId);
        if (presentation === undefined) return;
        const snapshot = this.session.getSnapshot().gateFortifications;
        const rank = snapshot.upgrades[presentation.upgradeId] ?? 1;
        this.gateActionVfx?.play(presentation.variant, target, 54 + rank * 12, rank, snapshot.ascended);
        this.emitAudioCue("gate-impact");
    }

    private renderInfernalArtilleryProjectiles(
        projectiles: readonly { readonly slot: number; readonly x: number; readonly y: number;
            readonly targetX: number; readonly targetY: number }[],
    ): void {
        for (const visual of this.infernalArtilleryProjectileVisuals) {
            visual.setVisible(false);
        }
        for (const projectile of projectiles) {
            const visual = this.infernalArtilleryProjectileVisuals[projectile.slot];
            if (visual !== undefined) {
                if (this.session.synergies.has("living-artillery") && !this.proceduralArt) visual.setTexture("synergy-next-atlas", 4).setDisplaySize(26, 26);
                visual.setPosition(projectile.x, projectile.y)
                    .setRotation(Math.atan2(projectile.targetY - projectile.y, projectile.targetX - projectile.x))
                    .setVisible(true);
            } else if (this.proceduralArt) {
                this.attackGraphics.fillStyle(0xff8a24, 0.92).fillCircle(projectile.x, projectile.y, 10);
            }
        }
    }

    private showInfernalArtilleryImpact(impact: InfernalArtilleryImpact): void {
        if (this.gateActionVfx !== undefined) {
            const gate = this.session.getSnapshot().gateFortifications;
            this.gateActionVfx.play("infernal-artillery", impact, impact.radius * 2.6,
                gate.upgrades.infernal_artillery ?? 1, gate.ascended);
            return;
        }
        const visual = this.infernalArtilleryImpactVisuals.find((candidate) => candidate.remainingMs <= 0);
        if (visual !== undefined) {
            visual.remainingMs = infernalArtilleryImpactVfxDurationMs;
            visual.image.setPosition(impact.x, impact.y)
                .setDisplaySize(impact.radius * 2, impact.radius * 2)
                .setAlpha(0.9)
                .setVisible(true);
        } else if (this.proceduralArt) {
            this.attackGraphics.fillStyle(0xff6b1a, 0.32).fillCircle(impact.x, impact.y, impact.radius);
            this.attackGraphics.lineStyle(4, 0xffc247, 0.74).strokeCircle(impact.x, impact.y, impact.radius);
        }
    }

    private advanceInfernalArtilleryImpactVisuals(deltaMs: number): void {
        for (const visual of this.infernalArtilleryImpactVisuals) {
            visual.remainingMs = Math.max(0, visual.remainingMs - deltaMs);
            visual.image.setVisible(visual.remainingMs > 0);
            if (visual.remainingMs > 0) {
                visual.image.setAlpha(0.9 * visual.remainingMs / infernalArtilleryImpactVfxDurationMs);
            }
        }
    }

    private getInfernalArtilleryPoolCapacity(): number {
        return Math.max(4, Math.floor(this.performanceProfile.enemyProjectileLimit / 16));
    }

    private renderHellwatchers(
        guardians: readonly HellwatcherState[],
        targets: readonly { readonly id: number; readonly x: number; readonly y: number }[],
    ): void {
        for (const visual of this.hellwatcherVisuals) {
            visual.setVisible(false);
        }
        for (const guardian of guardians) {
            const target = targets.find((candidate) => candidate.id === guardian.targetId);
            const rotation = target === undefined ? 0 : Math.atan2(target.y - guardian.y, target.x - guardian.x) + Math.PI / 2;
            const visual = this.hellwatcherVisuals[guardian.index];
            if (visual !== undefined) {
                visual.setPosition(guardian.x, guardian.y).setRotation(rotation).setVisible(true);
            } else if (this.proceduralArt) {
                this.attackGraphics.fillStyle(0x9d2424, 0.92).fillCircle(guardian.x, guardian.y, 22);
                this.attackGraphics.lineStyle(4, 0xffbb55, 0.85)
                    .lineBetween(guardian.x, guardian.y, guardian.x + Math.cos(rotation - Math.PI / 2) * 28,
                        guardian.y + Math.sin(rotation - Math.PI / 2) * 28);
            }
        }
    }

    private renderHellwatcherBolts(
        bolts: readonly { readonly slot: number; readonly x: number; readonly y: number;
            readonly targetX: number; readonly targetY: number }[],
    ): void {
        for (const visual of this.hellwatcherBoltVisuals) {
            visual.setVisible(false);
        }
        for (const bolt of bolts) {
            const visual = this.hellwatcherBoltVisuals[bolt.slot];
            if (visual !== undefined) {
                visual.setPosition(bolt.x, bolt.y)
                    .setRotation(Math.atan2(bolt.targetY - bolt.y, bolt.targetX - bolt.x))
                    .setVisible(true);
            } else if (this.proceduralArt) {
                this.attackGraphics.fillStyle(0xffb22e, 0.95).fillCircle(bolt.x, bolt.y, 7);
            }
        }
    }

    private getDemonicBattlementsPoolCapacity(): number {
        return Math.max(4, Math.floor(this.performanceProfile.enemyProjectileLimit / 16));
    }

    private installDevelopmentM49Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM49Smoke) {
            return;
        }
        this.spawnEnemy("siege-engine", gatePosition.x + 360, gatePosition.y);
        this.spawnEnemy("paladin", gatePosition.x + 390, gatePosition.y + 60);
    }

    private installDevelopmentM50Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM50Smoke) {
            return;
        }
        this.spawnEnemy("penitent", gatePosition.x + 260, gatePosition.y);
        this.spawnEnemy("templar", gatePosition.x + 275, gatePosition.y + 30);
        this.spawnEnemy("crusader", gatePosition.x - 270, gatePosition.y - 35);
    }

    private installDevelopmentM51Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM51Smoke) {
            return;
        }
        this.spawnEnemy("penitent", gatePosition.x + 250, gatePosition.y).hp = 0;
    }

    private installDevelopmentM52Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM52Smoke) {
            return;
        }
        this.spawnEnemy("longbowman", gatePosition.x, gatePosition.y - 500);
        this.spawnEnemy("penitent", gatePosition.x + 35, gatePosition.y - 500);
    }

    private installDevelopmentM53Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM53Smoke) {
            return;
        }
        this.spawnEnemy("penitent", gatePosition.x + 180, gatePosition.y);
        this.spawnEnemy("templar", gatePosition.x, gatePosition.y + 200);
    }

    private installDevelopmentM54Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM54Smoke) {
            return;
        }
        this.spawnEnemy("penitent", gatePosition.x - 120, gatePosition.y - 200);
        this.spawnEnemy("templar", gatePosition.x + 120, gatePosition.y - 200);
        this.spawnEnemy("crusader", gatePosition.x + 135, gatePosition.y - 180);
    }

    private installDevelopmentM55Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM55Smoke) {
            return;
        }
        this.spawnEnemy("penitent", gatePosition.x + 190, gatePosition.y);
        this.spawnEnemy("crusader", gatePosition.x + 190, gatePosition.y + 30);
    }

    private installDevelopmentM56Smoke(): void {
        if (!import.meta.env.DEV || !this.developmentM56Smoke) {
            return;
        }
        this.spawnEnemy("penitent", gatePosition.x, gatePosition.y + 170).hp = 32;
        this.spawnEnemy("penitent", gatePosition.x + 35, gatePosition.y + 170);
    }

    private performDevour(): void {
        const rank = this.session.getUpgradeRank("devouring-maw");
        const profile = getDevourProfile(rank);
        if (this.devourCooldownMs > 0) {
            return;
        }

        const attackMode = getDevourAttackMode(
            rank,
            this.session.getSnapshot().ascendantPath === "gluttony",
            this.devourAttackNumber + 1,
        );
        if (attackMode === "none") {
            return;
        }
        const rangeMultiplier = this.getSpecializationRangeMultiplier();
        const rawHits = attackMode === "endlessMaw"
            ? resolveEndlessMaw(this.leviathan, this.getDevourTargets(), rangeMultiplier)
            : resolveDevour(this.leviathan, this.facing, this.getDevourTargets(), rank, rangeMultiplier);
        const outcome = getAwakensDevourOutcome(
            this.session.getSnapshot().activeAwakensVariant,
            rawHits,
            attackMode === "endlessMaw" ? endlessMawCooldownMs : profile!.cooldownMs,
            this.session.getSnapshot().leviathanMaxHp,
        );
        const hits = outcome.hits;
        if (hits.length === 0) {
            return;
        }

        this.leviathanAnimator?.trigger("attack", this.session.getSnapshot().activeTimeMs);
        this.leviathanPresentation.react("devour", this.session.getSnapshot().activeTimeMs);
        this.leviathanActionVfx?.playGluttony(
            "devour",
            this.leviathan,
            Math.atan2(this.facing.y, this.facing.x),
            attackMode === "endlessMaw" ? endlessMawRadius * rangeMultiplier * 2 : profile!.range * rangeMultiplier * 1.35,
        );
        this.emitAudioCue("gluttony-attack");
        this.devourAttackNumber += 1;
        const devouredEnemies: EnemyEntity[] = [];
        const hungerVictims: { x: number; y: number }[] = [];
        for (const hit of hits) {
            const damage = hit.damage;
            if (hit.targetId === 0) {
                this.damageGabriel(damage, hit.executed, undefined, "build", BrandDamageSource.LeviathanDirect);
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy !== undefined) {
                const wasAlive = enemy.hp > 0;
                const marked = this.session.synergies.has("hunger-of-ruin") && (this.hasTransferredBrand(enemy.id, enemy.image)
                    || isBrandOfRuinMarked(this.session.getSnapshot().gateFortifications.upgrades.brand_of_ruin ?? 0, gateBounds, enemy.image));
                enemy.hp = this.applyLeviathanDamage(enemy, damage, hit.executed, BrandDamageSource.LeviathanDirect);
                enemy.hitFlashMs = 180;
                if (wasAlive && hit.executed && enemy.hp <= 0) {
                    devouredEnemies.push(enemy);
                    if (marked) hungerVictims.push({ x: enemy.image.x, y: enemy.image.y });
                }
            }
        }
        this.recordDevourBatch(devouredEnemies, "devour");
        if (hungerVictims.length > 0 && !hasRunEnded(this.session.getResult())) {
            const now = this.session.getSnapshot().activeTimeMs;
            const rupture = getRuptureProfile(this.session.getUpgradeRank("ruptured-belly"));
            // Ruptured Belly ma jeden rzeczywisty obszar wokół Lewiatana dla całego batcha.
            const areas = rupture === undefined ? hungerVictims.map(point => ({ ...point, radius: 100 }))
                : [{ x: this.leviathan.x, y: this.leviathan.y, radius: rupture.radius }];
            const marked = this.hungerOfRuin.transfer(this.devourAttackNumber, hungerVictims, areas, now, this.getBroodTargets(), this.session.synergies.counters.get("hunger-of-ruin")!);
            this.synergyPresentation?.hungerTransfer(hungerVictims[0]!, marked, now);
            if (marked.length > 0) this.emitAudioCue("synergy-hunger");
        }
        if (this.session.synergies.has("bastion-feast")) {
            const snapshot = this.session.getSnapshot();
            const rank = snapshot.gateFortifications.upgrades.soul_furnace ?? 0;
            if (rank !== 0) {
                const counter = this.session.synergies.counters.get("bastion-feast")!;
                const point = this.bastionFeast.charge(this.devourAttackNumber, devouredEnemies.map((enemy) => ({ x: enemy.image.x, y: enemy.image.y })),
                    snapshot.activeTimeMs, gateBounds, getSoulFurnaceProfile(rank, snapshot.gateFortifications.ascended).radius, counter);
                if (point !== undefined) {
                    this.synergyPresentation?.charge(point, snapshot.activeTimeMs);
                    this.emitAudioCue(this.bastionFeast.preparingAt !== undefined ? "synergy-prepare" : this.bastionFeast.charges === 3 ? "synergy-charge-3" : this.bastionFeast.charges === 2 ? "synergy-charge-2" : "synergy-charge");
                }
            }
        }
        if (this.leviathanActionVfx === undefined && attackMode === "endlessMaw") {
            this.attackGraphics.fillStyle(0xf23d44, 0.34)
                .fillCircle(this.leviathan.x, this.leviathan.y, endlessMawRadius * rangeMultiplier);
            this.attackGraphics.lineStyle(12, 0xffbf69, 0.78)
                .strokeCircle(this.leviathan.x, this.leviathan.y, endlessMawRadius * rangeMultiplier);
        } else if (this.leviathanActionVfx === undefined) {
            const angle = Math.atan2(this.facing.y, this.facing.x);
            this.attackGraphics.fillStyle(0xd43e51, 0.28).slice(
                this.leviathan.x,
                this.leviathan.y,
                profile!.range * rangeMultiplier,
                angle - profile!.halfAngleRadians,
                angle + profile!.halfAngleRadians,
                false,
            ).fillPath();
        }
        this.devourCooldownMs = outcome.cooldownMs;
        trackLeviathanHealing(this.session, () => this.session.healLeviathan(outcome.healing), (healed) => {
            this.recordObjectiveHealing("leviathan", "feeding-frenzy", healed, this.session.getSnapshot().activeTimeMs);
        });
    }

    private performRupture(batch: DevourBatch): void {
        const profile = getRuptureProfile(this.session.getUpgradeRank("ruptured-belly"));
        if (profile === undefined || batch.victims.length === 0) {
            return;
        }
        const damage = getRuptureBatchDamage(profile.damage, batch.victims.length);
        this.leviathanPresentation.react("rupture", this.session.getSnapshot().activeTimeMs);
        this.leviathanActionVfx?.playGluttony("rupture", this.leviathan, 0, profile.radius * 2);
        this.emitAudioCue("gluttony-impact");
        const hits = resolveRadialDamage(this.leviathan, this.getDevourTargets(), profile.radius, damage);
        for (const hit of hits) {
            if (hit.targetId === 0) {
                this.damageGabriel(hit.damage, false, undefined, "build", BrandDamageSource.LeviathanDirect);
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy !== undefined) {
                enemy.hp = this.applyLeviathanDamage(enemy, hit.damage);
                enemy.hitFlashMs = 150;
            }
        }
        if (this.leviathanActionVfx === undefined) {
            this.attackGraphics.fillStyle(0xb90f31, 0.24).fillCircle(this.leviathan.x, this.leviathan.y, profile.radius);
            this.attackGraphics.lineStyle(5, 0xff5362, 0.7).strokeCircle(this.leviathan.x, this.leviathan.y, profile.radius);
        }
        const corruptionRequest = createRuptureCorruptionRequest(
            this.leviathan,
            this.session.getUpgradeRank("ruptured-belly"),
        );
        if (corruptionRequest !== undefined) {
            this.addCorruption(corruptionRequest, corruptionRequest.radius);
        }
    }

    private performSecondMouth(): void {
        const rank = this.session.getUpgradeRank("second-mouth");
        const profile = getSecondMouthProfile(rank);
        if (profile === undefined || this.secondMouthCooldownMs > 0) {
            return;
        }
        const hits = resolveSecondMouth(
            this.leviathan,
            this.facing,
            this.getDevourTargets(),
            rank,
            this.getSpecializationRangeMultiplier(),
        );
        if (hits.length === 0) {
            return;
        }
        this.leviathanAnimator?.trigger("attack", this.session.getSnapshot().activeTimeMs);
        this.emitAudioCue("gluttony-attack");
        for (const hit of hits) {
            if (hit.targetId === 0) {
                this.damageGabriel(hit.damage, false, undefined, "build", BrandDamageSource.LeviathanDirect);
                if (this.gabriel !== undefined) {
                    this.showSecondMouthHit(this.gabriel.image);
                }
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy !== undefined) {
                enemy.hp = this.applyLeviathanDamage(enemy, hit.damage);
                enemy.hitFlashMs = 130;
                this.showSecondMouthHit(enemy.image);
            }
        }
        this.secondMouthCooldownMs = profile.cooldownMs;
    }

    private showSecondMouthHit(target: Phaser.Types.Math.Vector2Like): void {
        const targetX = target.x ?? this.leviathan.x;
        const targetY = target.y ?? this.leviathan.y;
        const angle = Phaser.Math.Angle.Between(this.leviathan.x, this.leviathan.y, targetX, targetY);
        this.leviathanPresentation.react("second-mouth", this.session.getSnapshot().activeTimeMs);
        this.leviathanActionVfx?.playGluttony("second-mouth", target, angle, 135);
        if (this.leviathanActionVfx === undefined) {
            this.attackGraphics.lineStyle(7, 0xc83648, 0.86).lineBetween(
                this.leviathan.x,
                this.leviathan.y,
                targetX,
                targetY,
            );
        }
    }

    private performTentacleAttack(): void {
        const ranks = this.getAbyssRanks();
        const empowered = this.session.getSnapshot().activeAwakensVariant === "event-horizon";
        const profile = getTentacleProfile(ranks, empowered);
        if (profile === undefined || this.tentacleCooldownMs > 0) {
            return;
        }
        const hits = resolveTentacleAttack(
            this.leviathan,
            this.getDevourTargets(),
            ranks,
            this.getSpecializationRangeMultiplier(),
            empowered,
        );
        if (hits.length === 0) {
            return;
        }
        this.applyTentacleHits(hits, false);
        this.tentacleCooldownMs = profile.cooldownMs;
    }

    private performBeneathAllThings(): void {
        if (this.session.getSnapshot().ascendantPath !== "abyss" || this.beneathCooldownMs > 0) {
            return;
        }
        const rangeMultiplier = this.getSpecializationRangeMultiplier();
        const resolution = resolveBeneathAllThings(
            this.leviathan,
            this.getDevourTargets(),
            rangeMultiplier,
        );
        if (resolution.hits.length === 0) {
            return;
        }
        this.applyTentacleHits(resolution.hits, true, resolution.center, beneathAllThingsRadius * rangeMultiplier);
        this.beneathCooldownMs = beneathAllThingsCooldownMs;
    }

    private performInfernalSpines(): void {
        const rank = this.session.getUpgradeRank("infernal-spines");
        const profile = getInfernalSpinesProfile(rank);
        if (profile === undefined || this.infernalSpinesCooldownMs > 0) {
            return;
        }
        const targets = this.getBroodTargets();
        const hits = resolveInfernalSpines(
            this.leviathan,
            targets,
            rank,
            this.getSpecializationRangeMultiplier(),
        );
        if (hits.length === 0) {
            return;
        }
        for (const hit of hits) {
            if (hit.targetId === 0) {
                this.damageGabriel(hit.damage, false, undefined, "build", BrandDamageSource.LeviathanDirect);
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            enemy.hp = this.applyLeviathanDamage(enemy, hit.damage);
            enemy.hitFlashMs = 150;
            if (enemy.hp <= 0) {
                enemy.deathProvenance = "infernalSpines";
            }
        }
        this.infernalSpinesVfxTargets = [...resolveBroodVfxTargetPoints(
            hits.map((hit) => hit.targetId),
            targets,
        )];
        for (const target of this.infernalSpinesVfxTargets) {
            this.broodActionVfx?.playSpines(this.leviathan, target, rank);
        }
        this.emitAudioCue("hellspawn-attack");
        this.emitAudioCue("hellspawn-impact");
        this.infernalSpinesVfxMs = infernalSpinesVfxDurationMs;
        this.infernalSpinesCooldownMs = profile.cooldownMs;
    }

    private renderInfernalSpinesVfx(): void {
        if (this.broodActionVfx !== undefined) {
            return;
        }
        const extension = getInfernalSpinesVfxExtension(this.infernalSpinesVfxMs, infernalSpinesVfxDurationMs);
        if (extension <= 0) {
            return;
        }
        const rank = this.session.getUpgradeRank("infernal-spines");
        for (const target of this.infernalSpinesVfxTargets) {
            this.attackGraphics.lineStyle(5 + rank, 0xe77a36, 0.88).lineBetween(
                this.leviathan.x,
                this.leviathan.y,
                this.leviathan.x + (target.x - this.leviathan.x) * extension,
                this.leviathan.y + (target.y - this.leviathan.y) * extension,
            );
        }
    }

    private updateBrood(delta: number, activeTimeMs: number): void {
        this.syncBroodBuild();
        const beforeById = new Map(this.broodSystem.getActive().map((entity) => [entity.id, entity]));
        const result = this.broodSystem.advance(
            delta,
            this.leviathan,
            this.getBroodTargets(),
            (point) => this.corruptionGrid.isCorrupted(point)
                && !this.isCorruptionSuppressedAt(point, activeTimeMs),
            (point) => this.isBroodSuppressedAt(point, activeTimeMs),
            this.session.getSnapshot().corruption.stage === "hell-claims-all"
                && this.session.getSnapshot().corruption.specialization === "infernal-brood" ? 2 : 1,
        );
        const sporeCounter = this.session.synergies.enabled ? this.session.synergies.counters.get("doom-spores") : undefined;
        if (sporeCounter !== undefined) for (const event of result.ended) {
            this.doomSpores.accept(event, activeTimeMs,
                (point) => this.corruptionGrid.isCorrupted(point) && !this.isCorruptionSuppressedAt(point, activeTimeMs), sporeCounter);
        }
        const afterById = new Map(this.broodSystem.getActive().map((entity) => [entity.id, entity]));
        if ([...afterById.values()].some(entity => entity.kind === "hellspawn"
            && (!beforeById.has(entity.id) || result.recycledIds.includes(entity.id))
            && !result.transformedIds.includes(entity.id))) {
            this.leviathanPresentation.react("birth", activeTimeMs);
        }
        for (const hit of result.hits) {
            const source = afterById.get(hit.sourceId) ?? beforeById.get(hit.sourceId);
            this.broodAnimators[hit.sourceId - 1]?.trigger("attack", activeTimeMs);
            if (source !== undefined) {
                this.broodActionVfx?.play("attack", source, source.kind === "hellspawn" ? 64 : 48);
            }
            if (hit.targetId === 0) {
                this.damageGabriel(hit.damage);
                if (this.gabriel !== undefined) {
                    this.broodActionVfx?.play(hit.infects ? "infection" : "attack", this.gabriel.image, 68);
                }
                this.emitAudioCue("hellspawn-attack");
                this.emitAudioCue("hellspawn-impact");
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            enemy.hp = this.applyLeviathanDamage(enemy, hit.damage);
            enemy.broodInfected ||= hit.infects;
            enemy.hitFlashMs = 130;
            this.broodActionVfx?.play(hit.infects ? "infection" : "attack", enemy.image, hit.infects ? 72 : 58);
            this.emitAudioCue("hellspawn-attack");
            this.emitAudioCue("hellspawn-impact");
            if (enemy.hp <= 0) {
                enemy.deathProvenance = hit.provenance;
            }
        }
        for (const explosion of result.explosions) {
            for (const hit of resolveBroodExplosion(explosion, this.getBroodTargets())) {
                if (hit.targetId === 0) {
                    this.damageGabriel(hit.damage);
                    continue;
                }
                const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
                if (enemy === undefined || enemy.hp <= 0) {
                    continue;
                }
                enemy.hp = this.applyLeviathanDamage(enemy, hit.damage);
                enemy.hitFlashMs = 180;
                if (enemy.hp <= 0) {
                    enemy.deathProvenance = "broodExplosion";
                }
            }
            if (explosion.corruptionRadius > 0) {
                this.addCorruption(explosion, explosion.corruptionRadius);
            }
            if (this.broodActionVfx !== undefined) {
                this.broodActionVfx.play("explosion", explosion, explosion.radius * 2);
            } else {
                this.attackGraphics.fillStyle(0xdf682c, 0.3).fillCircle(explosion.x, explosion.y, explosion.radius);
                this.attackGraphics.lineStyle(4, 0xffa14d, 0.75).strokeCircle(explosion.x, explosion.y, explosion.radius);
            }
            this.emitAudioCue("hellspawn-impact");
        }
        for (const recycledId of result.recycledIds) {
            const entity = beforeById.get(recycledId);
            if (entity !== undefined) {
                this.broodAnimators[recycledId - 1]?.trigger("death", activeTimeMs);
                this.broodActionVfx?.playDeath(entity.kind, entity);
            }
        }
    }

    private getHellspawnRanks(): HellspawnRanks {
        return {
            broodWithin: this.session.getUpgradeRank("brood-within"),
            parasiticBirth: this.session.getUpgradeRank("parasitic-birth"),
            infernalSpines: this.session.getUpgradeRank("infernal-spines"),
            livingCarcass: this.session.getUpgradeRank("living-carcass"),
            broodmother: this.session.getUpgradeRank("broodmother"),
        };
    }

    private getBroodTargets(): Array<{ id: number; x: number; y: number; hp: number }> {
        return [
            ...this.enemies.map((enemy) => ({ id: enemy.id, x: enemy.image.x, y: enemy.image.y, hp: enemy.hp })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
            }]),
        ];
    }

    private syncBroodVisuals(activeTimeMs: number): void {
        const activeById = new Map(this.broodSystem.getActive().map((entity) => [entity.id, entity]));
        for (let index = 0; index < this.broodVisuals.length; index += 1) {
            const visual = this.broodVisuals[index]!;
            const entity = activeById.get(index + 1);
            if (entity === undefined) {
                visual.setVisible(false);
                if (this.broodKinds[index] !== undefined) this.broodAnimators[index]?.reset();
                this.broodKinds[index] = undefined;
                this.broodPositions[index] = undefined;
                continue;
            }
            const color = entity.kind === "larva" ? 0xf0b456 : entity.kind === "parasite" ? 0xcf3c68
                : entity.kind === "imp" ? 0xff6b31 : 0xb14f25;
            const radius = entity.kind === "larva" ? 7 : entity.kind === "parasite" ? 6 : entity.kind === "imp" ? 9 : 11;
            visual.setPosition(entity.x, entity.y).setVisible(true);
            if (visual instanceof Phaser.GameObjects.Arc) {
                visual.setRadius(radius).setFillStyle(color, 0.95);
            } else {
                const previousKind = this.broodKinds[index];
                const previousPosition = this.broodPositions[index];
                const changedKind = previousKind !== entity.kind;
                if (changedKind) {
                    this.broodAnimators[index]?.reset(entity.kind);
                    this.broodAnimators[index]?.trigger("birth", activeTimeMs);
                    this.broodActionVfx?.play("birth", entity, entity.kind === "hellspawn" ? 76 : 56);
                    this.emitAudioCue("hellspawn-birth");
                }
                const moving = previousPosition !== undefined
                    && Math.hypot(entity.x - previousPosition.x, entity.y - previousPosition.y) > 0.1;
                this.broodAnimators[index]?.update(entity.kind, activeTimeMs, moving);
            }
            this.broodKinds[index] = entity.kind;
            this.broodPositions[index] = { x: entity.x, y: entity.y };
        }
    }

    private applyTentacleHits(
        hits: readonly TentacleHit[],
        isBeneath: boolean,
        effectCenter?: { readonly x: number; readonly y: number },
        effectRadius = beneathAllThingsRadius,
    ): void {
        const affected: EnemyEntity[] = [];
        const devouredEnemies: EnemyEntity[] = [];
        const hasFeedingTentacles = this.session.getUpgradeRank("feeding-tentacles") > 0;
        const hasTentacledBrood = this.session.getUpgradeRank("tentacled-brood") > 0;
        this.leviathanAnimator?.trigger("attack", this.session.getSnapshot().activeTimeMs);
        this.emitAudioCue(isBeneath ? "abyss-pull" : "abyss-attack");
        for (const hit of hits) {
            if (hit.targetId === 0) {
                this.damageGabriel(hit.damage, false, hit.pull, "build", BrandDamageSource.LeviathanDirect);
                if (this.gabriel !== undefined) {
                    const angle = Phaser.Math.Angle.Between(
                        this.leviathan.x,
                        this.leviathan.y,
                        this.gabriel.image.x,
                        this.gabriel.image.y,
                    );
                    for (let strikeIndex = 0; strikeIndex < hit.strikeCount; strikeIndex += 1) {
                        const spread = (strikeIndex - (hit.strikeCount - 1) / 2) * 0.12;
                        this.leviathanActionVfx?.playAbyss(isBeneath ? "pull" : "strike", this.gabriel.image, angle + spread, 220);
                    }
                }
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            const resolution = this.feedingTentaclesRuntime.resolveHit(
                hit,
                enemy.hp,
                hasFeedingTentacles,
                hasTentacledBrood,
            );
            enemy.hp = this.applyLeviathanDamage(enemy, resolution.damage, resolution.devoured);
            enemy.broodInfected ||= resolution.infected;
            if (resolution.infected) {
                this.broodActionVfx?.play("tentacled-brood", enemy.image, 86);
                this.emitAudioCue("hellspawn-impact");
            }
            enemy.hitFlashMs = isBeneath ? 260 : 160;
            const from = { x: enemy.image.x, y: enemy.image.y };
            const abyssalCounter = this.session.synergies.counters.get("abyssal-maw");
            const redirected = !isBeneath && !resolution.devoured && enemy.hp > 0
                ? redirectAbyssalPull({ ...hit, pull: resolution.pull }, from, this.abyssalPullWindow, gateBounds, worldBounds,
                    enemy.image.body?.halfWidth ?? 12, abyssalCounter, this.session.getSnapshot().activeTimeMs)
                : undefined;
            const pull = redirected ?? resolution.pull;
            enemy.image.setPosition(from.x + pull.x, from.y + pull.y);
            if (redirected !== undefined && Math.hypot(pull.x, pull.y) > 1) {
                const counter = abyssalCounter!;
                counter.firstTriggerAtMs ??= this.session.getSnapshot().activeTimeMs;
                counter.triggers += 1;
                this.synergyPresentation?.abyssalPull(from, enemy.image, this.session.getSnapshot().activeTimeMs);
                this.emitAudioCue("synergy-maw");
            }
            if (resolution.devoured && enemy.hp <= 0) {
                devouredEnemies.push(enemy);
            }
            affected.push(enemy);

            const corruptionSource = this.corruptionGrid.findNearestCorruptedPoint(enemy.image, 180);
            const source = corruptionSource ?? this.leviathan;
            const action = resolution.devoured ? "feeding" : isBeneath || resolution.pull.x !== 0 || resolution.pull.y !== 0
                ? "pull" : "strike";
            const angle = Phaser.Math.Angle.Between(source.x, source.y, enemy.image.x, enemy.image.y);
            const displaySize = Phaser.Math.Clamp(distanceBetween(source, enemy.image) * 1.35, 150, 300);
            for (let strikeIndex = 0; strikeIndex < hit.strikeCount; strikeIndex += 1) {
                const spread = (strikeIndex - (hit.strikeCount - 1) / 2) * 0.12;
                this.leviathanActionVfx?.playAbyss(action, enemy.image, angle + spread, displaySize);
            }
            if (this.leviathanActionVfx === undefined) {
                this.attackGraphics.lineStyle(
                    isBeneath ? 13 : 5 + hit.strikeCount * 2,
                    isBeneath ? 0x2b073f : 0x7443a8,
                    isBeneath ? 0.9 : 0.82,
                ).beginPath()
                    .moveTo(source.x, source.y)
                    .lineTo((source.x + enemy.image.x) / 2 + (hit.targetId % 2 === 0 ? 22 : -22), (source.y + enemy.image.y) / 2)
                    .lineTo(enemy.image.x, enemy.image.y)
                    .strokePath();
            }
        }
        this.recordDevourBatch(devouredEnemies, "feedingTentacles");
        if (this.leviathanActionVfx === undefined) {
            for (const enemy of devouredEnemies) {
                this.attackGraphics.lineStyle(9, 0xd43e51, 0.9).lineBetween(
                    enemy.image.x,
                    enemy.image.y,
                    this.leviathan.x,
                    this.leviathan.y,
                );
            }
        }
        if (this.leviathanActionVfx === undefined && isBeneath && affected.length > 0 && effectCenter !== undefined) {
            this.attackGraphics.fillStyle(0x160522, 0.58)
                .fillCircle(effectCenter.x, effectCenter.y, effectRadius);
            this.attackGraphics.lineStyle(7, 0x9a62d0, 0.78)
                .strokeCircle(effectCenter.x, effectCenter.y, effectRadius);
        }
    }

    private recordDevourBatch(enemies: readonly EnemyEntity[], source: DevourBatchSource): void {
        if (enemies.length === 0) {
            return;
        }
        const batch: DevourBatch = {
            source,
            victims: enemies.map((enemy) => ({ targetId: enemy.id, targetClass: enemy.targetClass })),
        };
        for (const enemy of enemies) {
            enemy.deathProvenance = batch.source;
        }
        const beforeSnapshot = this.session.getSnapshot();
        this.session.recordDevourBatch(batch);
        const afterSnapshot = this.session.getSnapshot();
        const healed = afterSnapshot.leviathanHp - beforeSnapshot.leviathanHp;
        if (healed > 0) {
            this.recordObjectiveHealing("leviathan", source, healed, afterSnapshot.activeTimeMs);
            this.leviathanActionVfx?.playGluttony("heal", this.leviathan, 0, 165);
            this.emitAudioCue("gluttony-heal");
        } else if (afterSnapshot.leviathanMaxHp > beforeSnapshot.leviathanMaxHp) {
            this.leviathanActionVfx?.playGluttony("heal", this.leviathan, 0, 190);
            this.emitAudioCue("gluttony-heal");
        }
        this.performRupture(batch);
        if (this.session.getUpgradeRank("brood-feast") > 0) {
            this.syncBroodBuild();
            const activeTimeMs = this.session.getSnapshot().activeTimeMs;
            const birthsSuppressed = this.isBroodSuppressedAt(this.leviathan, activeTimeMs);
            for (const _victim of batch.victims) {
                const spawned = this.broodSystem.spawnFromDevour(this.leviathan, birthsSuppressed);
                if (spawned !== undefined) {
                    this.broodActionVfx?.play("brood-feast", spawned, 92);
                    this.emitAudioCue("hellspawn-birth");
                }
            }
        }
    }

    private syncBroodBuild(): void {
        this.broodSystem.setBuild(
            this.getHellspawnRanks(),
            this.session.getSnapshot().ascendantPath === "hellspawn",
        );
    }

    private getAbyssRanks(): AbyssRanks {
        return {
            grasp: this.session.getUpgradeRank("grasp-of-the-abyss"),
            manyArmed: this.session.getUpgradeRank("many-armed-horror"),
            drag: this.session.getUpgradeRank("drag-them-below"),
            reach: this.session.getUpgradeRank("abyssal-reach"),
            eyes: this.session.getUpgradeRank("eyes-of-the-deep"),
        };
    }

    private getDevourTargets(): Array<{
        id: number;
        x: number;
        y: number;
        hp: number;
        targetClass: DevourTargetClass;
    }> {
        return [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
                targetClass: enemy.targetClass,
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
                targetClass: resolveTargetClass("gabriel"),
            }]),
        ];
    }

    private performAutoAttack(): void {
        if (this.attackCooldownMs > 0) {
            return;
        }

        const target = selectNearestLegalTarget(
            this.leviathan,
            [
                ...this.enemies.map((enemy) => ({ id: enemy.id, x: enemy.image.x, y: enemy.image.y, hp: enemy.hp })),
                ...(this.gabriel === undefined ? [] : [{
                    id: 0,
                    x: this.gabriel.image.x,
                    y: this.gabriel.image.y,
                    hp: this.gabriel.battle.snapshot.hp,
                }]),
            ],
            leviathanAttackRange * this.getSpecializationRangeMultiplier(),
        );
        if (target?.id === 0 && this.gabriel !== undefined) {
            this.damageGabriel(30, false, undefined, "build", BrandDamageSource.LeviathanDirect);
            this.showLeviathanBasicAttack(this.gabriel.image);
            this.attackCooldownMs = leviathanBaseAttackCooldownMs;
            return;
        }
        const terrain = this.session.terrainEvents.state;
        const object = terrain?.stage === "active" ? terrain.objects.filter(object => object.hp > 0
            && distanceBetween(object, this.leviathan) <= leviathanAttackRange * this.getSpecializationRangeMultiplier())
            .sort((a, b) => distanceBetween(a, this.leviathan) - distanceBetween(b, this.leviathan) || a.id - b.id)[0] : undefined;
        if (object && (!target || distanceBetween(object, this.leviathan) + 20 < distanceBetween(target, this.leviathan))) {
            this.session.terrainEvents.hit(object.id, 30, this.session.getSnapshot().activeTimeMs);
            this.showLeviathanBasicAttack(object);
            this.attackCooldownMs = leviathanBaseAttackCooldownMs;
            return;
        }
        const enemy = target === undefined ? undefined : this.enemies.find((candidate) => candidate.id === target.id);
        if (enemy === undefined) {
            return;
        }

        enemy.hp = this.applyLeviathanDamage(enemy, 30, false, BrandDamageSource.LeviathanDirect);
        enemy.hitFlashMs = 120;
        this.showLeviathanBasicAttack(enemy.image);
        this.attackCooldownMs = leviathanBaseAttackCooldownMs;
    }

    private showLeviathanBasicAttack(target: Phaser.Types.Math.Vector2Like): void {
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        this.leviathanAnimator?.trigger("attack", activeTimeMs);
        if (this.leviathanActionVfx !== undefined) {
            this.leviathanActionVfx.playBasicStrike(this.leviathan, target);
        } else {
            this.attackGraphics.lineStyle(8, 0xe95835, 0.9).lineBetween(
                this.leviathan.x,
                this.leviathan.y,
                target.x ?? this.leviathan.x,
                target.y ?? this.leviathan.y,
            );
        }
        this.emitAudioCue("leviathan-attack");
    }

    private updateEnemy(
        enemy: EnemyEntity,
        delta: number,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
        activeTimeMs: number,
        phaseSpeedMultiplier: number,
        abilityStarts: ReadonlySet<number>,
    ): readonly EnemyAttack[] {
        const definition = enemyDefinitions[enemy.role];
        const corruptionSpeedMultiplier = this.getEnemyCorruptionSpeedMultiplier(enemy, activeTimeMs);
        const bileSlow = Math.min(this.session.bileBladder.speedMultiplier(enemy.image, enemy.targetClass === "boss"),
            this.session.shacklingSinew.speedMultiplier(enemy.id));
        const existingSpeedMultiplier = corruptionSpeedMultiplier * enemy.gateSlowMultiplier;
        const effectiveSpeedMultiplier = phaseSpeedMultiplier * (bileSlow < 1 ? Math.min(existingSpeedMultiplier, bileSlow) : existingSpeedMultiplier);
        const supportMultipliers = resolveEnemySupportMultipliers([
            {
                remainingMs: enemy.priestSupportBuffMs,
                speedMultiplier: enemyAbilityDefinitions.priestSupport.effect.speedMultiplier,
                attackCooldownMultiplier: enemyAbilityDefinitions.priestSupport.effect.attackCooldownMultiplier,
            },
            {
                remainingMs: enemy.gabrielAuraBuffMs,
                speedMultiplier: gabrielAuraSpeedMultiplier,
                attackCooldownMultiplier: gabrielAuraAttackCooldownMultiplier,
            },
        ]);
        const specialUpdate = this.updateEnemyAbility(
            enemy,
            delta,
            gateAttackers,
            activeTimeMs,
            effectiveSpeedMultiplier,
            abilityStarts,
        );
        if (specialUpdate.handled) {
            return specialUpdate.attacks;
        }
        const objective = chooseEnemyObjective(enemy.role, enemy.image, this.leviathan, enemyBlockDistance, {
            leviathanInContact: enemy.role !== "longbowman"
                || distanceBetween(enemy.image, this.leviathan) <= definition.leviathanContactRange!,
        });
        const target = objective === "gate"
            ? gateAttackers.get(enemy.id) ?? getNearestPointOnGateOutline(enemy.image, gateBounds)
            : this.leviathan;
        const distance = distanceBetween(enemy.image, target);
        const attackRange = objective === "gate" ? getEnemyGateAttackRange(enemy.role) : definition.attackRange;
        if (objective !== "gate") enemy.gateApproachSide = undefined;

        if (enemy.role === "longbowman") {
            const minimumRange = definition.preferredMinimumRange!;
            const velocity = rangedMovementTowardsBand(
                enemy.image,
                target,
                minimumRange,
                definition.attackRange,
                definition.speed * effectiveSpeedMultiplier * supportMultipliers.speedMultiplier,
                { left: 0, right: worldWidth, top: 0, bottom: worldHeight },
                definition.collisionRadius,
            );
            enemy.image.setVelocity(velocity.x, velocity.y);
            this.setEnemyVisualScale(enemy, 1);
            if (this.proceduralArt && distance <= definition.attackRange) {
                const readiness = 1 - Math.max(0, enemy.attackCooldownMs) / definition.attackCooldownMs;
                this.attackGraphics.lineStyle(2 + readiness * 3, 0xf2d06b, 0.28 + readiness * 0.5)
                    .lineBetween(enemy.image.x, enemy.image.y, target.x, target.y);
            }
            if (distance > definition.attackRange || enemy.attackCooldownMs > 0) {
                return [];
            }
        } else if (distance > attackRange) {
            this.setEnemyVisualScale(enemy, 1);
            let velocity = velocityTowardsTarget(
                enemy.image,
                target,
                definition.speed * effectiveSpeedMultiplier * supportMultipliers.speedMultiplier,
            );
            // Odległy slot może leżeć za Wrotami; kontakt nie może zablokować dojścia do niego.
            if (objective === "gate"
                && distanceToGateOutline(enemy.image, gateBounds) <= definition.collisionRadius + 2) {
                const approach = resolveGateMovement(
                    enemy.image, velocity, definition.collisionRadius, gateBounds, delta, enemy.gateApproachSide,
                );
                enemy.gateApproachSide = approach.side;
                velocity = approach.velocity;
            }
            enemy.image.setVelocity(velocity.x, velocity.y);
            return [];
        } else {
            enemy.image.setVelocity(0, 0);
            this.setEnemyVisualScale(enemy, enemy.attackCooldownMs <= 0 ? 1.14 : 1);
            if (enemy.attackCooldownMs > 0) {
                return [];
            }
        }

        if (enemy.role === "longbowman" && objective === "leviathan") {
            return [];
        }

        enemy.attackCooldownMs = definition.attackCooldownMs * supportMultipliers.attackCooldownMultiplier;
        if (objective === "gate") {
            if (!isGateAttackInRange(gateAttackers, enemy.id, enemy.image, getEnemyGateAttackRange(enemy.role))) {
                return [];
            }
            this.playEnemyAttackPresentation(enemy, activeTimeMs);
            const arrowVfx = enemy.role === "longbowman" ? this.enemyActionVfx : undefined;
            if (arrowVfx !== undefined) {
                arrowVfx.playArrowStrike(enemy.image, target);
                arrowVfx.playImpact(enemy.role, target, 82, "arrow");
                this.emitAudioCue(this.getEnemyImpactCue(enemy.role));
            }
            return [this.createEnemyAttack(enemy, "gate", definition.gateDamage,
                enemy.role === "longbowman" ? "ranged" : "melee", `${enemy.role}-basic`, target,
                arrowVfx === undefined)];
        }
        this.playEnemyAttackPresentation(enemy, activeTimeMs);
        if (!this.isLeviathanProtected(activeTimeMs)) {
            this.leviathanProtectionMs = 280;
            return [this.createEnemyAttack(enemy, "leviathan", definition.leviathanDamage,
                enemy.role === "longbowman" ? "ranged" : "melee", `${enemy.role}-basic`)];
        }

        return [];
    }

    private updateEnemyAbility(
        enemy: EnemyEntity,
        delta: number,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
        activeTimeMs: number,
        phaseSpeedMultiplier: number,
        abilityStarts: ReadonlySet<number>,
    ): { readonly handled: boolean; readonly attacks: readonly EnemyAttack[] } {
        if (enemy.role === "paladin") {
            if (enemy.abilityActiveMs > 0) {
                enemy.abilityActiveMs -= delta;
                const target = enemy.abilityTarget ?? this.leviathan;
                this.enemyActionVfx?.renderTelegraph(enemy.id, enemy.role, enemy.image, target, 1);
                const velocity = getPaladinChargeVelocity(enemy.image, target);
                const corruptionSpeedMultiplier = this.getEnemyCorruptionSpeedMultiplier(enemy, activeTimeMs);
                enemy.image.setVelocity(
                    velocity.x * corruptionSpeedMultiplier,
                    velocity.y * corruptionSpeedMultiplier,
                );
                this.setEnemyVisualScale(enemy, 1.18);
                if (this.proceduralArt) {
                    this.attackGraphics.lineStyle(7, 0xff9d3d, 0.55)
                        .lineBetween(enemy.image.x, enemy.image.y, target.x, target.y);
                }
                if (enemy.abilityActiveMs <= 0) {
                    enemy.image.setVelocity(0, 0);
                    const effect = enemyAbilityDefinitions.paladin.effect;
                    this.enemyActionVfx?.playImpact(enemy.role, enemy.image, effect.radius * 2, "charge");
                    this.emitAudioCue(this.getEnemyImpactCue(enemy.role));
                    const hits = isPointInAbilityRadius(enemy.image, this.leviathan, effect.radius)
                        && !this.isLeviathanProtected(activeTimeMs);
                    if (hits) {
                        this.leviathanProtectionMs = 280;
                        this.leviathanSlows.push({
                            speedMultiplier: effect.speedMultiplier,
                            endsAtMs: activeTimeMs + effect.slowDurationMs,
                        });
                    }
                    enemy.abilityCooldownMs = enemyAbilityDefinitions.paladin.cooldownMs;
                    enemy.abilityPlannedAtMs = undefined;
                    enemy.abilityTarget = undefined;
                    return {
                        handled: true,
                        attacks: hits ? [this.createEnemyAttack(
                            enemy, "leviathan", effect.damage, "melee", "paladin-charge",
                        )] : [],
                    };
                }
                return { handled: true, attacks: [] };
            }
        }

        if (enemy.abilityTelegraph !== undefined && enemy.role !== "siege-engine") {
            this.renderEnemyAbilityTelegraph(enemy, enemy.abilityTelegraph, activeTimeMs);
            enemy.image.setVelocity(0, 0);
            const execution = executeEnemyAbility(enemy.abilityTelegraph, activeTimeMs);
            if (execution === undefined) {
                return { handled: true, attacks: [] };
            }
            enemy.abilityTelegraph = undefined;
            enemy.abilityCooldownMs = execution.definition.cooldownMs;
            enemy.abilityPlannedAtMs = undefined;
            return { handled: true, attacks: this.resolveEnemyAbilityExecution(enemy, execution, activeTimeMs) };
        }

        if (enemy.role === "siege-engine") {
            const attackPoint = gateAttackers.get(enemy.id)
                ?? getNearestPointOnGateOutline(enemy.image, gateBounds);
            const distance = distanceBetween(enemy.image, attackPoint);
            if (distance > enemyDefinitions[enemy.role].attackRange) {
                enemy.abilityTelegraph = undefined;
                const velocity = velocityTowardsTarget(
                    enemy.image,
                    attackPoint,
                    enemyDefinitions[enemy.role].speed * phaseSpeedMultiplier,
                );
                enemy.image.setVelocity(velocity.x, velocity.y);
                this.setEnemyVisualScale(enemy, 1);
                return { handled: true, attacks: [] };
            }
            enemy.image.setVelocity(0, 0);
            if (!isGateAttackInRange(
                gateAttackers,
                enemy.id,
                enemy.image,
                getEnemyGateAttackRange(enemy.role),
            )) {
                enemy.abilityTelegraph = undefined;
                return { handled: true, attacks: [] };
            }
            if (enemy.abilityTelegraph !== undefined) {
                this.renderEnemyAbilityTelegraph(enemy, enemy.abilityTelegraph, activeTimeMs);
                const execution = executeEnemyAbility(enemy.abilityTelegraph, activeTimeMs);
                if (execution === undefined) {
                    return { handled: true, attacks: [] };
                }
                enemy.abilityTelegraph = undefined;
                enemy.abilityCooldownMs = execution.definition.cooldownMs;
                enemy.abilityPlannedAtMs = undefined;
                return { handled: true, attacks: this.resolveEnemyAbilityExecution(enemy, execution, activeTimeMs) };
            }
            if (enemy.abilityCooldownMs <= 0 && abilityStarts.has(enemy.id)) {
                enemy.abilityTelegraph = beginEnemyAbility(
                    enemyAbilityDefinitions.siegeEngine, attackPoint, activeTimeMs,
                );
                enemy.abilityPlannedAtMs = undefined;
                this.playEnemyAttackPresentation(enemy, activeTimeMs);
            }
            return { handled: true, attacks: [] };
        }

        if (enemy.abilityCooldownMs <= 0 && abilityStarts.has(enemy.id)) {
            if (enemy.role === "longbowman"
                && distanceBetween(enemy.image, this.leviathan) <= enemyDefinitions.longbowman.attackRange) {
                enemy.abilityTelegraph = beginEnemyAbility(
                    enemyAbilityDefinitions.longbowman, this.leviathan, activeTimeMs,
                );
                enemy.abilityPlannedAtMs = undefined;
                this.playEnemyAttackPresentation(enemy, activeTimeMs);
                return { handled: true, attacks: [] };
            }
            if (enemy.role === "priest") {
                const definition = getPriestAbility(enemy.abilityUseCount++);
                const target = definition.effect.kind === "support" ? enemy.image : this.leviathan;
                enemy.abilityTelegraph = beginEnemyAbility(definition, target, activeTimeMs);
                enemy.abilityPlannedAtMs = undefined;
                this.playEnemyAttackPresentation(enemy, activeTimeMs);
                return { handled: true, attacks: [] };
            }
            if (enemy.role === "exorcist") {
                enemy.abilityTelegraph = beginEnemyAbility(enemyAbilityDefinitions.exorcist, this.leviathan, activeTimeMs);
                enemy.abilityPlannedAtMs = undefined;
                this.playEnemyAttackPresentation(enemy, activeTimeMs);
                return { handled: true, attacks: [] };
            }
            if (enemy.role === "paladin" && distanceBetween(enemy.image, this.leviathan) <= 680) {
                enemy.abilityTelegraph = beginEnemyAbility(enemyAbilityDefinitions.paladin, this.leviathan, activeTimeMs);
                enemy.abilityPlannedAtMs = undefined;
                this.playEnemyAttackPresentation(enemy, activeTimeMs);
                return { handled: true, attacks: [] };
            }
        }
        return { handled: false, attacks: [] };
    }

    private prepareEnemyAbilityStarts(
        delta: number,
        activeTimeMs: number,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
    ): ReadonlySet<number> {
        const candidates: EnemyAbilityStartCandidate[] = [];
        for (const enemy of this.enemies) {
            if (enemy.hp <= 0) {
                continue;
            }
            enemy.abilityCooldownMs -= delta;
            if (enemy.abilityCooldownMs > 0 || enemy.abilityTelegraph !== undefined || enemy.abilityActiveMs > 0
                || !this.canStartEnemyAbility(enemy, gateAttackers)) {
                continue;
            }
            enemy.abilityPlannedAtMs ??= activeTimeMs + Math.min(0, enemy.abilityCooldownMs);
            candidates.push({
                enemyId: enemy.id,
                role: enemy.role as PressureAbilityRole,
                plannedAtMs: enemy.abilityPlannedAtMs,
            });
        }
        return this.abilityScheduler.selectStarts(candidates, activeTimeMs);
    }

    private canStartEnemyAbility(
        enemy: EnemyEntity,
        gateAttackers: ReadonlyMap<number, { readonly x: number; readonly y: number }>,
    ): boolean {
        if (enemy.role === "longbowman") {
            return distanceBetween(enemy.image, this.leviathan) <= enemyDefinitions.longbowman.attackRange;
        }
        if (enemy.role === "priest" || enemy.role === "exorcist") {
            return true;
        }
        if (enemy.role === "paladin") {
            return distanceBetween(enemy.image, this.leviathan) <= 680;
        }
        if (enemy.role !== "siege-engine") {
            return false;
        }
        const attackPoint = gateAttackers.get(enemy.id) ?? getNearestPointOnGateOutline(enemy.image, gateBounds);
        return distanceBetween(enemy.image, attackPoint) <= enemyDefinitions[enemy.role].attackRange
            && isGateAttackInRange(gateAttackers, enemy.id, enemy.image, getEnemyGateAttackRange(enemy.role));
    }

    private renderEnemyAbilityTelegraph(
        enemy: EnemyEntity,
        telegraph: EnemyAbilityTelegraph,
        activeTimeMs: number,
    ): void {
        const remaining = Math.max(0, telegraph.resolvesAtMs - activeTimeMs) / telegraph.definition.telegraphMs;
        if (this.enemyActionVfx !== undefined) {
            this.enemyActionVfx.renderTelegraph(
                enemy.id,
                enemy.role,
                enemy.image,
                telegraph.target,
                1 - remaining,
            );
            if (telegraph.role === "siege-engine") {
                this.game.events.emit(gameEvents.gateWarning, {
                    ...this.getGateWarningDirection(),
                    offscreen: !this.cameras.main.worldView.contains(this.gate.x, this.gate.y),
                    underAttack: true,
                } satisfies GateWarningPayload);
            }
            return;
        }
        if (telegraph.definition.effect.kind === "projectile") {
            this.attackGraphics.lineStyle(3 + (1 - remaining) * 5, 0xf2d06b, 0.8)
                .lineBetween(enemy.image.x, enemy.image.y, telegraph.target.x, telegraph.target.y);
            return;
        }
        const effect = telegraph.definition.effect;
        const radius = effect.kind === "zone" || effect.kind === "charge-impact" || effect.kind === "siege-impact"
            ? effect.radius
            : effect.kind === "support" ? effect.radius : 0;
        const color = telegraph.role === "priest" ? 0xffe58a
            : telegraph.role === "exorcist" ? 0xb872e8
                : telegraph.role === "paladin" ? 0xffcf55 : 0xff502f;
        const telegraphGraphics = telegraph.role === "priest" || telegraph.role === "exorcist"
            ? this.groundAuraGraphics : this.attackGraphics;
        telegraphGraphics.lineStyle(5 + (1 - remaining) * 5, color, 0.78)
            .strokeCircle(telegraph.target.x, telegraph.target.y, radius);
        if (telegraph.role === "paladin" || telegraph.role === "siege-engine") {
            this.attackGraphics.lineStyle(8, color, 0.7)
                .lineBetween(enemy.image.x, enemy.image.y, telegraph.target.x, telegraph.target.y);
        }
        if (telegraph.role === "siege-engine") {
            this.game.events.emit(gameEvents.gateWarning, {
                ...this.getGateWarningDirection(),
                offscreen: !this.cameras.main.worldView.contains(this.gate.x, this.gate.y),
                underAttack: true,
            } satisfies GateWarningPayload);
        }
    }

    private resolveEnemyAbilityExecution(
        enemy: EnemyEntity,
        execution: EnemyAbilityExecution,
        activeTimeMs: number,
    ): readonly EnemyAttack[] {
        enemy.animator?.trigger("attack", execution.executedAtMs);
        const effect = execution.effect;
        if (effect.kind === "projectile") {
            this.spawnEnemyProjectile(enemy, execution.target, effect.speed, effect.damage, execution.executedAtMs);
            return [];
        }
        if (effect.kind === "support") {
            this.resolvePriestPulse(enemy, effect);
            this.enemyActionVfx?.playImpact(enemy.role, enemy.image, effect.radius * 2, "support");
            this.emitAudioCue(this.getEnemyImpactCue(enemy.role));
            return [];
        }
        if (effect.kind === "zone") {
            this.abilityZonePool.acquire({
                kind: execution.role === "exorcist" ? "exorcism" : "consecration",
                x: execution.target.x,
                y: execution.target.y,
                startsAtMs: execution.executedAtMs,
                endsAtMs: execution.executedAtMs + effect.durationMs,
                radius: effect.radius,
                tickMs: effect.tickMs,
                damage: effect.damage,
                speedMultiplier: effect.speedMultiplier,
                suppressesCorruption: effect.suppressesCorruption,
                suppressesBrood: effect.suppressesBrood,
                nextTickAtMs: execution.executedAtMs + effect.tickMs,
                source: this.createDamageSource(enemy, "zone", `${execution.role}-${effect.kind}`),
            }, execution.executedAtMs, getAbilityZoneLimit(execution.executedAtMs, this.performanceProfile.id)
                ?? this.performanceProfile.activeZoneLimit);
            this.emitAudioCue(this.getEnemyImpactCue(enemy.role));
            return [];
        }
        if (effect.kind === "charge-impact") {
            enemy.abilityTarget = { ...execution.target };
            enemy.abilityActiveMs = createPaladinChargePlan(enemy.image, execution.target).durationMs;
            return [];
        }
        const impact = resolveSiegeImpact(execution.target, this.leviathan);
        if (this.enemyActionVfx !== undefined) {
            this.enemyActionVfx.playImpact(enemy.role, execution.target, effect.radius * 2, "siege");
        } else {
            this.attackGraphics.fillStyle(0xff7b38, 0.32).fillCircle(execution.target.x, execution.target.y, effect.radius);
        }
        this.emitAudioCue(this.getEnemyImpactCue(enemy.role));
        const hitsLeviathan = impact.leviathanDamage > 0 && !this.isLeviathanProtected(activeTimeMs);
        if (hitsLeviathan) {
            this.leviathanProtectionMs = 280;
        }
        return [
            this.createEnemyAttack(enemy, "gate", impact.gateDamage, "siege-impact", "siege-impact"),
            ...(hitsLeviathan
                ? [this.createEnemyAttack(enemy, "leviathan", impact.leviathanDamage, "siege-impact", "siege-impact")]
                : []),
        ];
    }

    private spawnEnemyProjectile(
        enemy: EnemyEntity,
        target: { readonly x: number; readonly y: number },
        speed: number,
        damage: number,
        activeTimeMs: number,
    ): void {
        const velocity = velocityTowardsTarget(enemy.image, target, speed);
        this.enemyProjectilePool.acquire({
            x: enemy.image.x,
            y: enemy.image.y,
            velocityX: velocity.x,
            velocityY: velocity.y,
            damage,
            endsAtMs: activeTimeMs + 1_200,
            hit: false,
            source: this.createDamageSource(enemy, "projectile", `${enemy.role}-projectile`),
        }, activeTimeMs);
    }

    private updateEnemyProjectiles(delta: number, activeTimeMs: number): readonly EnemyAttack[] {
        const attacks: EnemyAttack[] = [];
        for (const projectile of this.enemyProjectilePool.active(activeTimeMs)) {
            if (projectile.hit) {
                continue;
            }
            projectile.x += projectile.velocityX * delta / 1_000;
            projectile.y += projectile.velocityY * delta / 1_000;
            if (this.proceduralArt) {
                this.attackGraphics.fillStyle(0xf7d36b, 0.95).fillCircle(projectile.x, projectile.y, 7);
            }
            if (isPointInAbilityRadius(projectile, this.leviathan, 46)
                && !this.isLeviathanProtected(activeTimeMs)) {
                projectile.hit = true;
                projectile.endsAtMs = activeTimeMs;
                this.leviathanProtectionMs = 280;
                this.enemyActionVfx?.playImpact("longbowman", this.leviathan, 74);
                this.emitAudioCue("ranged-support-impact");
                attacks.push({
                    target: "leviathan",
                    damage: projectile.damage,
                    attackerId: typeof projectile.source.attackerId === "number" ? projectile.source.attackerId : undefined,
                    sourceKind: projectile.source.kind === "gabriel" ? "projectile" : projectile.source.kind,
                    attackId: projectile.source.attackId,
                    role: projectile.source.role as EnemyRole,
                    phaseId: projectile.source.phaseId,
                    groupKind: projectile.source.groupKind,
                });
            }
        }
        this.enemyActionVfx?.renderProjectiles(this.enemyProjectilePool.active(activeTimeMs)
            .filter((projectile) => !projectile.hit));
        return attacks;
    }

    private updateAbilityZones(activeTimeMs: number): readonly EnemyAttack[] {
        const attacks: EnemyAttack[] = [];
        const categoryLimit = getAbilityZoneLimit(activeTimeMs, this.performanceProfile.id);
        if (categoryLimit !== undefined) {
            this.abilityZonePool.enforceCategoryLimit("consecration", activeTimeMs, categoryLimit);
            this.abilityZonePool.enforceCategoryLimit("exorcism", activeTimeMs, categoryLimit);
        }
        for (const zone of this.abilityZonePool.active(activeTimeMs)) {
            const color = zone.kind === "exorcism" ? 0x8e42b5 : 0xe5c85c;
            if (this.proceduralArt) {
                this.groundAuraGraphics.fillStyle(color, 0.18).fillCircle(zone.x, zone.y, zone.radius);
                this.groundAuraGraphics.lineStyle(4, color, 0.72).strokeCircle(zone.x, zone.y, zone.radius);
            }
            const tick = resolveZoneTick(
                zone.nextTickAtMs,
                zone.tickMs,
                activeTimeMs,
                isPointInAbilityRadius(zone, this.leviathan, zone.radius),
                this.getLeviathanProtectionMs(activeTimeMs),
            );
            zone.nextTickAtMs = tick.nextTickAtMs;
            if (tick.appliesDamage) {
                this.leviathanProtectionMs = 280;
                attacks.push({
                    target: "leviathan",
                    damage: zone.damage,
                    attackerId: typeof zone.source.attackerId === "number" ? zone.source.attackerId : undefined,
                    sourceKind: "zone",
                    attackId: zone.source.attackId,
                    role: zone.source.role as EnemyRole,
                    phaseId: zone.source.phaseId,
                    groupKind: zone.source.groupKind,
                });
            }
        }
        this.enemyActionVfx?.renderZones(this.abilityZonePool.active(activeTimeMs));
        return attacks;
    }

    private getLeviathanSlowMultiplier(activeTimeMs: number): number {
        this.leviathanSlows = this.leviathanSlows.filter((slow) => slow.endsAtMs > activeTimeMs);
        const zoneSlows = this.abilityZonePool.active(activeTimeMs).flatMap((zone) =>
            isPointInAbilityRadius(zone, this.leviathan, zone.radius)
                ? [{ speedMultiplier: zone.speedMultiplier, endsAtMs: zone.endsAtMs }]
                : []);
        return resolveStrongestSlowMultiplier([...this.leviathanSlows, ...zoneSlows], activeTimeMs);
    }

    private isCorruptionSuppressedAt(point: { readonly x: number; readonly y: number }, activeTimeMs: number): boolean {
        return this.session.terrainEvents.suppresses(point) || this.isExorcismActiveAt(point, activeTimeMs);
    }

    private isExorcismActiveAt(point: { readonly x: number; readonly y: number }, activeTimeMs: number): boolean {
        return this.abilityZonePool.active(activeTimeMs).some((zone) => zone.suppressesCorruption
            && isPointInAbilityRadius(zone, point, zone.radius));
    }

    private isBroodSuppressedAt(point: { readonly x: number; readonly y: number }, activeTimeMs: number): boolean {
        return this.abilityZonePool.active(activeTimeMs).some((zone) => zone.suppressesBrood
            && isPointInAbilityRadius(zone, point, zone.radius));
    }

    private getSpecializationRangeMultiplier(): number {
        const corruption = this.session.getSnapshot().corruption;
        return getDirectAttackRangeMultiplier(corruption.specialization, corruption.bonusState, corruption.stage);
    }

    private getEnemyCorruptionSpeedMultiplier(enemy: EnemyEntity, activeTimeMs: number): number {
        const corruption = this.session.getSnapshot().corruption;
        const active = this.isCorruptionEffectActiveAt(enemy.image, activeTimeMs);
        return getAbyssalEnemySpeedMultiplier(
            enemy.targetClass,
            corruption.specialization,
            corruption.stage,
            active,
        );
    }

    private applyInfernalFire(deltaMs: number, activeTimeMs: number): void {
        const corruption = this.session.getSnapshot().corruption;
        for (const rawHit of resolveInfernalFireDamage(
            this.getBroodTargets(),
            deltaMs,
            corruption.specialization,
            (point) => this.isCorruptionEffectActiveAt(point, activeTimeMs),
            corruption.stage,
        )) {
            const target = rawHit.targetId === 0 ? this.gabriel?.image : this.enemies.find(enemy => enemy.id === rawHit.targetId)?.image;
            const hit = target ? { ...rawHit, damage: this.session.bileBladder.amplifyFire(
                { id: rawHit.targetId, x: target.x, y: target.y, hp: 1 }, rawHit.damage, "infernal-fire") } : rawHit;
            if (hit.targetId === 0) {
                if (this.gabriel !== undefined) {
                    this.corruptionActionVfx?.render("infernal-fire", this.gabriel.image, 118, 0.66, 0);
                    this.emitAudioCue("corruption-active");
                }
                this.damageGabriel(hit.damage, false, undefined, "build", BrandDamageSource.CorruptionEnvironment);
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            enemy.hp = this.applyLeviathanDamage(enemy, hit.damage, true, BrandDamageSource.LeviathanAutonomous, "corruption-environment");
            this.corruptionActionVfx?.render("infernal-fire", enemy.image, 92, 0.66, enemy.id);
            this.emitAudioCue("corruption-active");
            enemy.hitFlashMs = 80;
            if (enemy.hp <= 0) {
                enemy.deathProvenance = "corruptionFire";
            }
        }
    }

    private updateCorruptionOffense(deltaMs: number, activeTimeMs: number): void {
        const corruption = this.session.getSnapshot().corruption;
        this.corruptionOffense.advance(
            deltaMs,
            corruption.specialization,
            corruption.stage,
            this.getCorruptionOffenseTargets(),
            (point) => this.isCorruptionEffectActiveAt(point, activeTimeMs),
            (effect) => this.createCorruptionOffenseEffect(effect, activeTimeMs),
        );
    }

    private getCorruptionOffenseTargets(): Array<{
        readonly id: number;
        readonly x: number;
        readonly y: number;
        readonly hp: number;
        readonly targetClass: "regular" | "elite" | "boss";
    }> {
        return [
            ...this.enemies.map((enemy) => ({
                id: enemy.id,
                x: enemy.image.x,
                y: enemy.image.y,
                hp: enemy.hp,
                targetClass: enemy.targetClass,
            })),
            ...(this.gabriel === undefined ? [] : [{
                id: 0,
                x: this.gabriel.image.x,
                y: this.gabriel.image.y,
                hp: this.gabriel.battle.snapshot.hp,
                targetClass: resolveTargetClass("gabriel"),
            }]),
        ];
    }

    private createCorruptionOffenseEffect(effect: CorruptionOffenseEffect, activeTimeMs: number): boolean {
        const pool = effect.kind === "rift" ? this.corruptionRiftPool : this.corruptionSpikesPool;
        if (!pool.acquire({ ...effect, endsAtMs: activeTimeMs + corruptionOffenseVfxDurationMs }, activeTimeMs)) {
            this.skippedCorruptionEffects[effect.kind] += 1;
            return false;
        }
        this.emitAudioCue("corruption-activation");
        for (const hit of effect.hits) {
            if (hit.targetId === 0) {
                if (this.gabriel !== undefined) {
                    this.emitAudioCue("corruption-impact");
                }
                this.damageGabriel(hit.damage, false, undefined, "build", BrandDamageSource.CorruptionEnvironment);
                continue;
            }
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            if (effect.kind === "rift" && (hit.pull.x !== 0 || hit.pull.y !== 0)) {
                this.corruptionActionVfx?.playPull(enemy.image, effect);
            }
            enemy.hp = this.applyLeviathanDamage(enemy, hit.damage, true, BrandDamageSource.LeviathanAutonomous, "corruption-environment");
            enemy.image.setPosition(enemy.image.x + hit.pull.x, enemy.image.y + hit.pull.y);
            this.emitAudioCue("corruption-impact");
            enemy.hitFlashMs = 150;
            if (enemy.hp <= 0) {
                enemy.deathProvenance = toCorruptionOffenseDeathProvenance(effect.kind);
            }
        }
        return true;
    }

    private renderCorruptionOffense(activeTimeMs: number): void {
        for (const effect of this.corruptionRiftPool.active(activeTimeMs)) {
            if (this.proceduralArt) {
                this.attackGraphics.fillStyle(0x6e2fa6, 0.25)
                    .fillCircle(effect.x, effect.y, corruptionBalanceProfile.abyssalRiftRadius);
                this.attackGraphics.lineStyle(5, 0xa96ee8, 0.8)
                    .strokeCircle(effect.x, effect.y, corruptionBalanceProfile.abyssalRiftRadius);
                continue;
            }
            this.corruptionActionVfx?.renderOffense("rift", effect,
                corruptionBalanceProfile.abyssalRiftRadius * 2,
                1 - (effect.endsAtMs - activeTimeMs) / corruptionOffenseVfxDurationMs);
        }
        for (const effect of this.corruptionSpikesPool.active(activeTimeMs)) {
            if (this.proceduralArt) {
                this.attackGraphics.fillStyle(0xd04a2b, 0.28)
                    .fillCircle(effect.x, effect.y, corruptionBalanceProfile.infernalSpikesRange);
                for (let index = 0; index < 6; index += 1) {
                    const angle = index * Math.PI / 3;
                    this.attackGraphics.lineStyle(5, 0xffa13b, 0.86).lineBetween(
                        effect.x,
                        effect.y,
                        effect.x + Math.cos(angle) * corruptionBalanceProfile.infernalSpikesRange,
                        effect.y + Math.sin(angle) * corruptionBalanceProfile.infernalSpikesRange,
                    );
                }
                continue;
            }
            this.corruptionActionVfx?.renderOffense("spikes", effect,
                corruptionBalanceProfile.infernalSpikesRange * 2,
                1 - (effect.endsAtMs - activeTimeMs) / corruptionOffenseVfxDurationMs);
        }
    }

    private renderCorruptionSpecialization(activeTimeMs: number): void {
        const corruption = this.session.getSnapshot().corruption;
        const specialization = corruption.specialization;
        if (specialization === undefined) return;
        if (corruption.bonusState === "suppressed") {
            const variant = specialization === "crimson-dominion" ? "crimson-suppressed"
                : specialization === "infernal-brood" ? "infernal-suppressed" : "abyssal-slow";
            this.corruptionActionVfx?.renderUnder(variant, this.leviathan, 128, 0.42);
            return;
        }
        if (corruption.bonusState !== "active") return;
        if (specialization === "crimson-dominion") {
            this.corruptionActionVfx?.renderUnder("crimson-stain", this.leviathan, 142, 0.42);
        } else if (specialization === "abyssal-dominion") {
            this.corruptionActionVfx?.renderUnder("abyssal-range", this.leviathan, 165, 0.48);
            if (corruption.stage === "living-hell" || corruption.stage === "infernal-growth"
                || corruption.stage === "hell-claims-all") {
                for (const enemy of this.enemies) {
                    if (this.isCorruptionEffectActiveAt(enemy.image, activeTimeMs)) {
                        this.corruptionActionVfx?.renderUnder("abyssal-slow", enemy.image, 82, 0.48);
                    }
                }
            }
        }
    }

    private resolvePriestPulse(
        priest: EnemyEntity,
        effect: Extract<EnemyAbilityExecution["effect"], { readonly kind: "support" }>,
    ): void {
        this.groundAuraGraphics.fillStyle(0xffe78f, 0.22)
            .fillCircle(priest.image.x, priest.image.y, effect.radius);
        for (const ally of this.enemies) {
            if (ally.hp <= 0 || distanceBetween(priest.image, ally.image) > effect.radius) {
                continue;
            }
            const definition = enemyDefinitions[ally.role];
            ally.hp = Math.min(definition.maxHp, ally.hp + effect.heal);
            ally.priestSupportBuffMs = Math.max(ally.priestSupportBuffMs, effect.durationMs);
        }
    }

    private getCorruptionBonusState(point: { readonly x: number; readonly y: number }): CorruptionBonusState {
        const stage = this.session.getSnapshot().corruption.stage;
        const corrupted = this.corruptionGrid.isCorrupted(point);
        if ((corrupted || stage === "hell-claims-all")
            && this.isCorruptionSuppressedAt(point, this.session.getSnapshot().activeTimeMs)) {
            return "suppressed";
        }
        return corrupted ? "active" : "inactive";
    }

    private isCorruptionEffectActiveAt(
        point: { readonly x: number; readonly y: number },
        activeTimeMs: number,
    ): boolean {
        return isCorruptionEffectActive(
            this.session.getSnapshot().corruption.stage,
            this.corruptionGrid.isCorrupted(point),
            this.isCorruptionSuppressedAt(point, activeTimeMs),
        );
    }

    private updateSpawns(): void {
        if (this.hellRootsFixture !== undefined) {
            const now = this.session.getSnapshot().activeTimeMs;
            while (this.hellRootsSpawnIndex < this.hellRootsFixture.spawns.length
                && this.hellRootsFixture.spawns[this.hellRootsSpawnIndex]!.atMs <= now) {
                const spawn = this.hellRootsFixture.spawns[this.hellRootsSpawnIndex++]!;
                if (this.enemies.length < this.performanceProfile.enemyLimit) {
                    const enemy = this.spawnEnemy(spawn.role, spawn.x, spawn.y);
                    this.hellRootsTelemetry?.record("enemy_spawned", now, { id: enemy.id, role: spawn.role, position: { x: spawn.x, y: spawn.y }, plannedAtMs: spawn.atMs });
                }
            }
            return;
        }
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        const update = this.crusadeDirector.prepareAdvance(activeTimeMs);
        this.crusadeDirector.maneuvers.advance(activeTimeMs, this.session.terrainEvents.state !== undefined || update.preparedTransition !== undefined);
        this.applyCrusadeDirectorUpdate(update);
        if (update.preparedTransition !== undefined) {
            this.balanceTelemetry?.record("phase-prepared", activeTimeMs, {
                phaseId: update.preparedTransition.phase.id,
                startsAtMs: update.preparedTransition.startsAtMs,
            });
            this.openGateDraft(update.preparedTransition.phase.name);
        }
    }

    private applyCrusadeDirectorUpdate(update: CrusadeDirectorUpdate): void {
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        if (update.announcement !== undefined) {
            this.game.events.emit(gameEvents.crusadePhaseAnnounced, { name: update.announcement });
            this.emitAudioCue("phase-change");
        }
        const rolesAtBatchStart = this.enemies.filter((enemy) => enemy.hp > 0).map((enemy) => enemy.role);
        const initialLivingCount = rolesAtBatchStart.length;
        const releasedSpawns = this.crusadePopulationGate.release(
            activeTimeMs,
            this.enemies.length,
            this.performanceProfile.enemyLimit,
            update.spawns,
            (batch, immediate) => {
                const maneuver = this.crusadeDirector.maneuvers.resolveBatch(batch, rolesAtBatchStart,
                    this.enemies.length + Math.max(0, rolesAtBatchStart.length - initialLivingCount),
                    this.performanceProfile.enemyLimit, this.performanceProfile.id, immediate);
                const resolved = maneuver ?? this.crusadeDirector.maneuvers.resolveOrdinaryBatch(
                    batch,
                    rolesAtBatchStart,
                    this.performanceProfile.id,
                    this.developmentScenario !== undefined,
                );
                rolesAtBatchStart.push(...resolved.map((spawn) => spawn.role));
                return resolved;
            },
        );
        for (const spawn of releasedSpawns) {
            if (this.enemies.length >= this.performanceProfile.enemyLimit) {
                continue;
            }
            const position = this.resolveSpawnPosition(spawn);
            this.spawnEnemy(spawn.role, position.x, position.y, {
                spawn,
                plannedRole: spawn.plannedRole ?? spawn.role,
            });
        }
        const summaries = this.crusadeDirector.maneuvers.summaries;
        this.doctrinePresentation ??= new DoctrinePresentation(document.getElementById("game")!,
            this.runMetaConfig.doctrine ?? baselineDoctrine, this.runMetaConfig.doctrineWarning);
        this.doctrinePresentation.render(activeTimeMs, summaries);
        const traceState = JSON.stringify(summaries);
        if (this.doctrineTraceState !== traceState) {
            this.doctrineTraceState = traceState;
            if (import.meta.env.DEV && this.doctrinePreset) console.info("[DOCTRINE_SMOKE]", JSON.stringify({ activeTimeMs, profile: this.performanceProfile.id, doctrine: this.runMetaConfig.doctrine, summaries }));
            this.balanceTelemetry?.record("doctrine-maneuvers", activeTimeMs, { doctrine: this.runMetaConfig.doctrine, summaries });
        }
    }

    private openGateDraft(phaseName: string): void {
        if (!this.session.prepareGateDraft()) {
            this.commitPreparedPhase();
            return;
        }
        this.phaseModalQueue.enqueue("gateDraft");
        this.pauseReasons.set("gateDraft", true);
        const payload: GateDraftOfferPayload = { cards: this.session.getGateDraftOffer(), phaseName };
        this.balanceTelemetry?.record("gate-draft-opened", this.session.getSnapshot().activeTimeMs, payload);
        this.registry.set(registryKeys.gateDraftOffer, payload);
        this.game.events.emit(gameEvents.gateDraftOfferChanged, payload);
        this.emitAudioCue("gate-draft");
        this.applyPauseState();
    }

    private readonly handleGateUpgradeChosen = (upgradeId: string): void => {
        const before = this.session.getSnapshot().gateFortifications;
        if (!this.session.chooseGateUpgrade(upgradeId)) {
            return;
        }
        this.balanceTelemetry?.record("gate-upgrade-selected", this.session.getSnapshot().activeTimeMs, {
            upgradeId,
            before,
            after: this.session.getSnapshot().gateFortifications,
        });
        this.gateDraftSelectionHandoff.begin();
        this.registry.remove(registryKeys.gateDraftOffer);
        this.game.events.emit(gameEvents.gateDraftOfferChanged, { cards: [], phaseName: "" });
    };

    private readonly handleGateDraftSelectionCompleted = (): void => {
        if (!this.gateDraftSelectionHandoff.complete(this.phaseModalQueue.next)) {
            return;
        }
        this.phaseModalQueue.complete("gateDraft");
        this.continuePhaseModalQueue();
    };

    private continuePhaseModalQueue(): void {
        if (hasRunEnded(this.session.getResult())) {
            this.phaseModalQueue.clear();
            this.crusadeDirector.cancelPreparedTransition();
            return;
        }
        const snapshot = this.session.getSnapshot();
        this.phaseModalQueue.synchronize({
            corruptionChoice: snapshot.corruption.pendingChoice,
            transformationCount: this.transformationRecoveryQueue.size,
            levelUp: snapshot.phase === "levelUp",
            notification: this.pendingGateAscension || this.pendingUpgradeUnlock !== undefined,
        });

        const next = this.phaseModalQueue.next;
        if (next === "corruptionChoice") {
            this.openCorruptionChoice();
            return;
        }
        if (next === "levelUp") {
            this.openUpgradeChoice();
            return;
        }
        if (next === "transformation") {
            this.phaseModalQueue.completeTransformation(this.transformationRecoveryQueue.size);
            this.applyPauseState();
            this.continuePhaseModalQueue();
            return;
        }
        if (next === "notification") {
            if (this.pendingGateAscension) {
                this.openGateAscension(true);
                return;
            }
            this.flushPendingUpgradeUnlock();
            this.phaseModalQueue.complete("notification");
            this.continuePhaseModalQueue();
            return;
        }
        if (next === undefined) {
            this.commitPreparedPhase();
        }
    }

    private commitPreparedPhase(): void {
        const committed = this.crusadeDirector.commitPreparedTransition();
        if (committed !== undefined && !hasRunEnded(this.session.getResult())) {
            this.applyCrusadeDirectorUpdate(committed);
            this.balanceTelemetry?.record("phase-committed", this.session.getSnapshot().activeTimeMs, {
                phaseId: committed.phase.id,
            });
            this.balanceTelemetry?.record(
                "snapshot",
                this.session.getSnapshot().activeTimeMs,
                this.createBalanceSnapshot(),
            );
        }
        this.pauseReasons.set("gateDraft", false);
        this.applyPauseState();
    }

    private spawnGabrielIfDue(): void {
        if (this.gabriel !== undefined || this.session.getSnapshot().activeTimeMs < gabrielSpawnTimeMs) {
            return;
        }
        this.gateRunSummaryState.captureGateHpAtGabriel(this.session.getSnapshot().gateHp);
        const image = this.physics.add.sprite(
            gatePosition.x,
            130,
            this.proceduralArt ? "gabriel-placeholder" : gabrielAnimationTextureKey,
        );
        if (this.proceduralArt) {
            image.setCircle(gabrielRadius);
        } else {
            this.setRasterCircle(image, 118, gabrielRadius);
        }
        image.setCollideWorldBounds(true).setDepth(3);
        this.physics.add.collider(image, this.gate);
        const animator = this.proceduralArt ? undefined : new GabrielAnimator(image);
        animator?.reset();
        animator?.trigger("entry", this.session.getSnapshot().activeTimeMs, 650);
        animator?.update(this.session.getSnapshot().activeTimeMs, false);
        const healthText = addLocalizedText(this, image.x, image.y - 78, "", {
            align: "center",
            color: "#fff0bd",
            fontFamily: "system-ui, sans-serif",
            fontSize: "18px",
            fontStyle: "bold",
            stroke: "#361b1b",
            strokeThickness: 5,
        }).setOrigin(0.5).setDepth(7);
        this.gabriel = {
            battle: new GabrielBattle(gabrielMaxHp * this.pactRunProfile.gabrielHpMultiplier),
            image,
            animator,
            healthText,
            attackSequence: 0,
            cooldownMs: gabrielAttackCooldownMs[1],
            telegraphMs: 0,
            attack: undefined,
            target: { x: this.leviathan.x, y: this.leviathan.y },
            phaseTwoHandled: false,
            phaseTwoPurgeMs: undefined,
            entryEscortPending: true,
            lastEscortAtMs: Number.NEGATIVE_INFINITY,
        };
        this.gabrielActionVfx?.play("entry", image, 240);
        this.retryGabrielEntryEscort();
        if (import.meta.env.DEV && new URLSearchParams(window.location.search).get("m11Smoke") === "1") {
            console.info("[M11_SMOKE]", JSON.stringify({ event: "gabriel-spawned", activeTimeMs: this.session.getSnapshot().activeTimeMs }));
        }
        this.game.events.emit(gameEvents.crusadePhaseAnnounced, { name: "SIR GABRIEL, THE UNBROKEN" });
        this.emitAudioCue("gabriel-event");
    }

    private updateGabriel(delta: number): number {
        const gabriel = this.gabriel;
        if (gabriel === undefined) {
            return 0;
        }
        const snapshot = gabriel.battle.snapshot;
        gabriel.healthText.setPosition(gabriel.image.x, gabriel.image.y - 78)
            .setText(`GABRIEL — FAZA ${snapshot.phase}\n${Math.ceil(snapshot.hp)} / ${snapshot.maxHp}`);
        if (snapshot.defeated) {
            gabriel.image.setVelocity(0, 0);
            return 0;
        }
        this.retryGabrielEntryEscort();
        if (snapshot.phase === 2 && !gabriel.phaseTwoHandled) {
            if (gabriel.phaseTwoPurgeMs === undefined) {
                gabriel.animator?.trigger(
                    "phase-two",
                    this.session.getSnapshot().activeTimeMs,
                    gabrielPhaseTwoPurgeTelegraphMs,
                );
                this.emitAudioCue("gabriel-event");
            }
            this.renderGabrielPhaseTwoPurgeTelegraph(gabriel);
            const purge = advanceGabrielPhaseTwoPurge(gabriel.phaseTwoPurgeMs, delta);
            gabriel.phaseTwoPurgeMs = purge.remainingMs;
            if (purge.resolve) {
                gabriel.phaseTwoHandled = true;
                this.clearCorruption(gabriel.image, gabrielCorruptionClearRadius);
                const escortCount = this.summonGabrielEscort("phase-two").spawnedCount;
                this.gabrielActionVfx?.play("purge", gabriel.image, gabrielCorruptionClearRadius * 2);
                this.emitAudioCue("gabriel-impact");
                this.cameras.main.flash(500, 255, 242, 170, false);
                if (import.meta.env.DEV && new URLSearchParams(window.location.search).get("m11Smoke") === "1") {
                    console.info("[M11_SMOKE]", JSON.stringify({
                        event: "phase-two",
                        escortCount,
                        corruptionCellsRemaining: this.corruptionGrid.size,
                    }));
                }
            }
        }
        this.summonGabrielEscort("periodic");
        if (gabriel.telegraphMs > 0 && gabriel.attack !== undefined) {
            this.renderGabrielTelegraph(gabriel);
            gabriel.image.setVelocity(0, 0);
            gabriel.animator?.update(this.session.getSnapshot().activeTimeMs, false);
            const telegraph = advanceGabrielAttackTelegraph(gabriel.telegraphMs, delta);
            gabriel.telegraphMs = telegraph.remainingMs;
            if (telegraph.resolve) {
                return this.resolveGabrielAttack(gabriel);
            }
            return 0;
        }
        gabriel.cooldownMs -= delta;
        if (gabriel.cooldownMs <= 0) {
            gabriel.attack = getGabrielAttack(gabriel.attackSequence++, snapshot.phase);
            gabriel.target = { x: this.leviathan.x, y: this.leviathan.y };
            gabriel.telegraphMs = gabrielAttackTelegraphMs[gabriel.attack];
            gabriel.animator?.trigger(
                gabriel.attack,
                this.session.getSnapshot().activeTimeMs,
                gabriel.telegraphMs,
            );
            this.emitAudioCue("gabriel-attack");
            return 0;
        }
        const velocity = velocityTowardsTarget(gabriel.image, this.leviathan, 68);
        gabriel.image.setVelocity(velocity.x, velocity.y);
        gabriel.animator?.update(this.session.getSnapshot().activeTimeMs, velocity.x !== 0 || velocity.y !== 0);
        return 0;
    }

    private renderGabrielTelegraph(gabriel: GabrielEntity): void {
        const attack = gabriel.attack!;
        const radius = attack === "wide-strike" ? gabrielWideStrikeRadius : gabrielAuraRadius;
        const progress = 1 - Math.max(0, gabriel.telegraphMs) / gabrielAttackTelegraphMs[attack];
        this.gabrielActionVfx?.renderTelegraph(attack, gabriel.image, gabriel.target, progress, radius);
    }

    private renderGabrielPhaseTwoPurgeTelegraph(gabriel: GabrielEntity): void {
        const remainingMs = gabriel.phaseTwoPurgeMs ?? gabrielPhaseTwoPurgeTelegraphMs;
        this.gabrielActionVfx?.renderPurge(
            gabriel.image,
            gabrielCorruptionClearRadius,
            1 - remainingMs / gabrielPhaseTwoPurgeTelegraphMs,
        );
    }

    private retryGabrielEntryEscort(): void {
        const gabriel = this.gabriel;
        if (gabriel === undefined || !gabriel.entryEscortPending) {
            return;
        }
        const result = this.summonGabrielEscort("entry");
        gabriel.entryEscortPending = !result.attempted;
    }

    private resolveGabrielAttack(gabriel: GabrielEntity): number {
        const attack = gabriel.attack!;
        const source = { x: gabriel.image.x, y: gabriel.image.y };
        let damage = 0;
        if (attack === "charge") {
            if (isPointInChargeLane(this.leviathan, gabriel.image, gabriel.target)) {
                damage = gabrielAttackDamage[attack];
            }
            gabriel.image.setPosition(gabriel.target.x, gabriel.target.y);
            this.gabrielActionVfx?.playAttack("charge", source, gabriel.target, 0);
        } else if (attack === "wide-strike") {
            const facing = { x: gabriel.target.x - gabriel.image.x, y: gabriel.target.y - gabriel.image.y };
            damage = isPointInWideStrike(this.leviathan, gabriel.image, facing) ? gabrielAttackDamage[attack] : 0;
            this.gabrielActionVfx?.playAttack("wide-strike", source, gabriel.target, gabrielWideStrikeRadius);
        } else if (attack === "beam") {
            damage = isPointInBeam(this.leviathan, gabriel.image, gabriel.target) ? gabrielAttackDamage[attack] : 0;
            this.gabrielActionVfx?.playAttack("beam", source, gabriel.target, 0);
        } else {
            for (const enemy of this.enemies) {
                if (distanceBetween(enemy.image, gabriel.image) <= gabrielAuraRadius) {
                    enemy.gabrielAuraBuffMs = Math.max(enemy.gabrielAuraBuffMs, gabrielAuraBuffDurationMs);
                }
            }
            damage = distanceBetween(this.leviathan, gabriel.image) <= gabrielAuraRadius ? gabrielAttackDamage[attack] : 0;
            this.gabrielActionVfx?.playAttack("aura", source, gabriel.target, gabrielAuraRadius);
        }
        this.emitAudioCue("gabriel-impact");
        gabriel.attack = undefined;
        gabriel.cooldownMs = gabrielAttackCooldownMs[gabriel.battle.snapshot.phase];
        return damage;
    }

    private summonGabrielEscort(trigger: GabrielEscortTrigger): GabrielEscortSpawnResult {
        const gabriel = this.gabriel;
        if (gabriel === undefined) {
            return { attempted: false, spawnedCount: 0 };
        }
        const resolution = resolveGabrielEscort(
            trigger,
            this.session.getSnapshot().activeTimeMs,
            this.enemies.length,
            this.performanceProfile.enemyLimit,
            gabriel.lastEscortAtMs,
        );
        gabriel.lastEscortAtMs = resolution.lastEscortAtMs;
        const resolvedRoles = resolveLimitedSpawnRoles(
            resolution.roles,
            this.enemies.filter((enemy) => enemy.hp > 0).map((enemy) => enemy.role),
            this.session.getSnapshot().activeTimeMs,
            this.performanceProfile.id,
            this.developmentScenario !== undefined,
        );
        for (const [index, role] of resolvedRoles.entries()) {
            const angle = index * Math.PI * 2 / resolution.roles.length;
            this.spawnEnemy(role, gabriel.image.x + Math.cos(angle) * 150, gabriel.image.y + Math.sin(angle) * 150);
        }
        if (resolvedRoles.length > 0) {
            this.gabrielActionVfx?.play("escort", gabriel.image, 300);
            this.emitAudioCue("gabriel-event");
        }
        return { attempted: resolution.attempted, spawnedCount: resolvedRoles.length };
    }

    private damageGabriel(
        damage: number,
        execution = false,
        displacement?: { x: number; y: number },
        source: "build" | "gate" | "debug" = "build",
        buildDamageSource: BrandDamageSource.LeviathanDirect
            | BrandDamageSource.LeviathanAutonomous
            | BrandDamageSource.CorruptionEnvironment
            = BrandDamageSource.LeviathanAutonomous,
    ): void {
        const gabriel = this.gabriel;
        if (gabriel === undefined) {
            return;
        }
        if (this.developmentLateGamePerformance && !this.performanceReported) {
            return;
        }
        const previousHp = gabriel.battle.snapshot.hp;
        const resolvedDamage = source === "build"
            ? this.resolveBrandDamage(gabriel.image, damage, buildDamageSource, undefined, true)
            : damage;
        const hunger = this.hungerBase.has(0);
        const result = gabriel.battle.applyDamage(resolvedDamage, execution, displacement);
        if (source !== "gate") this.recordOutgoingDamage(0, source === "debug" ? "debug" : buildDamageSource, previousHp, result.hp);
        if (source === "build" && !hunger) {
            const baseDamageDealt = Math.min(
                previousHp,
                Math.max(0, damage) * getBossDamageSourceScalar(buildDamageSource),
            );
            this.gateRunSummaryState.damage.recordAttributedDamage(
                "gate_brand_amplification",
                Math.max(0, previousHp - result.hp - baseDamageDealt),
            );
        }
        if (source === "build" && this.isGameplayValidation()) {
            this.scenarioBossBuildDamage += previousHp - result.hp;
        }
        if (result.hp > 0 && !result.enteredPhaseTwo) {
            gabriel.animator?.trigger("hit", this.session.getSnapshot().activeTimeMs);
        }
    }

    private resolveSpawnPosition(spawn: CrusadeSpawnRequest): { readonly x: number; readonly y: number } {
        if (spawn.placement === "initial-assault") {
            const distance = 520;
            const lateralOffset = (spawn.edgeOffset - 0.5) * 180;
            switch (spawn.edge) {
                case "top": return { x: this.leviathan.x + lateralOffset, y: this.leviathan.y - distance };
                case "right": return { x: this.leviathan.x + distance, y: this.leviathan.y + lateralOffset };
                case "bottom": return { x: this.leviathan.x + lateralOffset, y: this.leviathan.y + distance };
                case "left": return { x: this.leviathan.x - distance, y: this.leviathan.y + lateralOffset };
            }
        }
        const horizontal = 180 + spawn.edgeOffset * (worldWidth - 360);
        const vertical = 180 + spawn.edgeOffset * (worldHeight - 360);
        switch (spawn.edge) {
            case "top": return { x: horizontal, y: 120 };
            case "right": return { x: worldWidth - 120, y: vertical };
            case "bottom": return { x: horizontal, y: worldHeight - 120 };
            case "left": return { x: 120, y: vertical };
        }
    }

    private spawnEnemy(
        role: EnemyRole,
        x: number,
        y: number,
        provenance?: Readonly<{ spawn: CrusadeSpawnRequest; plannedRole: EnemyRole }>,
    ): EnemyEntity {
        const definition = enemyDefinitions[role];
        const texture = this.proceduralArt ? `${role}-placeholder` : enemyTextureKeys[role];
        const image = this.enemyPool.get(x, y, texture) as Phaser.Physics.Arcade.Sprite | null;
        if (image === null) {
            throw new Error(`Pula przeciwników ${this.performanceProfile.id} została wyczerpana.`);
        }
        image.enableBody(true, x, y, true, true).setTexture(texture).clearTint().setAlpha(1).setScale(1);
        this.setRasterCircle(image, getEnemyDisplayWidth(role, this.proceduralArt), definition.collisionRadius);
        image.setCollideWorldBounds(true).setDepth(2);
        const animator = this.proceduralArt ? undefined : new EnemyAnimator(image, role);
        animator?.reset();
        animator?.update(this.session.getSnapshot().activeTimeMs, false, false);
        const enemy: EnemyEntity = {
            id: this.nextEnemyId++,
            role,
            image,
            animator,
            hp: definition.maxHp,
            attackCooldownMs: 300,
            hitFlashMs: 0,
            targetClass: resolveTargetClass(role),
            soulsValue: definition.soulsValue,
            broodInfected: false,
            deathProvenance: "standard",
            abilityCooldownMs: this.isPressureAbilityRole(role)
                ? resolveFirstEnemyAbilityCooldown(role, this.abilityRandom.next())
                : Number.POSITIVE_INFINITY,
            abilityPlannedAtMs: undefined,
            abilityTelegraph: undefined,
            abilityActiveMs: 0,
            abilityTarget: undefined,
            abilityUseCount: 0,
            priestSupportBuffMs: 0,
            gabrielAuraBuffMs: 0,
            gateSlowRemainingMs: 0,
            gateSlowMultiplier: 1,
            plannedRole: provenance?.plannedRole ?? role,
            phaseId: provenance?.spawn.phaseId ?? this.session.getSnapshot().crusadePhaseId,
            groupKind: provenance?.spawn.groupKind ?? "runtime",
        };
        this.damageTargetIds.set(image, enemy.id);
        this.enemies.push(enemy);
        this.balanceTelemetry?.record("enemy-spawned", this.session.getSnapshot().activeTimeMs, {
            enemyId: enemy.id,
            role: enemy.role,
            plannedRole: enemy.plannedRole,
            targetClass: enemy.targetClass,
            phaseId: enemy.phaseId,
            groupKind: enemy.groupKind,
            roleFallback: enemy.role !== enemy.plannedRole,
        });
        return enemy;
    }

    private isPressureAbilityRole(role: EnemyRole): role is PressureAbilityRole {
        return role === "longbowman" || role === "priest" || role === "exorcist"
            || role === "paladin" || role === "siege-engine";
    }

    private createDamageSource(
        enemy: EnemyEntity,
        kind: BalanceDamageSourceV1["kind"],
        attackId: string,
    ): BalanceDamageSourceV1 {
        return {
            kind,
            attackerId: enemy.id,
            role: enemy.role,
            attackId,
            phaseId: enemy.phaseId,
            groupKind: enemy.groupKind,
        };
    }

    private createEnemyAttack(
        enemy: EnemyEntity,
        target: EnemyAttack["target"],
        damage: number,
        sourceKind: NonNullable<EnemyAttack["sourceKind"]>,
        attackId: string,
        impactPoint?: Readonly<{ x: number; y: number }>,
        presentBasicImpact = true,
    ): EnemyAttack {
        if (attackId.endsWith("-basic") && presentBasicImpact) {
            const point = impactPoint ?? (target === "gate" ? gatePosition : this.leviathan);
            this.enemyActionVfx?.playImpact(enemy.role, point, 82);
            this.time.delayedCall(60, () => this.emitAudioCue(this.getEnemyImpactCue(enemy.role)));
        }
        return {
            target,
            damage,
            attackerId: enemy.id,
            sourceKind,
            attackId,
            role: enemy.role,
            phaseId: enemy.phaseId,
            groupKind: enemy.groupKind,
        };
    }

    private playEnemyAttackPresentation(enemy: EnemyEntity, activeTimeMs: number): void {
        enemy.animator?.trigger("attack", activeTimeMs);
        this.emitAudioCue(this.getEnemyAttackCue(enemy.role));
    }

    private getEnemyAttackCue(role: EnemyRole): AudioCue {
        if (role === "penitent" || role === "crusader" || role === "templar") {
            return "infantry-attack";
        }
        if (role === "paladin" || role === "siege-engine") {
            return "heavy-attack";
        }
        return "ranged-support-attack";
    }

    private getEnemyImpactCue(role: EnemyRole): AudioCue {
        if (role === "penitent" || role === "crusader" || role === "templar") {
            return "infantry-impact";
        }
        if (role === "paladin" || role === "siege-engine") {
            return "heavy-impact";
        }
        return "ranged-support-impact";
    }

    private startBalanceTelemetry(): void {
        if (!import.meta.env.DEV || this.developmentScenario !== undefined || this.presentationShowcase !== undefined
            || this.developmentRunPolicy !== undefined || this.performanceMeasurementMode !== undefined) {
            return;
        }
        const parameters = new URLSearchParams(window.location.search);
        if ([...parameters.keys()].some((key) => /^m\d+Smoke$/.test(key))) {
            return;
        }
        const snapshot = this.session.getSnapshot();
        this.balanceTelemetry = new BalanceTelemetryRecorder({
            schemaVersion: balanceRunSchemaVersion,
            runKey: createBalanceRunKey(),
            runId: snapshot.runId,
            seed: this.runSeed.root,
            seedSource: this.replaySeed === undefined ? "random" : "replay",
            profile: this.performanceProfile.id,
            viewport: { width: window.innerWidth, height: window.innerHeight },
            deviceClass: this.performanceProfile.id,
            appVersion: __APP_VERSION__,
            sourceRevision: __SOURCE_REVISION__,
            sourceDirty: __SOURCE_DIRTY__,
            sourceFingerprint: __SOURCE_FINGERPRINT__,
            balanceRevision,
            startedAt: new Date().toISOString(),
            status: "active",
            checkpointSequence: 0,
            checkpointActiveTimeMs: 0,
        }, new LocalBalanceTelemetrySink());
        this.balanceTelemetry.start();
        this.balanceTelemetry.record("doctrine-maneuvers", snapshot.activeTimeMs, { doctrine: this.runMetaConfig.doctrine, summaries: this.crusadeDirector.maneuvers.summaries });
        this.balanceTelemetry.record("phase-committed", 0, { phaseId: snapshot.crusadePhaseId });
        this.balanceTelemetry.record("snapshot", 0, this.createBalanceSnapshot());
    }

    private captureBalanceTelemetry(): void {
        const recorder = this.balanceTelemetry;
        if (recorder === undefined) {
            return;
        }
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        const snapshot = this.session.getSnapshot();
        for (const threshold of snapshot.corruption.thresholds.filter(({ reached }) => reached)) {
            if (!this.telemetryCorruptionThresholds.has(threshold.coverage)) {
                this.telemetryCorruptionThresholds.add(threshold.coverage);
                recorder.record("progression-threshold", activeTimeMs, {
                    kind: "corruption",
                    coverage: threshold.coverage,
                });
            }
        }
        if (!this.telemetryGateAscended && snapshot.gateFortifications.ascended) {
            this.telemetryGateAscended = true;
            recorder.record("progression-threshold", activeTimeMs, { kind: "gate-ascension" });
        }
        recorder.capture(activeTimeMs, () => this.createBalanceSnapshot());
    }

    private hasTransferredBrand(id: number, target: { x: number; y: number }): boolean {
        const snapshot = this.session.getSnapshot();
        return this.session.synergies.has("hunger-of-ruin") && this.hungerOfRuin.has(id, snapshot.activeTimeMs)
            && !isBrandOfRuinMarked(snapshot.gateFortifications.upgrades.brand_of_ruin ?? 0, gateBounds, target);
    }

    private recordOutgoingDamage(targetId: number, sourceId: string, beforeHp: number, afterHp: number): void {
        const base = this.hungerBase.get(targetId);
        this.hungerBase.delete(targetId);
        let bonus = 0;
        if (base !== undefined) {
            const enemy = this.enemies.find(candidate => candidate.id === targetId);
            const baseAfter = targetId === 0 ? Math.max(0, beforeHp - base.damage)
                : enemy === undefined ? afterHp : applyEnemyDamage(enemy.role, beforeHp, base.damage, base.ignoresArmor);
            bonus = Math.max(0, Math.min(beforeHp - afterHp, baseAfter - afterHp));
        }
        const now = this.session.getSnapshot().activeTimeMs;
        const hit = this.outgoingDamage.record(targetId, sourceId, beforeHp, afterHp, bonus);
        if (hit !== undefined) this.balanceTelemetry?.record("enemy-damage", now, hit);
        if (bonus > 0) {
            this.session.synergies.counters.get("hunger-of-ruin")!.damage += bonus;
            const sourceCounter = this.session.synergies.counters.get(sourceId as import("../progression/Synergies").SynergyId);
            if (sourceCounter !== undefined) sourceCounter.damage -= bonus;
        }
    }

    private captureSynergyPoolPeaks(): void {
        this.synergyPoolPeaks.marks = Math.max(this.synergyPoolPeaks.marks, this.hungerOfRuin.marks.size);
        this.synergyPoolPeaks.defenders = Math.max(this.synergyPoolPeaks.defenders, this.livingArtillery.units.length);
        this.synergyPoolPeaks.burns = Math.max(this.synergyPoolPeaks.burns, this.scorchedChains.burns.size);
        this.synergyPoolPeaks.trails = Math.max(this.synergyPoolPeaks.trails, this.scorchedChains.trails.length);
        this.synergyPoolPeaks.spores = Math.max(this.synergyPoolPeaks.spores, this.doomSpores.spores.length);
    }

    private createBalanceSnapshot(): BalanceSnapshotV1 {
        const snapshot = this.session.getSnapshot();
        const ledger = this.soulLedger.getSnapshot();
        const byRole: Record<string, number> = {};
        const byTargetClass: Record<string, number> = {};
        let inGateRange = 0;
        let readyToAttackGate = 0;
        for (const enemy of this.enemies.filter(({ hp }) => hp > 0)) {
            byRole[enemy.role] = (byRole[enemy.role] ?? 0) + 1;
            byTargetClass[enemy.targetClass] = (byTargetClass[enemy.targetClass] ?? 0) + 1;
            if (this.telemetryGateAttackers.has(enemy.id)) {
                if (isGateAttackInRange(this.telemetryGateAttackers, enemy.id, enemy.image, getEnemyGateAttackRange(enemy.role))) {
                    inGateRange += 1;
                    if (enemy.attackCooldownMs <= 0 || enemy.role === "siege-engine" && enemy.abilityCooldownMs <= 0) {
                        readyToAttackGate += 1;
                    }
                }
            }
        }
        const gateDamage = this.gateRunSummaryState.damage.getDamageBySource();
        const contributions: Record<string, number> = { ...gateDamage };
        contributions.soulFurnaceHealing = snapshot.gateFortifications.soulFurnaceHealing;
        contributions.soulWardAbsorbed = snapshot.gateFortifications.soulWardAbsorbed;
        contributions.enemiesPulled = this.chainsOfDamnationRuntime.getEnemiesPulled();
        contributions.enemiesKnockedBack = this.infernalPulseRuntime.getEnemiesKnockedBack();
        contributions.enemiesDevoured = this.mawBeneathGateRuntime.getEnemiesDevoured();
        const awakens = [
            ...(snapshot.gluttonyAwakened ? ["gluttony"] : []),
            ...(snapshot.abyssAwakened ? ["abyss"] : []),
            ...(snapshot.hellspawnAwakened ? ["hellspawn"] : []),
        ];
        return {
            terrainEvents: this.session.terrainEvents.summaries.map(summary => ({ ...summary })),
            synergies: {
                enabled: this.session.synergies.enabled,
                counters: Object.fromEntries([...this.session.synergies.counters].map(([id, counter]) => [id, { ...counter }])),
                peaks: { ...this.synergyPoolPeaks },
                damageBySource: this.outgoingDamage.snapshot(),
            },
            phaseId: snapshot.crusadePhaseId,
            paused: this.pauseReasons.isPaused,
            leviathan: { hp: snapshot.leviathanHp, maxHp: snapshot.leviathanMaxHp },
            gate: {
                hp: snapshot.gateHp,
                maxHp: snapshot.gateMaxHp,
                soulWard: snapshot.gateFortifications.soulWardHp,
            },
            distanceToGate: distanceToGateOutline(this.leviathan, gateBounds),
            population: {
                byRole,
                byTargetClass,
                assignedToGate: this.telemetryGateAttackers.size,
                inGateRange,
                readyToAttackGate,
            },
            souls: {
                produced: ledger.soulsProduced,
                collected: ledger.soulsCollected,
                remaining: ledger.soulsCurrentlyOnArena,
                lost: ledger.soulsLost,
            },
            progression: {
                level: snapshot.level,
                pathPoints: snapshot.pathPoints,
                upgradeRanks: snapshot.upgradeRanks,
                awakens,
                ...(snapshot.ascendantPath === undefined ? {} : { ascendant: snapshot.ascendantPath }),
                corruption: {
                    current: snapshot.corruption.currentCoverage,
                    maximum: snapshot.corruption.maximumCoverage,
                    stage: snapshot.corruption.stage,
                    ...(snapshot.corruption.specialization === undefined
                        ? {}
                        : { specialization: snapshot.corruption.specialization }),
                },
                gate: {
                    upgrades: snapshot.gateFortifications.upgrades,
                    ascended: snapshot.gateFortifications.ascended,
                    contributions,
                },
            },
        };
    }

    private recordObjectiveDamage(
        attacks: readonly EnemyAttack[],
        gabrielDamage: number,
        before: RunSnapshot,
        after: RunSnapshot,
    ): void {
        const recorder = this.balanceTelemetry;
        if (recorder === undefined) {
            return;
        }
        const activeTimeMs = after.activeTimeMs;
        const sources: Array<{ attack: EnemyAttack; source: BalanceDamageSourceV1 }> = attacks
            .filter(({ damage }) => damage > 0)
            .map((attack) => ({
                attack,
                source: {
                    kind: attack.sourceKind ?? (attack.role === "longbowman" ? "ranged" : "melee"),
                    attackerId: attack.attackerId ?? -1,
                    role: attack.role ?? "unknown",
                    attackId: attack.attackId ?? "unknown",
                    phaseId: attack.phaseId ?? before.crusadePhaseId,
                    groupKind: attack.groupKind ?? "runtime",
                },
            }));
        if (gabrielDamage > 0) {
            sources.push({
                attack: { target: "leviathan", damage: gabrielDamage },
                source: {
                    kind: "gabriel",
                    attackerId: "gabriel",
                    role: "boss",
                    attackId: this.gabriel?.attack ?? "gabriel-attack",
                    phaseId: before.crusadePhaseId,
                    groupKind: "boss",
                },
            });
        }
        for (const target of ["leviathan", "gate"] as const) {
            const targetSources = sources.filter(({ attack }) => attack.target === target);
            const nominalTotal = targetSources.reduce((total, { attack }) => total + attack.damage, 0);
            if (nominalTotal <= 0) {
                continue;
            }
            const scaledSources = targetSources.map(({ attack, source }) => {
                const pactMultiplier = target === "gate" ? 1
                    : source.kind === "gabriel"
                        ? this.pactRunProfile.gabrielDamageMultiplier
                        : this.pactRunProfile.enemyLeviathanDamageMultiplier;
                const balanceMultiplier = target === "gate"
                    ? playtestBalanceProfile.incomingGateDamageMultiplier
                    : playtestBalanceProfile.incomingLeviathanDamageMultiplier;
                return { attack, source, scaledDamage: scaleIncomingDamage(attack.damage * pactMultiplier, balanceMultiplier) };
            });
            const scaledTotal = scaledSources.reduce((total, source) => total + source.scaledDamage, 0);
            const hpBefore = target === "gate" ? before.gateHp : before.leviathanHp;
            const hpAfter = target === "gate" ? after.gateHp : after.leviathanHp;
            const hpDamageTotal = Math.max(0, hpBefore - hpAfter);
            const wardBefore = before.gateFortifications.soulWardHp;
            const wardAfter = after.gateFortifications.soulWardHp;
            const wardTotal = target === "gate" ? Math.max(0, wardBefore - wardAfter) : 0;
            for (const { attack, source, scaledDamage } of scaledSources) {
                const share = scaledTotal > 0 ? scaledDamage / scaledTotal : 0;
                const payload: ObjectiveDamagePayloadV1 = {
                    target,
                    source,
                    nominalDamage: attack.damage,
                    scaledDamage,
                    blockedDamage: Math.max(0, scaledDamage - hpDamageTotal * share - wardTotal * share),
                    wardAbsorbed: wardTotal * share,
                    hpDamage: hpDamageTotal * share,
                    distanceToGate: distanceToGateOutline(this.leviathan, gateBounds),
                    assignedToGate: typeof source.attackerId === "number" && this.telemetryGateAttackers.has(source.attackerId),
                    inRange: typeof source.attackerId === "number" && this.telemetryGateAttackers.has(source.attackerId),
                    ready: true,
                };
                recorder.record("objective-damage", activeTimeMs, payload);
                if (payload.wardAbsorbed > 0) {
                    recorder.record("ward-absorbed", activeTimeMs, { target, source, amount: payload.wardAbsorbed });
                }
            }
        }
    }

    private recordObjectiveHealing(
        target: "leviathan" | "gate",
        sourceId: string,
        amount: number,
        activeTimeMs: number,
    ): void {
        this.balanceTelemetry?.record("objective-healing", activeTimeMs, { target, sourceId, amount });
    }

    private recordSoulsChanged(kind: "produced" | "collected", amount: number): void {
        const ledger = this.soulLedger.getSnapshot();
        this.balanceTelemetry?.record("souls-changed", this.session.getSnapshot().activeTimeMs, {
            kind,
            amount,
            produced: ledger.soulsProduced,
            collected: ledger.soulsCollected,
            remaining: ledger.soulsCurrentlyOnArena,
            lost: ledger.soulsLost,
        });
    }

    private toProgressionTelemetry(snapshot: RunSnapshot): BalanceSnapshotV1["progression"] {
        const current = this.createBalanceSnapshot().progression;
        return {
            ...current,
            level: snapshot.level,
            pathPoints: snapshot.pathPoints,
            upgradeRanks: snapshot.upgradeRanks,
            awakens: [
                ...(snapshot.gluttonyAwakened ? ["gluttony"] : []),
                ...(snapshot.abyssAwakened ? ["abyss"] : []),
                ...(snapshot.hellspawnAwakened ? ["hellspawn"] : []),
            ],
            ...(snapshot.ascendantPath === undefined ? {} : { ascendant: snapshot.ascendantPath }),
            corruption: {
                current: snapshot.corruption.currentCoverage,
                maximum: snapshot.corruption.maximumCoverage,
                stage: snapshot.corruption.stage,
                ...(snapshot.corruption.specialization === undefined
                    ? {}
                    : { specialization: snapshot.corruption.specialization }),
            },
            gate: {
                ...current.gate,
                upgrades: snapshot.gateFortifications.upgrades,
                ascended: snapshot.gateFortifications.ascended,
            },
        };
    }

    private recordProgressionThresholds(before: RunSnapshot, after: RunSnapshot): void {
        const activeTimeMs = after.activeTimeMs;
        for (const path of ["gluttony", "abyss", "hellspawn"] as const) {
            const key = `${path}Awakened` as const;
            if (!before[key] && after[key]) {
                this.balanceTelemetry?.record("progression-threshold", activeTimeMs, { kind: "awakens", path });
            }
        }
        if (before.ascendantPath === undefined && after.ascendantPath !== undefined) {
            this.balanceTelemetry?.record("progression-threshold", activeTimeMs, {
                kind: "ascendant",
                path: after.ascendantPath,
            });
        }
        const selectedUpgrade = Object.keys(after.upgradeRanks).find((id) =>
            (after.upgradeRanks[id] ?? 0) > (before.upgradeRanks[id] ?? 0)
                && isHybridUpgrade(availableUpgrades.find((upgrade) => upgrade.id === id)!));
        if (selectedUpgrade !== undefined) {
            this.balanceTelemetry?.record("progression-threshold", activeTimeMs, {
                kind: "hybrid",
                upgradeId: selectedUpgrade,
            });
        }
    }

    private setEnemyVisualScale(enemy: EnemyEntity, multiplier: number): void {
        const definition = enemyDefinitions[enemy.role];
        const displayWidth = getEnemyDisplayWidth(enemy.role, this.proceduralArt) * multiplier;
        this.setRasterCircle(enemy.image, displayWidth, definition.collisionRadius);
    }

    private installDevelopmentM9Smoke(): void {
        if (!import.meta.env.DEV || new URLSearchParams(window.location.search).get("m9Smoke") !== "1") {
            return;
        }
        this.leviathan.setPosition(140, 300);
        const edgeLongbowman = this.spawnEnemy("longbowman", enemyDefinitions.longbowman.collisionRadius, 390);
        const fallbackLongbowman = this.spawnEnemy("longbowman", worldWidth - 120, gatePosition.y);
        const templar = this.spawnEnemy("templar", 260, 300);
        this.developmentM9SmokeState = {
            edgeLongbowman,
            fallbackLongbowman,
            templar,
            templarStartingHp: templar.hp,
            reported: false,
        };
    }

    private installDevelopmentM10Smoke(): void {
        if (!import.meta.env.DEV || new URLSearchParams(window.location.search).get("m10Smoke") !== "1") {
            return;
        }
        const roles = [
            this.spawnEnemy("priest", gatePosition.x - 380, gatePosition.y - 220),
            this.spawnEnemy("exorcist", gatePosition.x + 380, gatePosition.y - 220),
            this.spawnEnemy("paladin", this.leviathan.x + 520, this.leviathan.y),
            this.spawnEnemy("siege-engine", gatePosition.x - 205, gatePosition.y),
        ];
        this.developmentM10SmokeState = { roles, reported: false };
    }

    private installDevelopmentM13Scenario(): void {
        if (this.developmentScenario === undefined || this.developmentScenarioMode?.kind === "anti-camping") {
            return;
        }
        const roles: readonly EnemyRole[] = this.developmentScenarioMode?.kind === "validation"
            ? ["siege-engine"]
            : ["crusader", "longbowman", "templar", "priest", "exorcist", "paladin", "siege-engine", "penitent"];
        this.leviathan.setPosition(gatePosition.x, 360);
        const desiredCount = Math.min(
            this.performanceProfile.enemyLimit - 2,
            this.developmentScenarioMode?.kind === "validation" ? 1 : 28,
        );
        for (let index = 0; index < desiredCount; index += 1) {
            const angle = index * Math.PI * 2 / desiredCount;
            const radius = 380 + (index % 3) * 115;
            this.spawnEnemy(
                roles[index % roles.length]!,
                Phaser.Math.Clamp(gatePosition.x + Math.cos(angle) * radius, 100, worldWidth - 100),
                Phaser.Math.Clamp(gatePosition.y + Math.sin(angle) * radius, 100, worldHeight - 100),
            );
        }
    }

    private reportDevelopmentM10Smoke(): void {
        const smoke = this.developmentM10SmokeState;
        if (!import.meta.env.DEV || smoke === undefined || smoke.reported
            || this.session.getSnapshot().crusadePhaseId !== "last-crusade") {
            return;
        }
        smoke.reported = true;
        console.info("[M10_SMOKE]", JSON.stringify({
            phase: this.session.getSnapshot().crusadePhaseName,
            roles: smoke.roles.map((enemy) => enemy.role),
            siegeObjective: chooseEnemyObjective("siege-engine", smoke.roles[3]!.image, this.leviathan, enemyBlockDistance),
            activeEnemyCapRespected: this.enemies.length <= this.performanceProfile.enemyLimit,
        }));
    }

    private reportDevelopmentM9Smoke(): void {
        if (!import.meta.env.DEV) {
            return;
        }
        const smoke = this.developmentM9SmokeState;
        if (smoke === undefined || smoke.reported || this.session.getSnapshot().crusadePhaseId !== "consecrated-host") {
            return;
        }
        const templarDamage = smoke.templarStartingHp - smoke.templar.hp;
        if (templarDamage <= 0) {
            return;
        }
        const armoredHitDamage = 30 * enemyDefinitions.templar.damageTakenMultiplier;
        const hitCount = Math.round(templarDamage / armoredHitDamage);
        const fallbackDefinition = enemyDefinitions.longbowman;
        const fallbackObjective = chooseEnemyObjective(
            "longbowman",
            smoke.fallbackLongbowman.image,
            this.leviathan,
            enemyBlockDistance,
            {
                leviathanInContact: distanceBetween(smoke.fallbackLongbowman.image, this.leviathan)
                    <= fallbackDefinition.leviathanContactRange!,
            },
        );
        smoke.reported = true;
        console.info("[M9_SMOKE]", JSON.stringify({
            phase: this.session.getSnapshot().crusadePhaseName,
            edgeLongbowmanContained: smoke.edgeLongbowman.image.x >= enemyDefinitions.longbowman.collisionRadius,
            fallbackObjective,
            templarArmorObserved: Math.abs(templarDamage - hitCount * armoredHitDamage) < 0.01,
            templarDamage,
        }));
    }

    private spawnSoul(x: number, y: number, baseValue: number): void {
        const value = scaleSoulsReward(baseValue, playtestBalanceProfile.soulsRewardMultiplier);
        if (value <= 0) {
            return;
        }
        this.soulLedger.recordProduced(value);
        this.recordSoulsChanged("produced", value);
        const decision = decideSoulSpawn(
            x,
            y,
            this.souls.map((soul) => ({ id: soul.id, x: soul.image.x, y: soul.image.y })),
            this.performanceProfile.soulLimit,
            120,
        );
        if (decision.kind === "merge") {
            const target = this.souls.find((soul) => soul.id === decision.targetId)!;
            target.value += value;
            this.applySoulPresentation(target);
            return;
        }
        if (decision.kind === "collect-directly") {
            this.collectSoulValue(value);
            return;
        }
        const texture = this.proceduralArt ? "soul-placeholder" : worldTextureKeys.soul;
        const image = this.soulPool.get(x, y, texture) as Phaser.Physics.Arcade.Image | null;
        if (image === null) {
            const target = decideSoulSpawn(x, y, this.souls.map((soul) => ({
                id: soul.id,
                x: soul.image.x,
                y: soul.image.y,
            })), 0, 120);
            if (target.kind === "merge") {
                const soul = this.souls.find((candidate) => candidate.id === target.targetId)!;
                soul.value += value;
                this.applySoulPresentation(soul);
            } else {
                this.collectSoulValue(value);
            }
            return;
        }
        image.enableBody(true, x, y, true, true).setDepth(2);
        if (this.proceduralArt) {
            image.setScale(1);
            image.setCircle(10);
        } else {
            this.setRasterCircle(image, 30, 10);
        }
        const soul = { id: this.nextSoulId++, image, baseScale: image.scaleX, value };
        this.souls.push(soul);
        this.applySoulPresentation(soul);
    }

    private updateSouls(_delta: number): void {
        const remaining: SoulEntity[] = [];
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        for (const soul of this.souls) {
            const distance = distanceBetween(soul.image, this.leviathan);
            if (distance <= 48) {
                this.tweens.killTweensOf(soul.image);
                soul.image.disableBody(true, true);
                const previousLevel = this.session.getSnapshot().level;
                this.collectSoulValue(soul.value);
                this.emitAudioCue("souls");
                if (this.session.getSnapshot().level > previousLevel) {
                    this.emitAudioCue("level-up");
                }
            } else {
                const presentation = getSoulPresentation(soul.value);
                soul.image.setScale(getSoulAnimatedScale(soul.baseScale, presentation, activeTimeMs, soul.id));
                if (distance <= (activeTimeMs < this.session.terrainMagnetUntil ? 720 : 230)) {
                    const velocity = velocityTowardsTarget(soul.image, this.leviathan, activeTimeMs < this.session.terrainMagnetUntil ? 650 : 420);
                    soul.image.setVelocity(velocity.x, velocity.y);
                } else {
                    soul.image.setVelocity(0, 0);
                }
                remaining.push(soul);
            }
        }
        this.souls = remaining;
    }

    private collectSoulValue(value: number): void {
        this.soulLedger.recordCollected(value);
        this.session.collectSouls(value);
        this.recordSoulsChanged("collected", value);
    }

    private applySoulPresentation(soul: SoulEntity): void {
        const presentation = getSoulPresentation(soul.value);
        this.tweens.killTweensOf(soul.image);
        soul.image.setScale(getSoulAnimatedScale(
            soul.baseScale,
            presentation,
            this.session.getSnapshot().activeTimeMs,
            soul.id,
        ));
    }

    private openUpgradeChoice(): void {
        this.pauseReasons.set("levelUp", true);
        this.applyPauseState();
        const payload = { cards: this.session.getUpgradeOffer() };
        this.balanceTelemetry?.record("upgrade-offered", this.session.getSnapshot().activeTimeMs, {
            cards: payload.cards,
            state: this.createBalanceSnapshot().progression,
        });
        this.registry.set(registryKeys.upgradeOffer, payload);
        this.game.events.emit(gameEvents.upgradeOfferChanged, payload);
    }

    private openCorruptionChoice(): void {
        this.pauseReasons.set("corruptionChoice", true);
        this.pauseReasons.set("levelUp", false);
        this.registry.remove(registryKeys.upgradeOffer);
        this.game.events.emit(gameEvents.upgradeOfferChanged, { cards: [] });
        this.registry.set(registryKeys.corruptionChoice, corruptionChoicePayload);
        this.game.events.emit(gameEvents.corruptionChoiceChanged, corruptionChoicePayload);
        this.balanceTelemetry?.record("corruption-offered", this.session.getSnapshot().activeTimeMs, {
            options: corruptionChoicePayload.options,
            state: this.createBalanceSnapshot().progression.corruption,
        });
        this.applyPauseState();
    }

    private readonly handleUpgradeChosen = (upgradeId: string): void => {
        const before = this.session.getSnapshot();
        const offer = [...this.session.getUpgradeOffer()];
        const selectedCard = offer.find((card) => card.id === upgradeId);
        if (!this.session.chooseUpgrade(upgradeId)) {
            return;
        }
        if (selectedCard?.core && selectedCard.currentRank === 0) {
            this.pendingUpgradeUnlock = mergeUpgradeUnlockPayload(this.pendingUpgradeUnlock, {
                coreName: selectedCard.name,
                unlockedNames: this.session.getLastUnlockedUpgradeNames(),
            });
        }
        const after = this.session.getSnapshot();
        this.balanceTelemetry?.record("upgrade-selected", after.activeTimeMs, {
            upgradeId,
            offer,
            before: this.toProgressionTelemetry(before),
            after: this.toProgressionTelemetry(after),
        });
        this.recordProgressionThresholds(before, after);
        for (const path of ["gluttony", "abyss", "hellspawn"] as const) {
            if (!before[`${path}Awakened`] && after[`${path}Awakened`]) this.pendingTransformationPaths.push(path);
        }
        this.transformationRecoveryQueue.observe({
            gluttonyAwakened: before.gluttonyAwakened,
            abyssAwakened: before.abyssAwakened,
            hellspawnAwakened: before.hellspawnAwakened,
            ascendant: before.ascendantPath !== undefined,
        }, {
            gluttonyAwakened: after.gluttonyAwakened,
            abyssAwakened: after.abyssAwakened,
            hellspawnAwakened: after.hellspawnAwakened,
            ascendant: after.ascendantPath !== undefined,
        });
        if ((!before.gluttonyAwakened && after.gluttonyAwakened)
            || (!before.abyssAwakened && after.abyssAwakened)
            || (!before.hellspawnAwakened && after.hellspawnAwakened)) {
            this.emitAudioCue("awakens");
        }
        if (before.ascendantPath === undefined && after.ascendantPath !== undefined) {
            this.emitAudioCue("ascendant");
        }
        if (this.pauseReasons.has("gateDraft")) {
            this.pauseReasons.set("levelUp", false);
            this.registry.remove(registryKeys.upgradeOffer);
            this.game.events.emit(gameEvents.upgradeOfferChanged, { cards: [] });
            this.phaseModalQueue.complete("levelUp");
            this.continuePhaseModalQueue();
            return;
        }
        if (after.corruption.pendingChoice) {
            this.openCorruptionChoice();
            return;
        }
        const hasNextChoice = after.phase === "levelUp";
        this.pauseReasons.set("levelUp", hasNextChoice);
        if (hasNextChoice) {
            const payload = { cards: this.session.getUpgradeOffer() };
            this.registry.set(registryKeys.upgradeOffer, payload);
            this.game.events.emit(gameEvents.upgradeOfferChanged, payload);
        } else {
            this.registry.remove(registryKeys.upgradeOffer);
            this.game.events.emit(gameEvents.upgradeOfferChanged, { cards: [] });
        }
        if (!hasNextChoice) {
            if (this.pendingGateAscension) {
                this.openGateAscension(false);
                return;
            }
            this.applyPauseState();
            this.flushPendingUpgradeUnlock();
            return;
        }
        this.applyPauseState();
    };

    private readonly handleCorruptionSpecializationChosen = (specialization: CorruptionSpecialization): void => {
        const before = this.session.getSnapshot();
        if (!this.session.chooseCorruptionSpecialization(specialization)) {
            return;
        }
        this.balanceTelemetry?.record("corruption-selected", this.session.getSnapshot().activeTimeMs, {
            specialization,
            before: before.corruption,
            after: this.session.getSnapshot().corruption,
        });
        this.refreshCorruptionArtLayers();
        const prefix = specialization === "crimson-dominion" ? "crimson"
            : specialization === "abyssal-dominion" ? "abyssal" : "infernal";
        this.corruptionActionVfx?.play(`${prefix}-activation` as CorruptionVfxVariant, this.leviathan, 220);
        this.emitAudioCue("corruption-activation");
        this.pauseReasons.set("corruptionChoice", false);
        this.registry.remove(registryKeys.corruptionChoice);
        this.game.events.emit(gameEvents.corruptionChoiceChanged, { options: [] });
        if (this.pauseReasons.has("gateDraft")) {
            this.phaseModalQueue.complete("corruptionChoice");
            this.continuePhaseModalQueue();
            return;
        }
        if (this.session.getSnapshot().phase === "levelUp") {
            this.openUpgradeChoice();
            return;
        }
        if (this.pendingGateAscension) {
            this.openGateAscension(false);
            return;
        }
        this.applyPauseState();
        this.flushPendingUpgradeUnlock();
    };

    private flushPendingUpgradeUnlock(): void {
        if (this.pendingUpgradeUnlock === undefined) {
            return;
        }
        this.synergyNoticeAllowedAt = this.session.getSnapshot().activeTimeMs + 2000;
        this.game.events.emit(gameEvents.upgradeUnlocked, this.pendingUpgradeUnlock);
        this.pendingUpgradeUnlock = undefined;
    }

    private applyPendingTransformationRecovery(): void {
        const recoveries = this.transformationRecoveryQueue.consume(!this.pauseReasons.isPaused);
        if (recoveries.length === 0) {
            if (this.pendingTransformationPaths.length > 0 && !this.pauseReasons.isPaused) {
                const paths = this.pendingTransformationPaths.splice(0);
                this.transformationPresentation?.play({
                    kind: "awakens", path: paths[0]!, paths,
                    startedAtMs: this.session.getSnapshot().activeTimeMs,
                    protectionUntilMs: this.transformationProtectionUntilMs, healed: 0, radius: 0,
                    clearedSlow: false, recovery: false, origin: { x: this.leviathan.x, y: this.leviathan.y },
                });
            }
            return;
        }

        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        let snapshot = this.session.getSnapshot();
        const firstAwakenedPath = snapshot.firstAwakenedPath;
        let variantHealing = 0;
        const clearedSlow = this.leviathanSlows.some(slow => slow.endsAtMs > activeTimeMs);
        const plan = recoveries.includes("awakens") && firstAwakenedPath !== undefined
            ? resolveAwakensVariantPlan(firstAwakenedPath, this.runMetaConfig.awakensVariants[firstAwakenedPath])
            : undefined;
        if (plan !== undefined) {
            trackLeviathanHealing(this.session, () => this.session.activateAwakensVariant(plan.variantId), (healed) => {
                variantHealing += healed;
                this.recordObjectiveHealing("leviathan", plan.variantId, healed, activeTimeMs);
            });
        }
        snapshot = this.session.getSnapshot();
        const batch = resolveTransformationRecoveryBatch(
            recoveries,
            activeTimeMs,
            snapshot.leviathanMaxHp,
            this.leviathan,
            this.enemies.map((enemy) => ({
                id: enemy.id,
                role: enemy.role,
                x: enemy.image.x,
                y: enemy.image.y,
                collisionRadius: enemyDefinitions[enemy.role].collisionRadius,
            })),
            { left: 0, right: worldWidth, top: 0, bottom: worldHeight },
            gateBounds,
            plan === undefined ? {} : { awakens: plan.recovery },
        );
        if (batch === undefined) {
            return;
        }

        if (batch.clearsTemporarySlows) {
            this.leviathanSlows = [];
        }
        if (plan?.effect === "feeding-frenzy") {
            this.devourCooldownMs *= 0.75;
        }
        if (plan?.effect === "brood-bloom") {
            this.syncBroodBuild();
            this.broodSystem.activateAwakensVariant("brood-bloom", this.leviathan);
            const spawned = this.broodSystem.spawnFromAwakens(
                this.leviathan,
                (point) => this.isBroodSuppressedAt(point, activeTimeMs),
            );
            for (const entity of spawned) {
                this.broodActionVfx?.play("brood-feast", entity, 92);
            }
            if (spawned.length > 0) this.emitAudioCue("hellspawn-birth");
        }
        if (plan?.effect === "molting-brood") {
            this.broodSystem.activateAwakensVariant("molting-brood", this.leviathan);
        }
        if (plan !== undefined) {
            this.balanceTelemetry?.record("awakens-variant-activated", activeTimeMs, {
                path: firstAwakenedPath,
                variantId: plan.variantId,
                effect: plan.effect,
            });
        }
        const beforeHp = this.session.getSnapshot().leviathanHp;
        this.session.healLeviathan(batch.healingAmount);
        const healed = this.session.getSnapshot().leviathanHp - beforeHp;
        if (healed > 0) {
            this.recordObjectiveHealing("leviathan", "transformation-recovery", healed, activeTimeMs);
        }
        this.transformationProtectionUntilMs = Math.max(
            this.transformationProtectionUntilMs,
            batch.protectionUntilMs,
        );
        const paths = this.pendingTransformationPaths.splice(0);
        const ascendant = recoveries.includes("ascendant");
        const path = (ascendant ? snapshot.ascendantPath : firstAwakenedPath) ?? paths[0] ?? "gluttony";
        this.transformationPresentation?.play({
            kind: ascendant ? "ascendant" : "awakens", path,
            paths: [...new Set([...paths, path])], startedAtMs: activeTimeMs,
            protectionUntilMs: this.transformationProtectionUntilMs,
            healed: healed + variantHealing, radius: batch.vfxRadius,
            clearedSlow, recovery: true, combined: recoveries.length > 1,
            variantName: plan === undefined ? undefined : (getVariantDefinition(plan.variantId)?.name ?? "Infernal Rebirth"),
            origin: { x: this.leviathan.x, y: this.leviathan.y },
        });
        const enemiesById = new Map(this.enemies.map((enemy) => [enemy.id, enemy]));
        for (const position of batch.enemyPositions) {
            enemiesById.get(position.id)?.image.setPosition(position.x, position.y);
        }
    }

    private isTransformationProtected(activeTimeMs: number): boolean {
        return isTransformationDamageProtected(
            "leviathan",
            activeTimeMs,
            this.transformationProtectionUntilMs,
        );
    }

    private isLeviathanProtected(activeTimeMs: number): boolean {
        return this.leviathanProtectionMs > 0 || this.isTransformationProtected(activeTimeMs);
    }

    private getLeviathanProtectionMs(activeTimeMs: number): number {
        return Math.max(this.leviathanProtectionMs, this.transformationProtectionUntilMs - activeTimeMs);
    }

    private finishHellRootsExperiment(reason: string): void {
        if (this.ended) return;
        this.hellRootsTelemetry?.finish(this.session.getSnapshot().activeTimeMs, reason, { readyWithoutTargetMs: { ...this.hellRootsReadyMs }, hp: { player: this.session.getSnapshot().leviathanHp, gate: this.session.getSnapshot().gateHp }, spawned: this.hellRootsSpawnIndex });
        this.ended = true;
        this.hellRootsPresentation?.destroy();
        this.hellRootsPresentation = undefined;
        this.hellOrgansPresentation?.destroy();
        this.hellOrgansPresentation = undefined;
        this.bilePresentation?.destroy();
        this.bilePresentation = undefined;
        this.session.bileBladder.reset();
        this.sinewPresentation?.destroy(); this.sinewPresentation = undefined;
        this.session.shacklingSinew.reset();
        this.vesselPresentation?.destroy(); this.vesselPresentation = undefined;
        this.session.soulVessel.reset();
        this.nervePresentation?.destroy(); this.nervePresentation = undefined;
        this.session.revengeNerve.reset();
        this.eyePresentation?.destroy(); this.eyePresentation = undefined; this.session.watchfulEye.reset();
        this.tonguePresentation?.destroy(); this.tonguePresentation = undefined; this.session.brandingTongue.reset();
        this.bileStrikeRequested = false;
        this.physics.world.pause();
        this.scene.stop("HudScene");
        this.game.events.emit("hell-roots-ended", reason);
    }

    private finishRunIfNeeded(skipDeathAnimation = false): boolean {
        const sessionResult = this.session.getResult();
        if (sessionResult === undefined) {
            return false;
        }
        if (this.hellRootsContext.experiment) {
            this.finishHellRootsExperiment(sessionResult.reason);
            return true;
        }
        this.transformationPresentation?.reset();
        this.crusadeDirector.maneuvers.cancel();
        this.syncGateDamagePresentation(this.session.getSnapshot());
        const ledger = this.soulLedger.getSnapshot();
        const gateSnapshot = this.session.getSnapshot().gateFortifications;
        const gateResult = attachGateRunSummary(sessionResult, createGateRunSummary({
            upgrades: gateSnapshot.upgrades,
            damageBySource: this.gateRunSummaryState.damage.getDamageBySource(),
            soulFurnaceHealing: gateSnapshot.soulFurnaceHealing,
            soulWardAbsorbed: gateSnapshot.soulWardAbsorbed,
            enemiesPulled: this.chainsOfDamnationRuntime.getEnemiesPulled(),
            enemiesKnockedBack: this.infernalPulseRuntime.getEnemiesKnockedBack(),
            enemiesDevoured: this.mawBeneathGateRuntime.getEnemiesDevoured(),
            ...(gateSnapshot.ascendedAtMs === undefined ? {} : { ascendedAtMs: gateSnapshot.ascendedAtMs }),
            ...(this.gateRunSummaryState.getGateHpAtGabriel() === undefined
                ? {}
                : { gateHpAtGabriel: this.gateRunSummaryState.getGateHpAtGabriel() }),
        }));
        const runSnapshot = this.session.getSnapshot();
        const result = attachRunMetaAudit(attachRunMetaConfig(attachRunSoulSummary({ ...gateResult, doctrineManeuvers: this.crusadeDirector.maneuvers.summaries }, {
            produced: ledger.soulsProduced,
            collected: ledger.soulsCollected,
            remaining: ledger.soulsCurrentlyOnArena,
            lost: ledger.soulsLost,
        }), this.runMetaConfig), {
            formal: !import.meta.env.DEV && !this.hellRootsContext.experiment,
            awakenedPaths: [
                ...(runSnapshot.gluttonyAwakened ? ["gluttony" as const] : []),
                ...(runSnapshot.abyssAwakened ? ["abyss" as const] : []),
                ...(runSnapshot.hellspawnAwakened ? ["hellspawn" as const] : []),
            ],
            ...(runSnapshot.firstAwakenedPath === undefined
                ? {}
                : { firstAwakenedPath: runSnapshot.firstAwakenedPath }),
            reachedGabriel: gateResult.gate?.gateHpAtGabriel !== undefined,
        });

        const shouldRecordRunEnd = this.runEndRecording.claim();
        if (shouldRecordRunEnd) {
            const finalTelemetrySnapshot = this.createBalanceSnapshot();
            this.balanceTelemetry?.record("snapshot", result.activeTimeMs, finalTelemetrySnapshot);
            for (const [sourceId, amount] of Object.entries(finalTelemetrySnapshot.progression.gate.contributions)) {
                if (amount > 0) {
                    this.balanceTelemetry?.record("gate-contribution", result.activeTimeMs, { sourceId, amount });
                }
            }
            this.balanceTelemetry?.finish(result.outcome, result.reason, result.activeTimeMs, result);
        }

        if (shouldRecordRunEnd && this.developmentScenario !== undefined) {
            const validation = this.developmentScenarioMode?.kind === "validation";
            const evidencePolicy = getDevelopmentScenarioEvidencePolicy(this.developmentScenarioMode!);
            console.info("[M13_SCENARIO]", JSON.stringify({
                event: "completed",
                id: this.developmentScenario.id,
                mode: this.developmentScenarioMode?.kind,
                outcome: result.outcome,
                reason: result.reason,
                activeTimeMs: result.activeTimeMs,
                build: result.build,
                evidence: {
                    validationKind: evidencePolicy.validationKind,
                    bossDefeatSource: validation && this.scenarioBossBuildDamage
                        >= gabrielMaxHp * this.pactRunProfile.gabrielHpMultiplier
                        ? "build-combat"
                        : validation
                            ? "not-defeated-by-build"
                            : this.developmentScenarioMode?.kind === "anti-camping"
                                ? "not-applicable-anti-camping"
                                : "navigation-harness",
                    bossDamageDealtByBuild: this.scenarioBossBuildDamage,
                    leviathanDamageReceived: this.scenarioLeviathanDamageReceived,
                    gateDamageReceived: this.scenarioGateDamageReceived,
                    leviathanHpRemaining: result.hp.leviathan.current,
                    gateHpRemaining: result.hp.gate.current,
                    lossRemainedPossible: evidencePolicy.lossRemainedPossible,
                    startingHp: { leviathan: 420, gate: 650 },
                    maximumHp: {
                        leviathan: result.hp.leviathan.max,
                        gate: result.hp.gate.max,
                    },
                    legalUpgradeRanks: result.build.upgrades,
                    pathPoints: result.build.pathPoints,
                },
            }));
        } else if (shouldRecordRunEnd && this.developmentNormalValidation) {
            console.info("[M13_NORMAL]", JSON.stringify({
                outcome: result.outcome,
                reason: result.reason,
                activeTimeMs: result.activeTimeMs,
                build: result.build,
                evidence: {
                    bossDefeatSource: this.scenarioBossBuildDamage
                        >= gabrielMaxHp * this.pactRunProfile.gabrielHpMultiplier
                        ? "build-combat" : "not-defeated-by-build",
                    bossDamageDealtByBuild: this.scenarioBossBuildDamage,
                    leviathanDamageReceived: this.scenarioLeviathanDamageReceived,
                    gateDamageReceived: this.scenarioGateDamageReceived,
                    startingHp: { leviathan: 420, gate: 650 },
                    maximumHp: { leviathan: result.hp.leviathan.max, gate: result.hp.gate.max },
                    remainingHp: { leviathan: result.hp.leviathan.current, gate: result.hp.gate.current },
                    lossRemainedPossible: !this.protectDevelopmentRun,
                },
            }));
        }
        if (shouldDelayGateDestroyedPresentation(sessionResult.reason, skipDeathAnimation, this.proceduralArt)) {
            const rank = Math.max(1, ...Object.values(gateSnapshot.upgrades));
            this.gateActionVfx?.react(this.gate, "destroyed");
            this.gateActionVfx?.play(
                "gate-destroyed",
                this.gate,
                gateDisplaySize * 1.35,
                rank,
                gateSnapshot.ascended,
            );
            this.finishingRun = true;
            this.physics.world.pause();
            this.time.delayedCall(gateDestroyedPresentationMs, () => {
                this.finishingRun = false;
                this.finishRunIfNeeded(true);
            });
            return true;
        }
        if (!skipDeathAnimation && sessionResult.reason === "leviathan-destroyed" && !this.proceduralArt) {
            this.finishingRun = true;
            this.physics.world.pause();
            const activeTimeMs = this.session.getSnapshot().activeTimeMs;
            this.leviathanAnimator?.trigger("death", activeTimeMs);
            this.leviathanAnimator?.update(activeTimeMs, false);
            this.time.delayedCall(480, () => {
                this.finishingRun = false;
                this.finishRunIfNeeded(true);
            });
            return true;
        }
        const defeatedGabriel = this.gabriel;
        if (defeatedGabriel !== undefined && shouldDelayGabrielDefeatPresentation(
            sessionResult.reason,
            skipDeathAnimation,
            this.proceduralArt,
        )) {
            this.finishingRun = true;
            this.physics.world.pause();
            const activeTimeMs = this.session.getSnapshot().activeTimeMs;
            defeatedGabriel.animator?.trigger("death", activeTimeMs);
            defeatedGabriel.animator?.update(activeTimeMs, false);
            this.gabrielActionVfx?.play("death", defeatedGabriel.image, 260);
            this.emitAudioCue("gabriel-event");
            this.time.delayedCall(gabrielDeathPresentationMs, () => {
                this.finishingRun = false;
                this.finishRunIfNeeded(true);
            });
            return true;
        }
        this.hellRootsTelemetry?.finish(result.activeTimeMs, result.reason, { outcome: result.outcome, readyWithoutTargetMs: { ...this.hellRootsReadyMs }, hp: { player: runSnapshot.leviathanHp, gate: runSnapshot.gateHp } });
        this.ended = true;
        this.emitAudioCue(result.outcome === "won" ? "win" : "loss");
        this.physics.world.pause();
        this.scene.stop("HudScene");
        this.scene.start("ResultScene", { result });
        return true;
    }

    private syncLeviathanGateOcclusion(): void {
        const center = this.leviathan.body!.center;
        const overlapsGate = Phaser.Geom.Intersects.RectangleToRectangle(
            this.leviathanPresentation.getVisualBounds() ?? this.leviathan.getBounds(), this.gate.getBounds(),
        );
        const behindGate = center.y < playerGateBounds.y
            && overlapsGate;
        const depth = behindGate ? getLeviathanBehindGateDepth(3) : 3;
        if (this.leviathan.depth !== depth) this.leviathan.setDepth(depth);
        this.leviathanTrophy?.update(this.leviathan, behindGate, this.proceduralArt, this.leviathanPresentation.anatomyScale);
        this.leviathanPresentation.setBehindGate(behindGate);
        this.transformationPresentation?.update(this.session.getSnapshot().activeTimeMs, this.leviathan, behindGate);
    }

    private syncGateDamagePresentation(snapshot: RunSnapshot): void {
        if (this.proceduralArt) return;
        const state = this.developmentGateDamageState
            ?? getGateDamageVisualState(snapshot.gateHp, snapshot.gateMaxHp);
        if (state === this.gateDamageVisualState) return;
        this.gateDamageVisualState = state;
        this.gate.setTexture(getGateDamageTextureKeyForState(state));
    }

    private getGateWarningDirection(): GateWarningPayload {
        const dx = this.gate.x - this.leviathan.x;
        const dy = this.gate.y - this.leviathan.y;
        if (Math.abs(dx) > Math.abs(dy)) {
            return { direction: dx < 0 ? "lewo" : "prawo" };
        }
        return { direction: dy < 0 ? "góra" : "dół" };
    }

    private emitAudioCue(cue: AudioCue): void {
        this.game.events.emit(gameEvents.audioCue, cue);
    }

    private syncCorruptionState(coverage: number, bonusState: CorruptionBonusState): void {
        const gateAscended = this.session.updateCorruption(coverage, bonusState);
        const corruption = this.session.getSnapshot().corruption;
        if (corruption.stage !== this.lastCorruptionPresentationStage) {
            this.lastCorruptionPresentationStage = corruption.stage;
            if (corruption.specialization !== undefined) {
                const variant = corruption.specialization === "crimson-dominion" ? "crimson-threshold"
                    : corruption.specialization === "abyssal-dominion" ? "abyssal-threshold"
                        : "infernal-threshold";
                this.corruptionActionVfx?.play(variant, this.leviathan, corruption.stage === "hell-claims-all" ? 300 : 220);
                this.emitAudioCue("corruption-threshold");
            }
        }
        if (gateAscended) this.pendingGateAscension = true;
    }

    private openGateAscension(usesPhaseQueue: boolean): void {
        if (!this.pendingGateAscension) {
            return;
        }
        this.pendingGateAscension = false;
        this.gateAscensionUsesPhaseQueue = usesPhaseQueue;
        this.pauseReasons.set("gateAscension", true);
        this.applyPauseState();
        const snapshot = this.session.getSnapshot();
        this.game.events.emit(gameEvents.gateAscended, {
            activeTimeMs: snapshot.gateFortifications.ascendedAtMs ?? snapshot.activeTimeMs,
        });
        const rank = Math.max(1, ...Object.values(snapshot.gateFortifications.upgrades));
        this.gateActionVfx?.play("gate-ascension", this.gate, 520, rank, true);
        this.gateActionVfx?.react(this.gate, "ascension");
        this.emitAudioCue("gate-ascension");
    }

    private readonly handleGateAscensionCompleted = (): void => {
        if (!this.pauseReasons.has("gateAscension")) {
            return;
        }
        this.pauseReasons.set("gateAscension", false);
        if (this.gateAscensionUsesPhaseQueue) {
            this.gateAscensionUsesPhaseQueue = false;
            this.phaseModalQueue.complete("notification");
            this.continuePhaseModalQueue();
            return;
        }
        this.applyPauseState();
        this.flushPendingUpgradeUnlock();
    };

    private isGameplayValidation(): boolean {
        return (this.developmentScenarioMode !== undefined
            && getDevelopmentScenarioEvidencePolicy(this.developmentScenarioMode).countsIncomingDamage)
            || this.developmentNormalValidation;
    }

    private measurePerformance(delta: number): void {
        const monitor = this.performanceMonitor;
        const mode = this.performanceMeasurementMode;
        const contract = mode === undefined ? undefined : performanceMeasurementContracts[mode];
        if (monitor === undefined || this.performanceReported
            || contract === undefined
            || this.session.getSnapshot().activeTimeMs < contract.startAtMs) {
            return;
        }
        if (contract.requiresRepresentativeCorruption) {
            const gateSnapshot = this.session.getSnapshot().gateFortifications;
            const representativeNow = this.corruptionGrid.coverage >= 0.9
                && this.gabriel !== undefined
                && !this.gabriel.battle.snapshot.defeated
                && (!contract.requiresRepresentativeGate
                    || (gateSnapshot.ascended && Object.keys(gateSnapshot.upgrades).length === 4));
            if (!monitor.hasSamples && !representativeNow) {
                return;
            }
            this.performanceRepresentativeThroughout &&= representativeNow;
        }
        monitor.sample(delta);
        if (!monitor.isComplete) {
            return;
        }
        this.performanceReported = true;
        const report = monitor.report();
        const activeTimeMs = this.session.getSnapshot().activeTimeMs;
        const activeObjects = {
            enemies: this.enemies.length,
            souls: this.souls.length,
            brood: this.broodSystem.getActive().length,
            enemyProjectiles: this.enemyProjectilePool.active(activeTimeMs).length,
            abilityZones: this.abilityZonePool.active(activeTimeMs).length,
            corruptionCells: this.corruptionGrid.size,
        };
        if (mode === "standard") {
            console.info("[M13_PERF]", JSON.stringify({
                methodology: "600 kolejnych aktywnych klatek reprezentatywnej końcówki od 12:00; pauzy pominięte",
                profile: this.performanceProfile,
                report,
                activeObjects,
                meetsHypothesis: meetsPerformanceMeasurementHypothesis(
                    mode,
                    report,
                    this.performanceProfile.targetFps,
                    this.performanceRepresentativeThroughout,
                ),
            }));
            return;
        }
        if (mode === "gate") {
            const gateFortifications = this.session.getSnapshot().gateFortifications;
            console.info("[M59_PERF]", JSON.stringify({
                methodology: "30 sekund aktywnych klatek końcówki z Gabrielem, >=90% Corruption i czterema aktywnymi fortyfikacjami; pauzy pominięte",
                profile: this.performanceProfile,
                report,
                activeObjects,
                gateFortifications,
                corruptionCoverage: this.corruptionGrid.coverage,
                gabrielActive: this.gabriel !== undefined,
                representativeStateThroughout: this.performanceRepresentativeThroughout,
                meetsHypothesis: meetsPerformanceMeasurementHypothesis(
                    mode,
                    report,
                    this.performanceProfile.targetFps,
                    this.performanceRepresentativeThroughout,
                ),
            }));
            return;
        }
        console.info("[M29_PERF]", JSON.stringify({
            methodology: "30 sekund aktywnych klatek po fali 13:35, z aktywnym Gabrielem i pokryciem >=90%; pauzy pominięte",
            profile: this.performanceProfile,
            report,
            activeObjects,
            corruption: {
                coverage: this.corruptionGrid.coverage,
                gabrielActive: this.gabriel !== undefined,
                rendererLayers: this.proceduralArt ? 1 : this.corruptionArtLayers.length,
                growth: this.corruptionGrowth.getMetrics(),
                effects: {
                    imp: {
                        active: this.broodSystem.getActive().filter((entity) => entity.kind === "imp").length,
                        limit: this.performanceProfile.corruptionImpLimit,
                        skipped: this.skippedCorruptionEffects.imp,
                    },
                    rift: {
                        active: this.corruptionRiftPool.active(activeTimeMs).length,
                        limit: this.performanceProfile.corruptionRiftLimit,
                        skipped: this.skippedCorruptionEffects.rift,
                    },
                    spikes: {
                        active: this.corruptionSpikesPool.active(activeTimeMs).length,
                        limit: this.performanceProfile.corruptionSpikesLimit,
                        skipped: this.skippedCorruptionEffects.spikes,
                    },
                },
                representativeStateThroughout: this.performanceRepresentativeThroughout,
            },
            meetsHypothesis: meetsPerformanceMeasurementHypothesis(
                "corruption",
                report,
                this.performanceProfile.targetFps,
                this.performanceRepresentativeThroughout,
            ),
        }));
    }

    private createArena(): void {
        this.cameras.main.setBackgroundColor("#120f17");
        if (!this.proceduralArt) {
            this.arenaSurface = this.add.tileSprite(0, 0, worldWidth, worldHeight, worldTextureKeys.arena)
                .setOrigin(0, 0)
                .setDepth(-1)
                .setTint(0xbba7c4);
            const moteCount = this.performanceProfile.id === "mobile" ? 8 : 14;
            this.arenaMotes = Array.from({ length: moteCount }, (_, index) => ({
                index,
                image: this.add.circle(0, 0, 5 + index % 4 * 2, 0xd56b48, 0.06).setDepth(-0.75),
            }));
            const border = this.add.graphics();
            border.lineStyle(14, 0x9c2d36, 0.78).strokeRect(7, 7, worldWidth - 14, worldHeight - 14);
            return;
        }
        const graphics = this.add.graphics();
        graphics.fillStyle(0x181321, 1).fillRect(0, 0, worldWidth, worldHeight);
        graphics.lineStyle(2, 0x34263f, 0.55);
        for (let x = 0; x <= worldWidth; x += 160) {
            graphics.lineBetween(x, 0, x, worldHeight);
        }
        for (let y = 0; y <= worldHeight; y += 160) {
            graphics.lineBetween(0, y, worldWidth, y);
        }
        graphics.lineStyle(14, 0x9c2d36, 0.75).strokeRect(7, 7, worldWidth - 14, worldHeight - 14);
    }

    private createCorruptionSurface(): void {
        this.corruptionGrid = new CorruptionGrid({ worldWidth, worldHeight, cellSize: corruptionCellSize });
        this.corruptionGrowth = new CorruptionGrowth(
            this.corruptionGrid,
            deriveSeed(this.runSeed.streams.corruption, "growth"),
        );
        if (this.proceduralArt) {
            this.corruptionTexture = this.add.renderTexture(0, 0, worldWidth, worldHeight)
                .setOrigin(0, 0)
                .setDepth(0.5);
        } else {
            this.corruptionMaskGraphics = this.make.graphics({ x: 0, y: 0 });
            const mask = this.corruptionMaskGraphics.createGeometryMask();
            this.corruptionArtLayers = getCorruptionTerrainPolicy("stain").map((policy, index) => this.add
                .tileSprite(0, 0, worldWidth, worldHeight, corruptionTerrainTextureKeys[policy.id])
                .setOrigin(0, 0)
                .setDepth(0.2 + index * 0.05)
                .setMask(mask));
            this.refreshCorruptionArtLayers();
        }
        if (this.hellRootsFixture !== undefined) {
            for (const cell of this.hellRootsFixture.cells) {
                const added = this.corruptionGrid.addCell(cell.column, cell.row);
                if (added !== undefined) this.renderCorruptionCell(added);
            }
        }
        this.syncCorruptionState(this.corruptionGrid.coverage, "inactive");
        if (import.meta.env.DEV && this.developmentLateGamePerformance) {
            this.seedCorruptionPerformanceSurface();
        }
    }

    private seedCorruptionPerformanceSurface(): void {
        const targetCells = Math.ceil(this.corruptionGrid.capacity * 0.9);
        const columnCount = Math.ceil(worldWidth / corruptionCellSize);
        for (let index = 0; index < targetCells; index += 1) {
            const cell = this.corruptionGrid.addCell(index % columnCount, Math.floor(index / columnCount));
            if (cell !== undefined) {
                this.renderCorruptionCell(cell);
            }
        }
        this.syncCorruptionState(this.corruptionGrid.coverage, "inactive");
        this.session.chooseCorruptionSpecialization("infernal-brood");
        this.refreshCorruptionArtLayers();
    }

    private addCorruption(origin: { readonly x: number; readonly y: number }, radius: number): CorruptionCell[] {
        const added = this.corruptionGrid.addCircle(origin, radius);
        for (const cell of added) {
            this.renderCorruptionCell(cell);
        }
        this.syncCorruptionState(this.corruptionGrid.coverage, this.getCorruptionBonusState(this.leviathan));
        this.refreshCorruptionArtLayers();
        return added;
    }

    private advanceCorruptionGrowth(deltaMs: number, activeTimeMs: number): boolean {
        if (this.hellRootsContext.experiment) return false;
        const added = this.corruptionGrowth.advance(
            deltaMs,
            (point) => this.isCorruptionSuppressedAt(point, activeTimeMs),
        );
        if (added.length === 0) {
            return false;
        }
        for (const cell of added) {
            this.renderCorruptionCell(cell);
        }
        return true;
    }

    private resolveEnemyCorruptionDeath(
        enemy: EnemyEntity,
        deathPosition: { readonly x: number; readonly y: number },
        activeTimeMs: number,
    ): void {
        if (["scorched-chains", "bastion-feast", "doom-spores", "living-artillery", "terrain-altar"].includes(enemy.deathProvenance)) {
            if (!this.isCorruptionSuppressedAt(deathPosition, activeTimeMs)) this.addCorruption(deathPosition, getEnemyCorruptionRadius(enemy.role));
            return;
        }
        const before = this.session.getSnapshot().corruption;
        const suppressed = this.isCorruptionSuppressedAt(deathPosition, activeTimeMs);
        const deathWasOnCorruption = this.corruptionGrid.isCorrupted(deathPosition);
        const provenance = toCorruptionKillProvenance(enemy.deathProvenance);
        const radiusMultiplier = getCrimsonStainRadiusMultiplier(
            before.specialization,
            before.stage,
            !suppressed && !isSecondaryCorruptionKill(provenance),
        );
        const initialCells = this.addCorruption(
            deathPosition,
            getEnemyCorruptionRadius(enemy.role) * radiusMultiplier,
        );
        if (radiusMultiplier > 1) {
            this.corruptionActionVfx?.play("crimson-stain", deathPosition, getEnemyCorruptionRadius(enemy.role) * 2.4);
            this.emitAudioCue("corruption-active");
        }
        const after = this.session.getSnapshot().corruption;
        const deathOnActiveCorruption = isCorruptionEffectActive(after.stage, deathWasOnCorruption, suppressed);
        this.corruptionGrowth.enqueue({ origin: deathPosition, initialCells, stage: after.stage, provenance });

        const healing = resolveCrimsonDeathHealing(
            this.session.getSnapshot().leviathanMaxHp,
            activeTimeMs,
            this.lastCrimsonDeathHealingAtMs,
            after.specialization,
            after.stage,
            deathOnActiveCorruption,
        );
        if (healing > 0) {
            this.pendingCrimsonDeathHealing += healing;
            this.lastCrimsonDeathHealingAtMs = activeTimeMs;
        }

        if (!suppressed && shouldSpawnInfernalImp(
            this.corruptionProcRandom.next(),
            after.specialization,
            after.stage,
            deathOnActiveCorruption,
            isSecondaryCorruptionKill(provenance),
        )) {
            if (this.broodSystem.spawn("imp", deathPosition) === undefined) {
                this.skippedCorruptionEffects.imp += 1;
            } else {
                this.corruptionActionVfx?.play("infernal-imp-birth", deathPosition, 120);
                this.emitAudioCue("corruption-activation");
            }
        }
    }

    private clearCorruption(origin: { readonly x: number; readonly y: number }, radius: number): void {
        if (this.corruptionGrid.removeCircle(origin, radius).length === 0) {
            return;
        }
        this.corruptionTexture?.clear();
        this.corruptionMaskGraphics?.clear();
        for (const cell of this.corruptionGrid.getCells()) {
            this.renderCorruptionCell(cell);
        }
        this.syncCorruptionState(this.corruptionGrid.coverage, this.getCorruptionBonusState(this.leviathan));
        this.refreshCorruptionArtLayers();
    }

    private renderCorruptionCell(cell: CorruptionCell): void {
        if (this.proceduralArt) {
            this.corruptionTexture!.fill(0x67152f, 0.68, cell.x, cell.y, cell.width, cell.height);
            return;
        }
        this.corruptionMaskGraphics!.fillStyle(0xffffff, 1).fillRect(cell.x, cell.y, cell.width, cell.height);
    }

    private refreshCorruptionArtLayers(): void {
        if (this.proceduralArt || this.corruptionArtLayers.length === 0) {
            return;
        }
        const corruption = this.session.getSnapshot().corruption;
        const policy = getCorruptionTerrainPolicy(corruption.stage, corruption.specialization);
        for (let index = 0; index < policy.length; index += 1) {
            const layer = this.corruptionArtLayers[index]!;
            const layerPolicy = policy[index]!;
            const motion = getCorruptionLayerMotion(
                index,
                layerPolicy.alpha,
                this.corruptionLayerReveal[index]!,
                this.session.getSnapshot().activeTimeMs,
            );
            layer.setVisible(layerPolicy.active || this.corruptionLayerReveal[index]! > 0)
                .setAlpha(motion.alpha)
                .setTint(layerPolicy.tint)
                .setTilePosition(motion.tileX, motion.tileY);
        }
    }

    private updateWorldPresentation(activeDeltaMs: number, activeTimeMs: number): void {
        if (this.arenaSurface !== undefined) {
            this.arenaSurface.tilePositionX = activeTimeMs * 0.0018;
            this.arenaSurface.tilePositionY = activeTimeMs * -0.0011;
        }
        for (const mote of this.arenaMotes) {
            const state = getArenaMotePosition(mote.index, activeTimeMs, worldWidth, worldHeight);
            mote.image.setPosition(state.x, state.y).setAlpha(state.alpha);
        }
        if (this.proceduralArt || this.corruptionArtLayers.length === 0) {
            return;
        }
        const corruption = this.session.getSnapshot().corruption;
        const policy = getCorruptionTerrainPolicy(corruption.stage, corruption.specialization);
        for (let index = 0; index < policy.length; index += 1) {
            const layerPolicy = policy[index]!;
            const reveal = advanceLayerReveal(
                this.corruptionLayerReveal[index]!,
                layerPolicy.active,
                activeDeltaMs,
            );
            this.corruptionLayerReveal[index] = reveal;
            const motion = getCorruptionLayerMotion(index, layerPolicy.alpha, reveal, activeTimeMs);
            this.corruptionArtLayers[index]!
                .setVisible(layerPolicy.active || reveal > 0)
                .setAlpha(motion.alpha)
                .setTint(layerPolicy.tint)
                .setTilePosition(motion.tileX, motion.tileY);
        }
    }

    private createTextures(): void {
        this.createTexture("leviathan-placeholder", 112, 112, (graphics) => {
            graphics.fillStyle(0x6b1521, 1).fillCircle(56, 56, 48);
            graphics.lineStyle(6, 0xe14b43, 1).strokeCircle(56, 56, 48);
            graphics.fillStyle(0xf0b95d, 1).fillCircle(39, 44, 7).fillCircle(73, 44, 7);
            graphics.fillStyle(0x17080b, 1).fillEllipse(56, 72, 48, 18);
        });
        this.createTexture("gate-placeholder", 300, 300, (graphics) => {
            graphics.fillStyle(0x2c0c16, 1).fillCircle(150, 150, 136);
            graphics.lineStyle(20, 0xe05932, 1).strokeCircle(150, 150, 124);
            graphics.lineStyle(10, 0xffb14a, 0.8).strokeCircle(150, 150, 86);
        });
        this.createTexture("penitent-placeholder", 44, 44, (graphics) => {
            graphics.fillStyle(0xe8d695, 1).fillTriangle(22, 2, 4, 42, 40, 42);
            graphics.fillStyle(0x8c2027, 1).fillRect(20, 2, 4, 24);
        });
        this.createTexture("crusader-placeholder", 54, 54, (graphics) => {
            graphics.fillStyle(0x9fb4ca, 1).fillRect(5, 5, 44, 44);
            graphics.lineStyle(5, 0x45556b, 1).strokeRect(5, 5, 44, 44);
            graphics.fillStyle(0x6c1d26, 1).fillRect(23, 10, 8, 34).fillRect(12, 22, 30, 8);
        });
        this.createTexture("longbowman-placeholder", 48, 48, (graphics) => {
            graphics.fillStyle(0x52754a, 1).fillTriangle(24, 3, 7, 45, 41, 45);
            graphics.lineStyle(4, 0xd6b56c, 1).beginPath().arc(25, 25, 16, -1.25, 1.25).strokePath();
            graphics.lineStyle(2, 0xf3df9b, 1).lineBetween(30, 10, 30, 40);
        });
        this.createTexture("templar-placeholder", 64, 64, (graphics) => {
            graphics.fillStyle(0x6d7585, 1).fillRect(8, 7, 48, 50);
            graphics.lineStyle(6, 0xd9dce8, 1).strokeRect(8, 7, 48, 50);
            graphics.fillStyle(0xc8ccd8, 1).fillCircle(20, 35, 15);
            graphics.fillStyle(0x8f2630, 1).fillRect(28, 13, 8, 38).fillRect(18, 25, 28, 8);
        });
        this.createTexture("priest-placeholder", 52, 52, (graphics) => {
            graphics.fillStyle(0xf0df9f, 1).fillCircle(26, 26, 23);
            graphics.fillStyle(0x7d3152, 1).fillTriangle(26, 4, 8, 48, 44, 48);
            graphics.fillStyle(0xfff3bd, 1).fillRect(23, 11, 6, 29).fillRect(15, 20, 22, 6);
        });
        this.createTexture("exorcist-placeholder", 56, 56, (graphics) => {
            graphics.fillStyle(0x3a244e, 1).fillCircle(28, 28, 25);
            graphics.lineStyle(5, 0xc39ce5, 1).strokeCircle(28, 28, 22);
            graphics.lineStyle(4, 0xeee0ff, 0.9).lineBetween(11, 28, 45, 28).lineBetween(28, 11, 28, 45);
        });
        this.createTexture("paladin-placeholder", 70, 70, (graphics) => {
            graphics.fillStyle(0x8a7138, 1).fillRect(8, 8, 54, 54);
            graphics.lineStyle(7, 0xf1c45e, 1).strokeRect(8, 8, 54, 54);
            graphics.fillStyle(0xf9e9b0, 1).fillTriangle(35, 7, 15, 50, 55, 50);
            graphics.fillStyle(0x9e2832, 1).fillRect(31, 14, 8, 38).fillRect(21, 25, 28, 8);
        });
        this.createTexture("siege-engine-placeholder", 88, 88, (graphics) => {
            graphics.fillStyle(0x61382f, 1).fillRect(6, 22, 76, 50);
            graphics.lineStyle(6, 0xb66e49, 1).strokeRect(6, 22, 76, 50);
            graphics.fillStyle(0x30211f, 1).fillCircle(20, 70, 14).fillCircle(68, 70, 14);
            graphics.fillStyle(0xd59058, 1).fillRect(35, 2, 18, 51);
        });
        this.createTexture("gabriel-placeholder", 104, 104, (graphics) => {
            graphics.fillStyle(0xf6e6a8, 1).fillCircle(52, 52, 46);
            graphics.lineStyle(8, 0xe5aa42, 1).strokeCircle(52, 52, 46);
            graphics.fillStyle(0x8e2631, 1).fillRect(47, 12, 10, 70).fillRect(25, 38, 54, 10);
            graphics.lineStyle(6, 0xffffff, 0.9).lineBetween(70, 18, 34, 88);
        });
        this.createTexture("soul-placeholder", 24, 24, (graphics) => {
            graphics.fillStyle(0x63dcff, 0.35).fillCircle(12, 12, 12);
            graphics.fillStyle(0xbdf6ff, 1).fillCircle(12, 12, 6);
        });
    }

    private createTexture(key: string, width: number, height: number, draw: (graphics: Phaser.GameObjects.Graphics) => void): void {
        if (this.textures.exists(key)) {
            return;
        }
        const graphics = this.make.graphics({ x: 0, y: 0 });
        draw(graphics);
        graphics.generateTexture(key, width, height);
        graphics.destroy();
    }

    private setRasterCircle(
        image: Phaser.Physics.Arcade.Image | Phaser.Physics.Arcade.Sprite,
        displayWidth: number,
        worldRadius: number,
    ): void {
        const displayHeight = displayWidth * image.height / image.width;
        image.setDisplaySize(displayWidth, displayHeight);
        const body = getScaledCircleBody(image.width, image.height, image.displayWidth, worldRadius);
        image.setCircle(body.radius, body.offsetX, body.offsetY);
    }

    private setAnimatedLeviathanBody(sprite: Phaser.Physics.Arcade.Sprite): void {
        sprite.setDisplaySize(112, 149);
        const body = getScaledCircleBody(256, 320, 112, 42);
        sprite.setCircle(body.radius, body.offsetX, body.offsetY);
    }

    private readonly handleCollectionToggle = (open: boolean): void => this.setPauseReason("collection", open);
    private readonly handleSettingsToggle = (open: boolean): void => this.setPauseReason("settings", open);

    private setPauseReason(reason: PauseReason, active: boolean): void {
        if (active) this.session?.siegeLung.interrupt();
        this.pauseReasons.set(reason, active);
        this.applyPauseState();
    }

    private applyPauseState(): void {
        this.doctrinePresentation?.setHidden(this.pauseReasons.isPaused);
        this.session.setPaused(this.pauseReasons.isPaused);
        this.balanceTelemetry?.record("pause-changed", this.session.getSnapshot().activeTimeMs, {
            paused: this.pauseReasons.isPaused,
            reasons: this.pauseReasons.reasons,
        });
        if (this.pauseReasons.isPaused) {
            this.physics.world.pause();
            this.leviathan?.setVelocity(0, 0);
            this.leviathanAnimator?.setPaused(true);
            this.leviathanActionVfx?.setPaused(true);
            this.enemies.forEach((enemy) => enemy.animator?.setPaused(true));
            setBroodAnimatorsPaused(this.broodAnimators, true);
            this.presentationShowcaseEnemyAnimator?.setPaused(true);
            this.presentationShowcaseBroodAnimators.forEach((animator) => animator.setPaused(true));
            this.enemyActionVfx?.setPaused(true);
            this.broodActionVfx?.setPaused(true);
            this.gabriel?.animator?.setPaused(true);
            this.presentationShowcaseGabrielAnimator?.setPaused(true);
            this.gabrielActionVfx?.setPaused(true);
            this.corruptionActionVfx?.setPaused(true);
            this.gateActionVfx?.setPaused(true);
        } else {
            this.physics.world.resume();
            this.leviathanAnimator?.setPaused(false);
            this.leviathanActionVfx?.setPaused(false);
            this.enemies.forEach((enemy) => enemy.animator?.setPaused(false));
            setBroodAnimatorsPaused(this.broodAnimators, false);
            this.presentationShowcaseEnemyAnimator?.setPaused(false);
            this.presentationShowcaseBroodAnimators.forEach((animator) => animator.setPaused(false));
            this.enemyActionVfx?.setPaused(false);
            this.broodActionVfx?.setPaused(false);
            this.gabriel?.animator?.setPaused(false);
            this.presentationShowcaseGabrielAnimator?.setPaused(false);
            this.gabrielActionVfx?.setPaused(false);
            this.corruptionActionVfx?.setPaused(false);
            this.gateActionVfx?.setPaused(false);
        }
        this.emitPauseState();
        this.emitSnapshot();
    }

    private emitPauseState(): void {
        const payload: PauseChangedPayload = { paused: this.pauseReasons.isPaused, reasons: this.pauseReasons.reasons };
        this.registry.set(registryKeys.pauseState, payload);
        this.game.events.emit(gameEvents.pauseChanged, payload);
    }

    private emitSnapshot(): void {
        if (!this.pauseReasons.isPaused) this.updateHellRoots(0);
        if (import.meta.env.DEV && this.organSmokeOutput) this.organSmokeOutput.textContent = JSON.stringify({
            time: Math.round(this.session.getSnapshot().activeTimeMs), paused: this.pauseReasons.isPaused,
            gateHp: this.session.getSnapshot().gateHp, playerHp: this.session.getSnapshot().leviathanHp,
            placed: hellOrganTypes.filter(type => this.session.hellOrgans.position(type)),
            ranks: this.session.getSnapshot().gateFortifications.upgrades,
            lung: this.session.hellOrgans.snapshot("artillery").available, maw: this.session.hellOrgans.snapshot("maw").available,
            bile: this.session.hellOrgans.snapshot("bile").available,
            bileCooldown: Math.round(this.session.bileBladder.snapshot.cooldownMs),
            bileBursts: this.session.bileBladder.snapshot.activation,
            bilePool: this.session.bileBladder.snapshot.puddle,
            sinew: { connected: this.session.hellOrgans.snapshot("sinew").available, ...this.session.shacklingSinew.snapshot },
            vessel: { connected: this.session.hellOrgans.snapshot("vessel").available, ...this.session.soulVessel.snapshot },
            nerve: { connected: this.session.hellOrgans.snapshot("nerve").available, ...this.session.revengeNerve.snapshot },
            eye: { connected: this.session.hellOrgans.snapshot("eye").available, ...this.session.watchfulEye.snapshot },
            tongue: { connected: this.session.hellOrgans.snapshot("tongue").available, ...this.session.brandingTongue.snapshot },
            prepared: Math.round(this.session.siegeLung.snapshot?.remainingMs ?? 0),
            artillery: this.infernalArtilleryRuntime.getCooldownSnapshot().activation,
            lungShots: this.infernalArtilleryRuntime.getOrganCooldownSnapshot().activation,
            lungCooldown: Math.round(this.infernalArtilleryRuntime.getOrganCooldownSnapshot().remainingMs),
            bite: this.mawBeneathGateRuntime.getCooldownSnapshot().activation,
            mawBites: this.mawBeneathGateRuntime.getOrganCooldownSnapshot().activation,
            mawCooldown: Math.round(this.mawBeneathGateRuntime.getOrganCooldownSnapshot().remainingMs) });
        const roots = this.hellRootsRuntime?.getSnapshot();
        if (!this.hellRootsContext.experiment && this.hellRootsContext.mode !== "off"
            && hellOrganTypes.some(type => this.session.hellOrgans.position(type))) {
            this.hellOrgansPresentation ??= new HellOrgansPresentation(this);
            this.hellOrgansPresentation.render(this.session.hellOrgans, this.session.siegeLung.snapshot,
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended,
                roots?.connection,
                this.session.getSnapshot().gateHp / this.session.getSnapshot().gateMaxHp > 0.25 && this.phaseModalQueue.next === undefined
                    && !this.hellRootsPresentation?.isHintVisible && !this.synergyPresentation?.isNotificationVisible,
                this.mawBeneathGateRuntime.getOrganPullTelegraph(0), getMawBeneathGateProfile(
                    this.session.getSnapshot().gateFortifications.upgrades.maw_beneath_gate || 1,
                    this.session.getSnapshot().gateFortifications.ascended, true).biteRadius,
                this.infernalArtilleryRuntime.getOrganCooldownSnapshot().remainingMs,
                this.mawBeneathGateRuntime.getOrganCooldownSnapshot().remainingMs, this.mawBeneathGateRuntime.getOrganTar());
            if (this.hellOrgansPresentation.isHintVisible) this.synergyPresentation?.hideGuide();
        }
        if (this.session.hellOrgans.position("bile")) {
            this.bilePresentation ??= new BileBladderPresentation(this, () => this.strikeBileBladder());
            this.bilePresentation.render(this.session.hellOrgans.snapshot("bile"), this.session.bileBladder.snapshot,
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended);
        }
        if (this.session.hellOrgans.position("sinew")) {
            this.sinewPresentation ??= new OrganAnatomyPresentation(this, "sinew", organAnatomyTextures.sinew);
            this.sinewPresentation.render(this.session.hellOrgans.snapshot("sinew"), this.session.shacklingSinew.snapshot,
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended);
        }
        if (this.session.hellOrgans.position("vessel")) {
            this.vesselPresentation ??= new OrganAnatomyPresentation(this, "vessel", organAnatomyTextures.vessel);
            this.vesselPresentation.render(this.session.hellOrgans.snapshot("vessel"),
                { ...this.session.soulVessel.snapshot, targets: [gatePosition] },
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended);
        }
        if (this.session.hellOrgans.position("nerve")) {
            this.nervePresentation ??= new OrganAnatomyPresentation(this, "nerve", organAnatomyTextures.nerve);
            this.nervePresentation.render(this.session.hellOrgans.snapshot("nerve"), this.session.revengeNerve.snapshot,
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended);
        }
        if (this.session.hellOrgans.position("eye")) {
            this.eyePresentation ??= new OrganAnatomyPresentation(this, "eye", organAnatomyTextures.eye);
            this.eyePresentation.render(this.session.hellOrgans.snapshot("eye"), this.session.watchfulEye.snapshot,
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended);
        }
        if (this.session.hellOrgans.position("tongue")) {
            this.tonguePresentation ??= new OrganAnatomyPresentation(this, "tongue", organAnatomyTextures.tongue, () => this.strikeBrandingTongue());
            this.tonguePresentation.render(this.session.hellOrgans.snapshot("tongue"), this.session.brandingTongue.snapshot,
                this.session.getSnapshot().activeTimeMs, !this.pauseReasons.isPaused && !this.ended);
        }
        if (roots !== undefined) this.hellRootsPresentation?.render(roots, this.hellRootsFixture?.gap,
            !this.pauseReasons.isPaused && !this.ended, this.session.getSnapshot().gateHp / this.session.getSnapshot().gateMaxHp <= 0.25,
            this.hellOrgansPresentation !== undefined);
        if (roots !== undefined && !this.pauseReasons.isPaused && !this.ended) {
            const snapshot = this.session.getSnapshot();
            this.hellRootsTelemetry?.observe(roots, snapshot.activeTimeMs, { player: { x: this.leviathan.x, y: this.leviathan.y },
                readyWithoutTargetMs: { ...this.hellRootsReadyMs }, playerHp: snapshot.leviathanHp, gateHp: snapshot.gateHp, enemies: this.enemies.filter(enemy => enemy.hp > 0).length });
            const hints = this.hellRootsPresentation?.hints ?? [];
            while (this.hellRootsHintCount < hints.length) {
                const hint = hints[this.hellRootsHintCount++]!;
                this.hellRootsTelemetry?.record("hint_shown", snapshot.activeTimeMs, hint);
            }
        }
        const snapshot = this.session.getSnapshot();
        const hudSnapshot = { ...snapshot, gateCooldowns: collectGateCooldowns(snapshot.gateFortifications.upgrades,
            snapshot.gateFortifications.ascended, {
                infernal_artillery: this.infernalArtilleryRuntime.getCooldownSnapshot(),
                chains_of_damnation: this.chainsOfDamnationRuntime.getCooldownSnapshot(),
                infernal_pulse: this.infernalPulseRuntime.getCooldownSnapshot(),
                maw_beneath_gate: this.mawBeneathGateRuntime.getCooldownSnapshot(),
            }) };
        this.registry.set(registryKeys.runSnapshot, hudSnapshot);
        this.game.events.emit(gameEvents.runSnapshotChanged, hudSnapshot);
    }

    private isDocumentFullscreen(): boolean {
        const fullscreenDocument = document as Document & { webkitFullscreenElement?: Element | null };
        return Boolean(document.fullscreenElement || fullscreenDocument.webkitFullscreenElement);
    }

    private readonly handleFullscreenChange = (): void => {
        const fullscreen = this.isDocumentFullscreen();
        const exited = this.wasFullscreen && !fullscreen;
        this.wasFullscreen = fullscreen;
        if (exited && !this.ended && !this.finishingRun) {
            // Browser Escape may also reach Phaser around fullscreenchange; do not let it undo this pause.
            this.ignoreEscapeUntil = performance.now() + 250;
            this.pauseKey.reset();
            if (!this.pauseReasons.has("settings")) this.setPauseReason("manual", true);
        }
    };

    private readonly handleBlur = (): void => this.setPauseReason("blur", true);
    private readonly handleFocus = (): void => {
        if (!document.hidden) {
            this.setPauseReason("blur", false);
        }
    };
    private readonly handleVisibilityChange = (): void => this.setPauseReason("blur", document.hidden);
    private readonly handlePageHide = (): void => this.balanceTelemetry?.checkpoint();
    private readonly handleOrientationChange = (): void => {
        const navigatorWithClientHints = navigator as Navigator & {
            readonly userAgentData?: { readonly mobile?: boolean };
        };
        const userAgentDataMobile = navigatorWithClientHints.userAgentData?.mobile;
        const portrait = shouldPauseForPortrait({
            ...(userAgentDataMobile === undefined ? {} : { userAgentDataMobile }),
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            maxTouchPoints: navigator.maxTouchPoints,
        }, window.innerWidth, window.innerHeight);
        this.setPauseReason("portrait", portrait);
        if (import.meta.env.DEV) {
            console.info("[M13_ORIENTATION]", JSON.stringify({
                portrait,
                activeTimeMs: this.session.getSnapshot().activeTimeMs,
                phase: this.session.getSnapshot().phase,
            }));
        }
    };

    private getPresentationShowcaseRanks(): Readonly<Record<string, number>> | undefined {
        const rank = this.presentationShowcaseOptions?.rank ?? 3;
        if (this.presentationShowcase === "gluttony") {
            return {
                "devouring-maw": rank,
                "feast-of-flesh": rank,
                "bottomless-stomach": rank,
                "ruptured-belly": rank,
                "second-mouth": rank,
            };
        }
        if (this.presentationShowcase === "abyss") {
            return {
                ...(this.presentationShowcaseOptions?.hybrid
                    ? { "devouring-maw": rank, "feeding-tentacles": 1 }
                    : {}),
                "grasp-of-the-abyss": rank,
                "many-armed-horror": rank,
                "drag-them-below": rank,
                "abyssal-reach": rank,
                "eyes-of-the-deep": rank,
            };
        }
        if (this.presentationShowcase === "brood") {
            return {
                "brood-within": rank,
                "parasitic-birth": rank,
                "infernal-spines": rank,
                "living-carcass": rank,
                "broodmother": rank,
                ...(this.presentationShowcaseOptions?.hybrid
                    ? { "devouring-maw": rank, "grasp-of-the-abyss": rank, "brood-feast": 1, "tentacled-brood": 1 }
                    : {}),
            };
        }
        return undefined;
    }

    private installPresentationShowcase(): void {
        const showcase = this.presentationShowcase;
        if (showcase === undefined || this.proceduralArt) {
            return;
        }
        if (showcase.startsWith("leviathan-")) {
            this.leviathanAnimator?.force(showcase.slice("leviathan-".length) as LeviathanAnimationState);
            this.leviathanAnimator?.update(this.session.getSnapshot().activeTimeMs, showcase === "leviathan-move");
        } else if (showcase.startsWith("enemy-")) {
            const role = showcase.slice("enemy-".length) as EnemyRole;
            const sprite = this.add.sprite(
                this.leviathan.x + 190,
                this.leviathan.y - 40,
                enemyTextureKeys[role],
            ).setDisplaySize(
                getEnemyDisplayWidth(role, false),
                getEnemyDisplayWidth(role, false) * 1.25,
            ).setDepth(3);
            const animator = new EnemyAnimator(sprite, role);
            this.presentationShowcaseEnemyAnimator = animator;
            animator.reset();
            const states: readonly EnemyAnimationState[] = ["idle", "move", "attack", "hit", "death"];
            let sequence = 0;
            let actionSequence = 0;
            const playState = (): void => {
                if (this.pauseReasons.isPaused) {
                    return;
                }
                const state = states[sequence++ % states.length]!;
                animator.force(state);
                animator.update(this.session.getSnapshot().activeTimeMs, state === "move", state === "hit");
                if (state === "attack") {
                    const impactPoint = { x: sprite.x - 80, y: sprite.y + 20 };
                    if (role === "longbowman" && this.enemyActionVfx !== undefined) {
                        this.enemyActionVfx.playArrowStrike(sprite, impactPoint);
                        this.enemyActionVfx.playImpact(role, impactPoint, 100, "arrow");
                        this.emitAudioCue(this.getEnemyAttackCue(role));
                        this.emitAudioCue(this.getEnemyImpactCue(role));
                        return;
                    }
                    const variant = role === "longbowman" ? "arrow"
                        : role === "priest" ? actionSequence++ % 2 === 0 ? "support" : "consecration"
                            : role === "exorcist" ? "exorcism"
                                : role === "paladin" ? "charge" : role === "siege-engine" ? "siege" : "melee";
                    this.enemyActionVfx?.playImpact(
                        role,
                        impactPoint,
                        role === "paladin" || role === "siege-engine" ? 180 : 100,
                        variant,
                    );
                    this.emitAudioCue(this.getEnemyAttackCue(role));
                }
            };
            playState();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 900, loop: true, callback: playState });
        } else if (showcase === "gabriel") {
            const sprite = this.add.sprite(
                this.leviathan.x + 210,
                this.leviathan.y - 50,
                gabrielAnimationTextureKey,
            ).setDisplaySize(164, 205).setDepth(3);
            const animator = new GabrielAnimator(sprite);
            this.presentationShowcaseGabrielAnimator = animator;
            animator.reset();
            const states: readonly GabrielAnimationState[] = [
                "entry", "idle", "move", "charge", "wide-strike", "aura", "beam", "hit", "phase-two", "death",
            ];
            let sequence = 0;
            const playGabriel = (): void => {
                if (this.pauseReasons.isPaused) return;
                const state = states[sequence++ % states.length]!;
                animator.reset();
                animator.force(state);
                animator.update(this.session.getSnapshot().activeTimeMs, state === "move");
                if (state === "entry") {
                    this.gabrielActionVfx?.play("entry", sprite, 260);
                    this.gabrielActionVfx?.play("escort", { x: sprite.x, y: sprite.y + 65 }, 300);
                    this.emitAudioCue("gabriel-event");
                } else if (state === "phase-two") {
                    this.gabrielActionVfx?.play("purge", sprite, 520);
                    this.emitAudioCue("gabriel-event");
                } else if (state === "death") {
                    this.gabrielActionVfx?.play("death", sprite, 250);
                    this.emitAudioCue("gabriel-event");
                } else if (state === "charge" || state === "wide-strike" || state === "aura" || state === "beam") {
                    const radius = state === "wide-strike" ? gabrielWideStrikeRadius
                        : state === "aura" ? gabrielAuraRadius : 0;
                    this.gabrielActionVfx?.previewAttack(state, sprite,
                        { x: sprite.x - 240, y: sprite.y + 90 }, radius,
                        () => this.emitAudioCue("gabriel-impact"));
                    this.emitAudioCue("gabriel-attack");
                }
            };
            playGabriel();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 2_300, loop: true, callback: playGabriel });
        } else if (showcase === "brood") {
            const rank = this.presentationShowcaseOptions?.rank ?? 3;
            const kinds: readonly BroodKind[] = ["larva", "parasite", "hellspawn", "imp"];
            const sprites = kinds.map((kind, index) => {
                const sprite = this.add.sprite(
                    this.leviathan.x + 125 + index % 2 * 105,
                    this.leviathan.y - 90 + Math.floor(index / 2) * 120,
                    broodAnimationTextureKeys[kind],
                ).setDepth(3);
                const animator = new BroodAnimator(sprite);
                animator.reset(kind);
                const width = getBroodDisplayWidth(kind) * 2.25;
                sprite.setDisplaySize(width, width * 1.25);
                this.presentationShowcaseBroodAnimators.push(animator);
                return { kind, sprite, animator };
            });
            const states: readonly BroodAnimationState[] = ["idle", "move", "birth", "attack", "hit", "death"];
            let sequence = 0;
            const playBrood = (): void => {
                if (this.pauseReasons.isPaused) return;
                const state = states[sequence % states.length]!;
                for (const { kind, sprite, animator } of sprites) {
                    animator.force(state);
                    animator.update(kind, this.session.getSnapshot().activeTimeMs, state === "move");
                    if (state === "birth") this.broodActionVfx?.play("birth", sprite, 82);
                    if (state === "attack") this.broodActionVfx?.play("attack", sprite, 72);
                    if (state === "death") this.broodActionVfx?.playDeath(kind, sprite);
                }
                const coreEffects: readonly BroodVfxVariant[] = [
                    "spike", "spike-impact", "infection", "birth", "attack", "explosion",
                ];
                const familyEffects: readonly BroodVfxVariant[] = this.presentationShowcaseOptions?.hybrid
                    ? [...coreEffects, "brood-feast", "tentacled-brood"] : coreEffects;
                const effect = familyEffects[sequence % familyEffects.length]!;
                if (effect === "spike" || effect === "spike-impact") {
                    for (let index = 0; index < rank; index += 1) {
                        const angle = -Math.PI / 2 + index * Math.PI * 2 / rank;
                        this.broodActionVfx?.playSpines(this.leviathan, {
                            x: this.leviathan.x + Math.cos(angle) * 145,
                            y: this.leviathan.y + Math.sin(angle) * 145,
                        }, rank);
                    }
                } else {
                    this.broodActionVfx?.play(effect, this.leviathan, effect === "explosion" ? 180 : 110);
                }
                this.emitAudioCue(state === "birth" ? "hellspawn-birth"
                    : state === "attack" ? "hellspawn-attack" : "hellspawn-impact");
                sequence += 1;
            };
            playBrood();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 900, loop: true, callback: playBrood });
        } else if (showcase === "world") {
            const origin = { x: this.leviathan.x + 280, y: this.leviathan.y - 110 };
            [20, 200, 500, 1_250].forEach((value, index) => {
                this.spawnSoul(origin.x + index * 62, origin.y + index % 2 * 55, value);
            });
            const targetCells = Math.ceil(this.corruptionGrid.capacity * 0.72);
            const columnCount = Math.ceil(worldWidth / corruptionCellSize);
            for (let index = 0; index < targetCells; index += 1) {
                const cell = this.corruptionGrid.addCell(index % columnCount, Math.floor(index / columnCount));
                if (cell !== undefined) this.renderCorruptionCell(cell);
            }
            const stages = [0.05, 0.2, 0.4, 0.7] as const;
            let sequence = 0;
            const playWorld = (): void => {
                if (this.pauseReasons.isPaused || sequence >= stages.length) return;
                const coverage = stages[sequence++]!;
                this.session.updateCorruption(coverage, "active");
                if (coverage === 0.05) {
                    this.session.chooseCorruptionSpecialization("infernal-brood");
                }
                this.refreshCorruptionArtLayers();
                console.info("[WORLD_SHOWCASE]", JSON.stringify({ coverage, souls: this.souls.length }));
                if (sequence >= stages.length) {
                    const completedEvent = this.presentationShowcaseEvent;
                    this.presentationShowcaseEvent = undefined;
                    completedEvent?.remove(false);
                }
            };
            playWorld();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 1_100, loop: true, callback: playWorld });
        } else if (showcase === "crimson-dominion" || showcase === "abyssal-dominion"
            || showcase === "infernal-brood") {
            const steps = getCorruptionShowcaseSteps(showcase);
            let sequence = 0;
            const playCorruption = (): void => {
                if (this.pauseReasons.isPaused) return;
                const step = steps[sequence++ % steps.length]!;
                const variant = step.variant;
                const point = sequence % 2 === 0
                    ? { x: this.leviathan.x + 155, y: this.leviathan.y - 40 }
                    : this.leviathan;
                if (variant === "abyssal-pull") {
                    this.corruptionActionVfx?.playPull({ x: point.x + 100, y: point.y + 60 }, point);
                } else {
                    this.corruptionActionVfx?.play(variant, point, step.diameter);
                }
                this.emitAudioCue(variant.includes("heal") ? "corruption-heal"
                    : variant.includes("impact") || variant.includes("pull") ? "corruption-impact"
                        : variant.includes("threshold") ? "corruption-threshold" : "corruption-activation");
                console.info("[CORRUPTION_SHOWCASE]", JSON.stringify({
                    specialization: showcase,
                    presentationCoverage: step.coverage,
                    variant,
                }));
            };
            playCorruption();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 900, loop: true, callback: playCorruption });
        } else if (isGateShowcase(showcase)) {
            const rank = this.presentationShowcaseOptions?.rank ?? 3;
            const ascended = this.presentationShowcaseOptions?.ascended ?? false;
            if (showcase === "gate-artillery") {
                this.spawnEnemy("siege-engine", gatePosition.x + 360, gatePosition.y);
                this.spawnEnemy("paladin", gatePosition.x + 390, gatePosition.y + 60);
            } else if (showcase === "gate-sustain") {
                this.spawnEnemy("penitent", gatePosition.x + 260, gatePosition.y);
                this.spawnEnemy("templar", gatePosition.x + 275, gatePosition.y + 30);
                this.spawnEnemy("penitent", gatePosition.x + 250, gatePosition.y).hp = 0;
            }
            const steps = getGateShowcaseSteps(showcase, ascended);
            let sequence = 0;
            const playGate = (): void => {
                if (this.pauseReasons.isPaused) return;
                const variant = steps[sequence++ % steps.length]!;
                this.gateActionVfx?.resetGate(this.gate);
                const point = variant === "infernal-artillery" || variant === "demonic-battlements"
                    ? { x: this.gate.x + 185, y: this.gate.y - 90 }
                    : variant === "chains-of-damnation" || variant === "soul-furnace"
                        ? { x: this.gate.x - 175, y: this.gate.y + 70 }
                        : { x: this.gate.x, y: this.gate.y };
                const diameter = variant === "hellfire-moat" || variant === "infernal-pulse"
                    || variant === "gate-ascension" ? 480
                    : variant === "maw-closure" || variant === "gate-destroyed" ? 300 : 150;
                if (variant === "maw-closure") {
                    this.gateActionVfx?.previewMaw(point, diameter, rank, ascended);
                } else if (variant !== "hellfire-moat") {
                    this.gateActionVfx?.play(variant, point, diameter, rank, ascended);
                }
                if (variant === "gate-hit") this.gateActionVfx?.react(this.gate, "hit");
                if (variant === "gate-ascension") this.gateActionVfx?.react(this.gate, "ascension");
                if (variant === "gate-destroyed") this.gateActionVfx?.react(this.gate, "destroyed");
                this.emitAudioCue(variant === "soul-furnace" ? "gate-sustain"
                    : variant === "gate-hit" || variant === "gate-destroyed" || variant === "brand-proc"
                        ? "gate-impact" : "gate-execution");
                console.info("[GATE_SHOWCASE]", JSON.stringify({ showcase, rank, ascended, variant }));
            };
            playGate();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 950, loop: true, callback: playGate });
        } else {
            this.leviathanAnimator?.force("attack");
            let sequence = 0;
            const playFamily = (): void => {
                if (this.pauseReasons.isPaused) {
                    return;
                }
                if (showcase === "gluttony") {
                    const actions = ["devour", "rupture", "heal", "second-mouth"] as const;
                    const action = actions[sequence++ % actions.length]!;
                    this.leviathanActionVfx?.playGluttony(action, this.leviathan, 0, action === "rupture" ? 250 : 190);
                    this.emitAudioCue(action === "heal" ? "gluttony-heal"
                        : action === "rupture" ? "gluttony-impact" : "gluttony-attack");
                } else {
                    const actions = this.presentationShowcaseOptions?.hybrid
                        ? ["strike", "pull", "feeding"] as const
                        : ["strike", "pull"] as const;
                    const action = actions[sequence++ % actions.length]!;
                    const tentacleCount = 1 + (this.presentationShowcaseOptions?.rank ?? 3);
                    for (let index = 0; index < tentacleCount; index += 1) {
                        const spread = (index - (tentacleCount - 1) / 2) * 0.16;
                        this.leviathanActionVfx?.playAbyss(action, this.leviathan, -Math.PI / 4 + spread, 220);
                    }
                    this.emitAudioCue(action === "strike" ? "abyss-attack" : "abyss-pull");
                }
            };
            playFamily();
            this.presentationShowcaseEvent = this.time.addEvent({ delay: 1_100, loop: true, callback: playFamily });
        }
        console.info("[PRESENTATION_SHOWCASE]", JSON.stringify({ showcase }));
    }

    private installDevelopmentSmokeControls(): void {
        if (!import.meta.env.DEV) {
            return;
        }
        if (new URLSearchParams(window.location.search).get("organsSmoke") === "1") {
            this.organSmokePanel = document.createElement("div");
            this.organSmokePanel.style.cssText = "position:fixed;bottom:4px;left:4px;z-index:9999;background:#201414;color:white;font:11px monospace;max-width:calc(100vw - 88px);max-height:30vh;overflow:auto";
            const button = (name: string, action: () => void): void => {
                const element = document.createElement("button"); element.textContent = name;
                element.addEventListener("click", () => {
                    if (!this.pauseReasons.isPaused && !this.ended) action();
                    element.blur();
                });
                this.organSmokePanel!.append(element);
            };
            button("DEV connect organs", () => {
                this.updateHellRoots(0);
                for (const point of [this.hellRootsOrgan, ...hellOrganTypes.map(type => this.session.hellOrgans.position(type))]) {
                    if (!point) continue;
                    for (let x = Math.min(gatePosition.x, point.x); x <= Math.max(gatePosition.x, point.x); x += 16)
                        this.corruptionGrid.addCircle({ x, y: gatePosition.y }, 40);
                    for (let y = Math.min(gatePosition.y, point.y); y <= Math.max(gatePosition.y, point.y); y += 16)
                        this.corruptionGrid.addCircle({ x: point.x, y }, 40);
                    this.corruptionGrid.addCircle(point, 48);
                }
                this.updateHellRoots(0); this.emitSnapshot();
            });
            button("DEV cross Lung", () => {
                const position = this.session.hellOrgans.position("artillery");
                if (!position) return;
                this.session.siegeLung.interrupt(); this.organSmokeCross = 1000;
                this.leviathan.setPosition(position.x - 100, position.y);
                this.session.siegeLung.advance(0, this.leviathan, position);
            });
            button("DEV Lung target", () => {
                const position = this.session.hellOrgans.position("artillery");
                if (position) this.spawnEnemy("penitent", position.x + 300, position.y);
            });
            button("DEV Bile target", () => {
                const position = this.session.hellOrgans.position("bile");
                if (!position) return;
                this.session.siegeLung.interrupt();
                this.leviathan.setPosition(position.x - 100, position.y);
                for (let i = 0; i < 5; i++) {
                    const enemy = this.spawnEnemy("penitent", position.x + 60, position.y - 60 + i * 30);
                    enemy.hp = 10000;
                }
            });
            button("DEV Maw target", () => {
                const position = this.session.hellOrgans.position("maw");
                if (position) {
                    this.session.siegeLung.interrupt();
                    this.leviathan.setPosition(position.x - 220, position.y);
                    for (let i = 0; i < 5; i++) {
                        const angle = i * Math.PI * 2 / 5;
                        const enemy = this.spawnEnemy("penitent", position.x + Math.cos(angle) * 60, position.y + Math.sin(angle) * 60);
                        if (enemy) enemy.hp = 10000;
                    }
                }
            });
            button("DEV Pulse target", () => {
                if (!this.hellRootsOrgan) return;
                this.session.siegeLung.interrupt();
                this.leviathan.setPosition(this.hellRootsOrgan.x, this.hellRootsOrgan.y);
                this.spawnEnemy("penitent", this.hellRootsOrgan.x + 60, this.hellRootsOrgan.y);
            });
            button("DEV Gate target", () => {
                const enemy = this.spawnEnemy("penitent", gatePosition.x + gateBounds.width / 2 + 30, gatePosition.y);
                if (enemy) enemy.hp = 10000;
            });
            button("DEV disconnect", () => {
                this.session.siegeLung.interrupt();
                for (const type of hellOrganTypes) {
                    const position = this.session.hellOrgans.position(type);
                    if (position) this.corruptionGrid.removeCircle(position, 100);
                }
                this.updateHellRoots(0); this.emitSnapshot();
            });
            this.organSmokeOutput = document.createElement("output");
            button("DEV Sinew targets", () => {
                const point = this.session.hellOrgans.position("sinew");
                if (!point) return;
                this.leviathan.setPosition(point.x - 100, point.y);
                for (let i = 0; i < 5; i++) {
                    const enemy = this.spawnEnemy("penitent", point.x + 40 + i * 10, point.y + i * 10);
                    enemy.hp = 10000;
                }
            });
            button("DEV Vessel targets", () => {
                const point = this.session.hellOrgans.position("vessel");
                if (!point) return;
                this.session.damageGate(25);
                this.leviathan.setPosition(point.x + 110, point.y);
                for (let i = 0; i < 5; i++) {
                    const enemy = this.spawnEnemy("penitent", point.x + 130, point.y - 30 + i * 15);
                    enemy.hp = 1;
                }
            });
            button("DEV collect Vessel", () => {
                const point = this.session.hellOrgans.position("vessel");
                if (point) this.leviathan.setPosition(point.x, point.y);
            });
            button("DEV Nerve target", () => {
                const point = this.session.hellOrgans.position("nerve");
                if (!point) return;
                this.leviathan.setPosition(point.x - 80, point.y);
                for (let i = 0; i < 3; i++) {
                    const enemy = this.spawnEnemy("penitent", point.x - 65, point.y + i * 16);
                    enemy.hp = 10000; enemy.attackCooldownMs = 0;
                }
            });
            button("DEV Eye target", () => {
                const point = this.session.hellOrgans.position("eye");
                if (!point) return;
                this.leviathan.setPosition(point.x, point.y + 100);
                const enemy = this.spawnEnemy("penitent", point.x + 280, point.y);
                enemy.hp = 10000;
            });
            button("DEV Tongue targets", () => {
                const point = this.session.hellOrgans.position("tongue");
                if (!point) return;
                this.leviathan.setPosition(point.x - 100, point.y);
                for (let i = 0; i < 5; i++) {
                    const enemy = this.spawnEnemy("penitent", point.x + 90, point.y - 40 + i * 20);
                    enemy.hp = 10000;
                }
            });
            button("DEV rank +1", () => {
                const ranks = this.session.getSnapshot().gateFortifications.upgrades;
                this.session.initializeDevelopmentGatePreset(Object.fromEntries(
                    Object.entries(ranks).map(([id, rank]) => [id, Math.min(3, rank + 1)])));
            });
            this.organSmokeOutput.style.cssText = "display:block;max-height:3.5em;overflow:auto;overflow-wrap:anywhere";
            this.organSmokePanel.append(this.organSmokeOutput); document.body.append(this.organSmokePanel);
        }
        const leviathanLossKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.L).on("down", () => {
            this.session.damageLeviathan(Number.MAX_SAFE_INTEGER);
        });
        const gateLossKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.G).on("down", () => {
            this.session.damageGate(Number.MAX_SAFE_INTEGER);
        });
        const gateThresholdDamageKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.K).on("down", () => {
            const snapshot = this.session.getSnapshot();
            this.session.damageGate(snapshot.gateMaxHp * 0.26);
        });
        const gateHealingKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.H).on("down", () => {
            if ((this.session.getSnapshot().gateFortifications.upgrades.soul_furnace ?? 0) === 0) return;
            this.spawnEnemy("penitent", gatePosition.x + 180, gatePosition.y).hp = 0;
        });
        const offscreenGateKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.O).on("down", () => {
            this.leviathan.setPosition(gatePosition.x, worldHeight - 120);
        });
        const levelUpKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.U).on("down", () => {
            this.session.collectSouls(this.session.getSnapshot().soulsForNextLevel);
        });
        const bossDamageKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.B).on("down", () => {
            this.damageGabriel(1_250, true, { x: 400, y: 400 }, "debug");
        });
        this.developmentKeys = [
            leviathanLossKey,
            gateLossKey,
            gateThresholdDamageKey,
            gateHealingKey,
            offscreenGateKey,
            levelUpKey,
            bossDamageKey,
        ];
    }

    private installDevelopmentM35Smoke(): void {
        if (!import.meta.env.DEV || new URLSearchParams(window.location.search).get("m35Smoke") !== "1") {
            return;
        }
        const origin = { x: 800, y: 600 };
        for (let index = 0; index < 116; index += 1) {
            this.spawnSoul(origin.x + index % 12 * 18, origin.y + Math.floor(index / 12) * 18, 20);
        }
        for (let index = 116; index < 200; index += 1) {
            this.spawnSoul(origin.x, origin.y, 20);
        }
        const largestSoulValue = Math.max(...this.souls.map((soul) => soul.value));
        console.info("[M35_SMOKE]", JSON.stringify({
            spawnedDrops: 200,
            activeEntities: this.souls.length,
            soulLimit: this.performanceProfile.soulLimit,
            largestSoulValue,
            largestSoulScale: getSoulPresentation(largestSoulValue).scale,
            ledger: this.soulLedger.getSnapshot(),
        }));
    }

    private cleanup(): void {
        this.game.events.off("hell-roots-harness", this.handleHellRootsHarness, this);
        if (this.hellRootsMeasurement) this.hellRootsMeasurement.resources = {
            objects: this.children.length, tweens: this.tweens.getTweens().length,
            textures: this.textures.getTextureKeys().length, dom: document.querySelectorAll("*").length,
            rootsHud: document.querySelectorAll(".hell-roots-hud").length,
            bfs: this.hellRootsConnectivity?.computations ?? 0,
        };
        this.hellRootsTelemetry?.finish(this.session.getSnapshot().activeTimeMs, "interrupted", { readyWithoutTargetMs: { ...this.hellRootsReadyMs } });
        this.hellRootsPresentation?.destroy();
        this.hellRootsPresentation = undefined;
        this.hellOrgansPresentation?.destroy();
        this.hellOrgansPresentation = undefined;
        this.bilePresentation?.destroy();
        this.bilePresentation = undefined;
        this.session.bileBladder.reset();
        this.sinewPresentation?.destroy(); this.sinewPresentation = undefined;
        this.session.shacklingSinew.reset();
        this.vesselPresentation?.destroy(); this.vesselPresentation = undefined;
        this.session.soulVessel.reset();
        this.nervePresentation?.destroy(); this.nervePresentation = undefined;
        this.session.revengeNerve.reset();
        this.eyePresentation?.destroy(); this.eyePresentation = undefined; this.session.watchfulEye.reset();
        this.tonguePresentation?.destroy(); this.tonguePresentation = undefined; this.session.brandingTongue.reset();
        this.bileStrikeRequested = false;
        this.organSmokePanel?.remove(); this.organSmokePanel = undefined; this.organSmokeOutput = undefined; this.organSmokeCross = 0;
        this.doctrinePresentation?.destroy();
        this.doctrinePresentation = undefined;
        this.crusadeDirector.maneuvers.cancel();
        this.game.events.off(gameEvents.collectionToggle, this.handleCollectionToggle, this);
        this.game.events.off(gameEvents.settingsToggle, this.handleSettingsToggle, this);
        this.game.events.emit(gameEvents.settingsClose);
        this.chainsPresentation?.destroy();
        this.chainsPresentation = undefined;
        this.synergyPresentation?.destroy();
        this.synergyPresentation = undefined;
        this.game.events.emit("synergy-audio-stop");
        this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.syncLeviathanGateOcclusion, this);
        this.playerGateBody?.destroy();
        this.terrainObstacle?.destroy();
        window.removeEventListener("blur", this.handleBlur);
        window.removeEventListener("focus", this.handleFocus);
        document.removeEventListener("visibilitychange", this.handleVisibilityChange);
        document.removeEventListener("fullscreenchange", this.handleFullscreenChange);
        document.removeEventListener("webkitfullscreenchange", this.handleFullscreenChange);
        window.removeEventListener("resize", this.handleOrientationChange);
        window.removeEventListener("pagehide", this.handlePageHide);
        this.game.events.off(gameEvents.upgradeChosen, this.handleUpgradeChosen, this);
        this.game.events.off(gameEvents.corruptionSpecializationChosen, this.handleCorruptionSpecializationChosen, this);
        this.game.events.off(gameEvents.gateUpgradeChosen, this.handleGateUpgradeChosen, this);
        this.game.events.off(gameEvents.gateDraftSelectionCompleted, this.handleGateDraftSelectionCompleted, this);
        this.game.events.off(gameEvents.gateAscensionCompleted, this.handleGateAscensionCompleted, this);
        for (const key of this.developmentKeys) {
            key.removeAllListeners();
        }
        this.developmentKeys = [];
        this.presentationShowcaseEvent?.remove(false);
        this.presentationShowcaseEvent = undefined;
        this.presentationShowcaseEnemyAnimator = undefined;
        this.presentationShowcaseGabrielAnimator = undefined;
        this.presentationShowcaseBroodAnimators = [];
        this.terrainPresentation?.destroy();
        this.terrainPresentation = undefined;
        this.terrainEscort.clear();
        this.transformationPresentation?.destroy();
        this.transformationPresentation = undefined;
        this.leviathanActionVfx?.destroy();
        this.leviathanActionVfx = undefined;
        this.enemyActionVfx?.destroy();
        this.enemyActionVfx = undefined;
        this.broodActionVfx?.destroy();
        this.broodActionVfx = undefined;
        this.gabrielActionVfx?.destroy();
        this.gabrielActionVfx = undefined;
        this.corruptionActionVfx?.destroy();
        this.corruptionActionVfx = undefined;
        this.hellfireMoatVisual?.destroy();
        this.hellfireMoatVisual = undefined;
        this.gateActionVfx?.destroy();
        this.gateActionVfx = undefined;
        this.leviathanAnimator = undefined;
        this.leviathanTrophy?.destroy();
        this.leviathanTrophy = undefined;
        this.corruptionMaskGraphics?.destroy();
        this.corruptionMaskGraphics = undefined;
        this.corruptionArtLayers = [];
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.upgradeOffer);
        this.registry.remove(registryKeys.corruptionChoice);
        this.registry.remove(registryKeys.gateDraftOffer);
    }
}
