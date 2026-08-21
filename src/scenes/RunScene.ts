import Phaser from "phaser";

import {
    chooseEnemyObjective,
    collectTickDamage,
    distanceBetween,
    selectNearestLegalTarget,
    velocityTowardsTarget,
    type EnemyAttack,
    type EnemyRole,
} from "../combat/Combat";
import {
    CorruptionGrid,
    getEnemyCorruptionRadius,
    getLeviathanAttackCooldownMs,
    type CorruptionCell,
} from "../corruption/CorruptionGrid";
import { gameEvents, registryKeys, type GateWarningPayload, type PauseChangedPayload } from "../gameEvents";
import { GameInputController } from "../input/GameInputController";
import { PauseReasons, type PauseReason } from "../run/PauseReasons";
import { RunSession } from "../run/RunSession";
import { getDevourProfile, getDevourTargetClass, resolveDevour, type DevourTargetClass } from "../progression/DevouringMaw";
import {
    createRuptureCorruptionRequest,
    endlessMawCooldownMs,
    getDevourAttackMode,
    getRuptureProfile,
    getSecondMouthProfile,
    resolveEndlessMaw,
    resolveRadialDamage,
    resolveSecondMouth,
} from "../progression/Gluttony";
import { resolveRunSeed } from "../progression/SeededRandom";
import { LeviathanPresentation } from "../presentation/LeviathanPresentation";
import {
    beneathAllThingsCooldownMs,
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
    type EnemyDeathProvenance,
    type HellspawnRanks,
} from "../progression/Hellspawn";
import { resolveHybridTentacleHit } from "../progression/Hybrids";

const worldWidth = 2400;
const worldHeight = 1600;
const playerSpeed = 260;
const gatePosition = { x: worldWidth / 2, y: worldHeight / 2 };
const leviathanAttackRange = 270;
const enemyBlockDistance = 112;
const enemyAttackRange = 108;
const enemyLimit = 24;
const soulLimit = 64;
const corruptionCellSize = 40;
const leviathanBaseAttackCooldownMs = 560;
const infernalSpinesVfxDurationMs = 160;

interface EnemyEntity {
    readonly id: number;
    readonly role: EnemyRole;
    readonly image: Phaser.Physics.Arcade.Image;
    hp: number;
    attackCooldownMs: number;
    hitFlashMs: number;
    readonly targetClass: DevourTargetClass;
    readonly soulsValue: number;
    broodInfected: boolean;
    deathProvenance: EnemyDeathProvenance;
}

interface SoulEntity {
    readonly image: Phaser.Physics.Arcade.Image;
    readonly value: number;
}

export class RunScene extends Phaser.Scene {
    private inputController!: GameInputController;
    private leviathan!: Phaser.Physics.Arcade.Image;
    private gate!: Phaser.Physics.Arcade.Image;
    private pauseKey!: Phaser.Input.Keyboard.Key;
    private pauseReasons!: PauseReasons;
    private session!: RunSession;
    private enemies: EnemyEntity[] = [];
    private souls: SoulEntity[] = [];
    private soulPool!: Phaser.Physics.Arcade.Group;
    private attackGraphics!: Phaser.GameObjects.Graphics;
    private nextEnemyId = 1;
    private spawnAccumulatorMs = 0;
    private attackCooldownMs = 0;
    private leviathanProtectionMs = 0;
    private ended = false;
    private devourCooldownMs = 0;
    private facing = { x: 0, y: -1 };
    private developmentKeys: Phaser.Input.Keyboard.Key[] = [];
    private secondMouthCooldownMs = 0;
    private devourAttackNumber = 0;
    private leviathanPresentation!: LeviathanPresentation;
    private corruptionGrid!: CorruptionGrid;
    private corruptionTexture!: Phaser.GameObjects.RenderTexture;
    private tentacleCooldownMs = 0;
    private beneathCooldownMs = 0;
    private broodSystem!: BroodSystem;
    private broodVisuals: Phaser.GameObjects.Arc[] = [];
    private infernalSpinesCooldownMs = 0;
    private infernalSpinesVfxMs = 0;
    private infernalSpinesVfxTargets: Array<{ readonly x: number; readonly y: number }> = [];
    private broodDefeatResolver!: BroodDefeatResolver;

    public constructor() {
        super("RunScene");
    }

    public create(): void {
        this.resetRunState();
        this.createArena();
        this.createCorruptionSurface();
        this.createTextures();
        this.soulPool = this.physics.add.group({ defaultKey: "soul-placeholder", maxSize: soulLimit });

        this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
        this.gate = this.physics.add.staticImage(gatePosition.x, gatePosition.y, "gate-placeholder").setDepth(1);
        this.leviathan = this.physics.add.image(gatePosition.x, gatePosition.y + 250, "leviathan-placeholder");
        this.leviathan.setCircle(42, 14, 14).setCollideWorldBounds(true).setDepth(3);
        this.leviathanPresentation = new LeviathanPresentation(this, this.leviathan);
        this.physics.add.collider(this.leviathan, this.gate);
        this.attackGraphics = this.add.graphics().setDepth(4);
        this.broodVisuals = Array.from({ length: this.session.getBroodLimit() }, () => this.add.circle(0, 0, 8, 0x9f5b30)
            .setDepth(2.6)
            .setVisible(false));

        this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);
        this.cameras.main.startFollow(this.leviathan, true, 0.12, 0.12);
        this.inputController = new GameInputController(this);
        this.pauseKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.bindLifecycleEvents();
        this.game.events.on(gameEvents.upgradeChosen, this.handleUpgradeChosen, this);

        this.handleOrientationChange();
        this.emitPauseState();
        this.spawnEnemy("penitent", gatePosition.x - 520, gatePosition.y - 180);
        this.spawnEnemy("crusader", gatePosition.x + 440, gatePosition.y + 330);
        this.emitSnapshot();
        this.installDevelopmentSmokeControls();
    }

    public update(_time: number, delta: number): void {
        if (this.ended) {
            return;
        }

        if (Phaser.Input.Keyboard.JustDown(this.pauseKey) || this.inputController.consumeGamepadMenuPress()) {
            this.pauseReasons.toggle("manual");
            this.applyPauseState();
        }

        const input = this.inputController.read();
        if (this.pauseReasons.isPaused) {
            this.leviathan.setVelocity(0, 0);
            return;
        }

        this.session.advance(delta);
        if (input.x !== 0 || input.y !== 0) {
            this.facing = { x: input.x, y: input.y };
        }
        this.leviathan.setVelocity(input.x * playerSpeed, input.y * playerSpeed);
        this.updateCombat(delta);
        this.leviathanPresentation.update(
            this.session.getSnapshot(),
            this.facing,
            this.session.getSnapshot().activeTimeMs,
            getInfernalSpinesVfxExtension(this.infernalSpinesVfxMs, infernalSpinesVfxDurationMs),
        );
        this.updateSouls(delta);
        if (this.session.getSnapshot().phase === "levelUp") {
            this.openUpgradeChoice();
            return;
        }
        this.updateSpawns(delta);
        this.emitSnapshot();
        this.finishRunIfNeeded();
    }

    private resetRunState(): void {
        this.pauseReasons = new PauseReasons();
        this.session = new RunSession(undefined, resolveRunSeed(import.meta.env.DEV, window.location.search));
        this.enemies = [];
        this.souls = [];
        this.nextEnemyId = 1;
        this.spawnAccumulatorMs = 0;
        this.attackCooldownMs = 0;
        this.leviathanProtectionMs = 0;
        this.ended = false;
        this.devourCooldownMs = 0;
        this.facing = { x: 0, y: -1 };
        this.developmentKeys = [];
        this.secondMouthCooldownMs = 0;
        this.devourAttackNumber = 0;
        this.tentacleCooldownMs = 0;
        this.beneathCooldownMs = 0;
        this.broodSystem = new BroodSystem({ maxActive: this.session.getBroodLimit() }, resolveRunSeed(import.meta.env.DEV, window.location.search) ^ 0x51f15e);
        this.broodVisuals = [];
        this.infernalSpinesCooldownMs = 0;
        this.infernalSpinesVfxMs = 0;
        this.infernalSpinesVfxTargets = [];
        this.broodDefeatResolver = new BroodDefeatResolver();
    }

    private bindLifecycleEvents(): void {
        window.addEventListener("blur", this.handleBlur);
        window.addEventListener("focus", this.handleFocus);
        document.addEventListener("visibilitychange", this.handleVisibilityChange);
        window.addEventListener("resize", this.handleOrientationChange);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    }

    private updateCombat(delta: number): void {
        const enemyAttacks: EnemyAttack[] = [];
        this.attackGraphics.clear();
        this.attackCooldownMs -= delta;
        this.devourCooldownMs -= delta;
        this.secondMouthCooldownMs -= delta;
        this.tentacleCooldownMs -= delta;
        this.beneathCooldownMs -= delta;
        this.infernalSpinesCooldownMs -= delta;
        this.infernalSpinesVfxMs = Math.max(0, this.infernalSpinesVfxMs - delta);
        this.leviathanProtectionMs = Math.max(0, this.leviathanProtectionMs - delta);
        this.performAutoAttack();
        this.performDevour();
        this.performSecondMouth();
        this.performTentacleAttack();
        this.performBeneathAllThings();
        this.performInfernalSpines();
        this.renderInfernalSpinesVfx();
        this.updateBrood(delta);

        for (const enemy of this.enemies) {
            if (enemy.hp <= 0) {
                const deathPosition = { x: enemy.image.x, y: enemy.image.y };
                enemy.image.destroy();
                const resolution = this.broodDefeatResolver.resolve({
                    enemyId: enemy.id,
                    ...deathPosition,
                    soulsValue: enemy.soulsValue,
                    infected: enemy.broodInfected,
                    provenance: enemy.deathProvenance,
                    distanceFromLeviathan: Math.hypot(deathPosition.x - this.leviathan.x, deathPosition.y - this.leviathan.y),
                }, this.broodSystem);
                if (resolution !== undefined) {
                    this.session.recordEnemyDefeated();
                    this.addCorruption(deathPosition, getEnemyCorruptionRadius(enemy.role));
                    this.spawnSoul(deathPosition.x, deathPosition.y, resolution.soulsValue);
                }
                continue;
            }

            enemy.hitFlashMs = Math.max(0, enemy.hitFlashMs - delta);
            enemy.image.setTint(enemy.hitFlashMs > 0
                ? 0xffffff
                : enemy.broodInfected
                    ? 0xcf3c68
                    : enemy.role === "penitent" ? 0xe8d695 : 0x9fb4ca);
            enemy.attackCooldownMs -= delta;
            const attack = this.updateEnemy(enemy);
            if (attack !== undefined) {
                enemyAttacks.push(attack);
            }
        }

        this.enemies = this.enemies.filter((enemy) => enemy.hp > 0);
        this.syncBroodVisuals();
        const tickDamage = collectTickDamage(enemyAttacks);
        if (tickDamage.leviathan > 0 || tickDamage.gate > 0) {
            this.session.damageTargets(tickDamage);
        }
        if (tickDamage.gate > 0 && !this.cameras.main.worldView.contains(this.gate.x, this.gate.y)) {
            this.game.events.emit(gameEvents.gateWarning, this.getGateWarningDirection());
        }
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
        const hits = attackMode === "endlessMaw"
            ? resolveEndlessMaw(this.leviathan, this.getDevourTargets())
            : resolveDevour(this.leviathan, this.facing, this.getDevourTargets(), rank);
        if (hits.length === 0) {
            return;
        }

        this.devourAttackNumber += 1;
        const devouredEnemies: EnemyEntity[] = [];
        for (const hit of hits) {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy !== undefined) {
                const devoured = enemy.hp > 0 && enemy.hp - hit.damage <= 0;
                enemy.hp -= hit.damage;
                enemy.hitFlashMs = 180;
                if (devoured) {
                    devouredEnemies.push(enemy);
                }
            }
        }
        for (const enemy of devouredEnemies) {
            this.recordDevourKill(enemy, "devour");
        }
        if (attackMode === "endlessMaw") {
            this.attackGraphics.fillStyle(0xf23d44, 0.34).fillCircle(this.leviathan.x, this.leviathan.y, 360);
            this.attackGraphics.lineStyle(12, 0xffbf69, 0.78).strokeCircle(this.leviathan.x, this.leviathan.y, 360);
        } else {
            const angle = Math.atan2(this.facing.y, this.facing.x);
            this.attackGraphics.fillStyle(0xd43e51, 0.28).slice(
                this.leviathan.x,
                this.leviathan.y,
                profile!.range,
                angle - profile!.halfAngleRadians,
                angle + profile!.halfAngleRadians,
                false,
            ).fillPath();
        }
        this.devourCooldownMs = attackMode === "endlessMaw" ? endlessMawCooldownMs : profile!.cooldownMs;
    }

    private performRupture(): void {
        const profile = getRuptureProfile(this.session.getUpgradeRank("ruptured-belly"));
        if (profile === undefined) {
            return;
        }
        const hits = resolveRadialDamage(this.leviathan, this.getDevourTargets(), profile.radius, profile.damage);
        for (const hit of hits) {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy !== undefined) {
                enemy.hp -= hit.damage;
                enemy.hitFlashMs = 150;
            }
        }
        this.attackGraphics.fillStyle(0xb90f31, 0.24).fillCircle(this.leviathan.x, this.leviathan.y, profile.radius);
        this.attackGraphics.lineStyle(5, 0xff5362, 0.7).strokeCircle(this.leviathan.x, this.leviathan.y, profile.radius);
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
        const hits = resolveSecondMouth(this.leviathan, this.facing, this.getDevourTargets(), rank);
        if (hits.length === 0) {
            return;
        }
        for (const hit of hits) {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy !== undefined) {
                enemy.hp -= hit.damage;
                enemy.hitFlashMs = 130;
                this.attackGraphics.lineStyle(7, 0xc83648, 0.86).lineBetween(
                    this.leviathan.x,
                    this.leviathan.y,
                    enemy.image.x,
                    enemy.image.y,
                );
            }
        }
        this.secondMouthCooldownMs = profile.cooldownMs;
    }

    private performTentacleAttack(): void {
        const ranks = this.getAbyssRanks();
        const profile = getTentacleProfile(ranks);
        if (profile === undefined || this.tentacleCooldownMs > 0) {
            return;
        }
        const hits = resolveTentacleAttack(this.leviathan, this.getDevourTargets(), ranks);
        if (hits.length === 0) {
            return;
        }
        this.applyTentacleHits(hits, false);
        this.tentacleCooldownMs = getLeviathanAttackCooldownMs(
            profile.cooldownMs,
            this.corruptionGrid.isCorrupted(this.leviathan),
        );
    }

    private performBeneathAllThings(): void {
        if (this.session.getSnapshot().ascendantPath !== "abyss" || this.beneathCooldownMs > 0) {
            return;
        }
        const hits = resolveBeneathAllThings(this.leviathan, this.getDevourTargets());
        if (hits.length === 0) {
            return;
        }
        this.applyTentacleHits(hits, true);
        this.beneathCooldownMs = beneathAllThingsCooldownMs;
    }

    private performInfernalSpines(): void {
        const rank = this.session.getUpgradeRank("infernal-spines");
        const profile = getInfernalSpinesProfile(rank);
        if (profile === undefined || this.infernalSpinesCooldownMs > 0) {
            return;
        }
        const hits = resolveInfernalSpines(this.leviathan, this.getBroodTargets(), rank);
        if (hits.length === 0) {
            return;
        }
        for (const hit of hits) {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            enemy.hp -= hit.damage;
            enemy.hitFlashMs = 150;
            if (enemy.hp <= 0) {
                enemy.deathProvenance = "infernalSpines";
            }
        }
        this.infernalSpinesVfxTargets = hits.flatMap((hit) => {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            return enemy === undefined ? [] : [{ x: enemy.image.x, y: enemy.image.y }];
        });
        this.infernalSpinesVfxMs = infernalSpinesVfxDurationMs;
        this.infernalSpinesCooldownMs = getLeviathanAttackCooldownMs(
            profile.cooldownMs,
            this.corruptionGrid.isCorrupted(this.leviathan),
        );
    }

    private renderInfernalSpinesVfx(): void {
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

    private updateBrood(delta: number): void {
        this.syncBroodBuild();
        const result = this.broodSystem.advance(
            delta,
            this.leviathan,
            this.getBroodTargets(),
            (point) => this.corruptionGrid.isCorrupted(point),
        );
        for (const hit of result.hits) {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            enemy.hp -= hit.damage;
            enemy.broodInfected ||= hit.infects;
            enemy.hitFlashMs = 130;
            if (enemy.hp <= 0) {
                enemy.deathProvenance = hit.provenance;
            }
        }
        for (const explosion of result.explosions) {
            for (const hit of resolveBroodExplosion(explosion, this.getBroodTargets())) {
                const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
                if (enemy === undefined || enemy.hp <= 0) {
                    continue;
                }
                enemy.hp -= hit.damage;
                enemy.hitFlashMs = 180;
                if (enemy.hp <= 0) {
                    enemy.deathProvenance = "broodExplosion";
                }
            }
            if (explosion.corruptionRadius > 0) {
                this.addCorruption(explosion, explosion.corruptionRadius);
            }
            this.attackGraphics.fillStyle(0xdf682c, 0.3).fillCircle(explosion.x, explosion.y, explosion.radius);
            this.attackGraphics.lineStyle(4, 0xffa14d, 0.75).strokeCircle(explosion.x, explosion.y, explosion.radius);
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
        return this.enemies.map((enemy) => ({ id: enemy.id, x: enemy.image.x, y: enemy.image.y, hp: enemy.hp }));
    }

    private syncBroodVisuals(): void {
        const activeById = new Map(this.broodSystem.getActive().map((entity) => [entity.id, entity]));
        for (let index = 0; index < this.broodVisuals.length; index += 1) {
            const visual = this.broodVisuals[index]!;
            const entity = activeById.get(index + 1);
            if (entity === undefined) {
                visual.setVisible(false);
                continue;
            }
            const color = entity.kind === "larva" ? 0xf0b456 : entity.kind === "parasite" ? 0xcf3c68 : 0xb14f25;
            const radius = entity.kind === "larva" ? 7 : entity.kind === "parasite" ? 6 : 11;
            visual.setPosition(entity.x, entity.y).setRadius(radius).setFillStyle(color, 0.95).setVisible(true);
        }
    }

    private applyTentacleHits(hits: readonly TentacleHit[], isBeneath: boolean): void {
        const affected: EnemyEntity[] = [];
        const devouredEnemies: EnemyEntity[] = [];
        const hasFeedingTentacles = this.session.getUpgradeRank("feeding-tentacles") > 0;
        const hasTentacledBrood = this.session.getUpgradeRank("tentacled-brood") > 0;
        for (const hit of hits) {
            const enemy = this.enemies.find((candidate) => candidate.id === hit.targetId);
            if (enemy === undefined || enemy.hp <= 0) {
                continue;
            }
            const resolution = resolveHybridTentacleHit(
                hit,
                enemy.hp,
                hasFeedingTentacles,
                hasTentacledBrood,
            );
            enemy.hp -= resolution.damage;
            enemy.broodInfected ||= resolution.infected;
            enemy.hitFlashMs = isBeneath ? 260 : 160;
            enemy.image.setPosition(enemy.image.x + resolution.pull.x, enemy.image.y + resolution.pull.y);
            if (resolution.devoured) {
                devouredEnemies.push(enemy);
            }
            affected.push(enemy);

            const corruptionSource = this.corruptionGrid.findNearestCorruptedPoint(enemy.image, 180);
            const source = corruptionSource ?? this.leviathan;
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
        for (const enemy of devouredEnemies) {
            this.recordDevourKill(enemy, "feedingTentacles");
            this.attackGraphics.lineStyle(9, 0xd43e51, 0.9).lineBetween(
                enemy.image.x,
                enemy.image.y,
                this.leviathan.x,
                this.leviathan.y,
            );
        }
        if (isBeneath && affected.length > 0) {
            const centerX = affected.reduce((sum, enemy) => sum + enemy.image.x, 0) / affected.length;
            const centerY = affected.reduce((sum, enemy) => sum + enemy.image.y, 0) / affected.length;
            this.attackGraphics.fillStyle(0x160522, 0.58).fillCircle(centerX, centerY, 190);
            this.attackGraphics.lineStyle(7, 0x9a62d0, 0.78).strokeCircle(centerX, centerY, 190);
        }
    }

    private recordDevourKill(enemy: EnemyEntity, provenance: "devour" | "feedingTentacles"): void {
        enemy.deathProvenance = provenance;
        this.session.recordDevoured(enemy.targetClass);
        this.performRupture();
        if (this.session.getUpgradeRank("brood-feast") > 0) {
            this.syncBroodBuild();
            this.broodSystem.spawnFromDevour(this.leviathan);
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
        return this.enemies.map((enemy) => ({
            id: enemy.id,
            x: enemy.image.x,
            y: enemy.image.y,
            hp: enemy.hp,
            targetClass: enemy.targetClass,
        }));
    }

    private performAutoAttack(): void {
        if (this.attackCooldownMs > 0) {
            return;
        }

        const target = selectNearestLegalTarget(
            this.leviathan,
            this.enemies.map((enemy) => ({ id: enemy.id, x: enemy.image.x, y: enemy.image.y, hp: enemy.hp })),
            leviathanAttackRange,
        );
        const enemy = target === undefined ? undefined : this.enemies.find((candidate) => candidate.id === target.id);
        if (enemy === undefined) {
            return;
        }

        enemy.hp -= 30;
        enemy.hitFlashMs = 120;
        this.attackGraphics.lineStyle(8, 0xe95835, 0.9).lineBetween(
            this.leviathan.x,
            this.leviathan.y,
            enemy.image.x,
            enemy.image.y,
        );
        this.attackCooldownMs = getLeviathanAttackCooldownMs(
            leviathanBaseAttackCooldownMs,
            this.corruptionGrid.isCorrupted(this.leviathan),
        );
    }

    private updateEnemy(enemy: EnemyEntity): EnemyAttack | undefined {
        const objective = chooseEnemyObjective(enemy.role, enemy.image, this.leviathan, enemyBlockDistance);
        const target = objective === "gate" ? this.gate : this.leviathan;

        if (distanceBetween(enemy.image, target) > enemyAttackRange) {
            enemy.image.setScale(1);
            const velocity = velocityTowardsTarget(enemy.image, target, enemy.role === "penitent" ? 112 : 92);
            enemy.image.setVelocity(velocity.x, velocity.y);
            return undefined;
        }

        enemy.image.setVelocity(0, 0).setScale(enemy.attackCooldownMs <= 0 ? 1.14 : 1);
        if (enemy.attackCooldownMs > 0) {
            return undefined;
        }

        enemy.attackCooldownMs = 780;
        if (objective === "gate") {
            return { target: "gate", damage: enemy.role === "penitent" ? 13 : 16 };
        } else if (this.leviathanProtectionMs <= 0) {
            this.leviathanProtectionMs = 280;
            return { target: "leviathan", damage: enemy.role === "penitent" ? 9 : 16 };
        }

        return undefined;
    }

    private updateSpawns(delta: number): void {
        this.spawnAccumulatorMs += delta;
        if (this.spawnAccumulatorMs < 2800 || this.enemies.length >= enemyLimit) {
            return;
        }

        this.spawnAccumulatorMs -= 2800;
        const index = this.nextEnemyId;
        const role: EnemyRole = index % 3 === 0 ? "crusader" : "penitent";
        const positions = [
            { x: 120, y: 200 + (index * 97) % 1200 },
            { x: worldWidth - 120, y: 200 + (index * 83) % 1200 },
            { x: 260 + (index * 137) % 1800, y: 120 },
            { x: 260 + (index * 113) % 1800, y: worldHeight - 120 },
        ];
        const position = positions[index % positions.length]!;
        this.spawnEnemy(role, position.x, position.y);
    }

    private spawnEnemy(role: EnemyRole, x: number, y: number): void {
        const image = this.physics.add.image(x, y, `${role}-placeholder`);
        image.setCircle(role === "penitent" ? 18 : 23).setDepth(2);
        this.enemies.push({
            id: this.nextEnemyId++,
            role,
            image,
            hp: role === "penitent" ? 45 : 80,
            attackCooldownMs: 300,
            hitFlashMs: 0,
            targetClass: getDevourTargetClass(role),
            soulsValue: role === "penitent" ? 20 : 30,
            broodInfected: false,
            deathProvenance: "standard",
        });
    }

    private spawnSoul(x: number, y: number, value: number): void {
        const image = this.soulPool.get(x, y, "soul-placeholder") as Phaser.Physics.Arcade.Image | null;
        if (image === null) {
            return;
        }
        image.enableBody(true, x, y, true, true).setDepth(2);
        image.setCircle(10);
        this.souls.push({ image, value });
    }

    private updateSouls(_delta: number): void {
        const remaining: SoulEntity[] = [];
        for (const soul of this.souls) {
            const distance = distanceBetween(soul.image, this.leviathan);
            if (distance <= 42) {
                soul.image.disableBody(true, true);
                this.session.collectSouls(soul.value);
            } else {
                if (distance <= 190) {
                    const velocity = velocityTowardsTarget(soul.image, this.leviathan, 340);
                    soul.image.setVelocity(velocity.x, velocity.y);
                } else {
                    soul.image.setVelocity(0, 0);
                }
                remaining.push(soul);
            }
        }
        this.souls = remaining;
    }

    private openUpgradeChoice(): void {
        this.pauseReasons.set("levelUp", true);
        this.applyPauseState();
        const payload = { cards: this.session.getUpgradeOffer() };
        this.registry.set(registryKeys.upgradeOffer, payload);
        this.game.events.emit(gameEvents.upgradeOfferChanged, payload);
    }

    private readonly handleUpgradeChosen = (upgradeId: string): void => {
        if (!this.session.chooseUpgrade(upgradeId)) {
            return;
        }
        const hasNextChoice = this.session.getSnapshot().phase === "levelUp";
        this.pauseReasons.set("levelUp", hasNextChoice);
        if (hasNextChoice) {
            const payload = { cards: this.session.getUpgradeOffer() };
            this.registry.set(registryKeys.upgradeOffer, payload);
            this.game.events.emit(gameEvents.upgradeOfferChanged, payload);
        } else {
            this.registry.remove(registryKeys.upgradeOffer);
            this.game.events.emit(gameEvents.upgradeOfferChanged, { cards: [] });
        }
        this.applyPauseState();
    };

    private finishRunIfNeeded(): void {
        const result = this.session.getResult();
        if (result === undefined) {
            return;
        }

        this.ended = true;
        this.physics.world.pause();
        this.scene.stop("HudScene");
        this.scene.start("ResultScene", { result });
    }

    private getGateWarningDirection(): GateWarningPayload {
        const dx = this.gate.x - this.leviathan.x;
        const dy = this.gate.y - this.leviathan.y;
        if (Math.abs(dx) > Math.abs(dy)) {
            return { direction: dx < 0 ? "lewo" : "prawo" };
        }
        return { direction: dy < 0 ? "góra" : "dół" };
    }

    private createArena(): void {
        this.cameras.main.setBackgroundColor("#120f17");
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
        this.corruptionTexture = this.add.renderTexture(0, 0, worldWidth, worldHeight)
            .setOrigin(0, 0)
            .setDepth(0.5);
    }

    private addCorruption(origin: { readonly x: number; readonly y: number }, radius: number): void {
        for (const cell of this.corruptionGrid.addCircle(origin, radius)) {
            this.renderCorruptionCell(cell);
        }
    }

    private renderCorruptionCell(cell: CorruptionCell): void {
        this.corruptionTexture.fill(0x67152f, 0.68, cell.x, cell.y, cell.width, cell.height);
    }

    private createTextures(): void {
        this.createTexture("leviathan-placeholder", 112, 112, (graphics) => {
            graphics.fillStyle(0x6b1521, 1).fillCircle(56, 56, 48);
            graphics.lineStyle(6, 0xe14b43, 1).strokeCircle(56, 56, 48);
            graphics.fillStyle(0xf0b95d, 1).fillCircle(39, 44, 7).fillCircle(73, 44, 7);
            graphics.fillStyle(0x17080b, 1).fillEllipse(56, 72, 48, 18);
        });
        this.createTexture("gate-placeholder", 150, 150, (graphics) => {
            graphics.fillStyle(0x2c0c16, 1).fillCircle(75, 75, 68);
            graphics.lineStyle(10, 0xe05932, 1).strokeCircle(75, 75, 62);
            graphics.lineStyle(5, 0xffb14a, 0.8).strokeCircle(75, 75, 43);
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

    private setPauseReason(reason: PauseReason, active: boolean): void {
        this.pauseReasons.set(reason, active);
        this.applyPauseState();
    }

    private applyPauseState(): void {
        this.session.setPaused(this.pauseReasons.isPaused);
        if (this.pauseReasons.isPaused) {
            this.physics.world.pause();
            this.leviathan?.setVelocity(0, 0);
        } else {
            this.physics.world.resume();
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
        const snapshot = this.session.getSnapshot();
        this.registry.set(registryKeys.runSnapshot, snapshot);
        this.game.events.emit(gameEvents.runSnapshotChanged, snapshot);
    }

    private readonly handleBlur = (): void => this.setPauseReason("blur", true);
    private readonly handleFocus = (): void => {
        if (!document.hidden) {
            this.setPauseReason("blur", false);
        }
    };
    private readonly handleVisibilityChange = (): void => this.setPauseReason("blur", document.hidden);
    private readonly handleOrientationChange = (): void => this.setPauseReason("portrait", window.innerHeight > window.innerWidth);

    private installDevelopmentSmokeControls(): void {
        if (!import.meta.env.DEV) {
            return;
        }
        const leviathanLossKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.L).on("down", () => {
            this.session.damageLeviathan(Number.MAX_SAFE_INTEGER);
        });
        const gateLossKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.G).on("down", () => {
            this.session.damageGate(Number.MAX_SAFE_INTEGER);
        });
        const offscreenGateKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.O).on("down", () => {
            this.leviathan.setPosition(gatePosition.x, worldHeight - 120);
        });
        const levelUpKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.U).on("down", () => {
            this.session.collectSouls(this.session.getSnapshot().soulsForNextLevel);
        });
        this.developmentKeys = [leviathanLossKey, gateLossKey, offscreenGateKey, levelUpKey];
    }

    private cleanup(): void {
        window.removeEventListener("blur", this.handleBlur);
        window.removeEventListener("focus", this.handleFocus);
        document.removeEventListener("visibilitychange", this.handleVisibilityChange);
        window.removeEventListener("resize", this.handleOrientationChange);
        this.game.events.off(gameEvents.upgradeChosen, this.handleUpgradeChosen, this);
        for (const key of this.developmentKeys) {
            key.removeAllListeners();
        }
        this.developmentKeys = [];
        this.registry.remove(registryKeys.pauseState);
        this.registry.remove(registryKeys.upgradeOffer);
    }
}
