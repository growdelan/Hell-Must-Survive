import { applyDamage } from "../combat/Combat";
import { SeededRandom } from "../progression/SeededRandom";
import {
    createUpgradeOffer,
    availableUpgrades,
    isHybridUpgrade,
    type UpgradeCard,
    type UpgradeDefinition,
    type UpgradePath,
} from "../progression/Upgrades";
import { getBottomlessMaxHpGain, getFeastHealing, gluttonyAscendantThreshold, gluttonyAwakeningThreshold } from "../progression/Gluttony";
import { abyssAscendantThreshold, abyssAwakeningThreshold } from "../progression/Abyss";
import { hellspawnAscendantThreshold, hellspawnAwakeningThreshold } from "../progression/Hellspawn";
import type { DevourTargetClass } from "../progression/DevouringMaw";
import { getCrusadePhase } from "../crusade/CrusadeDirector";

export type RunPhase = "playing" | "levelUp" | "paused" | "lost";
export type LossReason = "leviathan-destroyed" | "gate-destroyed";

export interface RunConfig {
    readonly leviathanMaxHp: number;
    readonly gateMaxHp: number;
    readonly firstLevelSouls?: number;
    readonly levelSoulGrowth?: number;
    readonly broodLimit?: number;
}

export interface RunSnapshot {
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
    readonly devouredEnemies: number;
    readonly lossReason?: LossReason;
}

export interface RunResult {
    readonly runId: number;
    readonly outcome: "lost";
    readonly reason: LossReason;
    readonly activeTimeMs: number;
    readonly leviathanHp: number;
    readonly gateHp: number;
    readonly enemiesDefeated: number;
}

export interface DevourReward {
    readonly healed: number;
    readonly maxHpGained: number;
}

const defaultConfig: RunConfig = {
    leviathanMaxHp: 420,
    gateMaxHp: 650,
    firstLevelSouls: 40,
    levelSoulGrowth: 20,
    broodLimit: 24,
};

let nextRunId = 1;

export class RunSession {
    private leviathanHp: number;
    private leviathanMaxHp: number;
    private gateHp: number;
    private activeTimeMs = 0;
    private enemiesDefeated = 0;
    private phase: RunPhase = "playing";
    private lossReason: LossReason | undefined;
    private souls = 0;
    private level = 1;
    private pendingLevelUps = 0;
    private externallyPaused = false;
    private currentOffer: UpgradeCard[] = [];
    private readonly upgradeRanks = new Map<string, number>();
    private readonly hybridOfferDeadlines = new Map<string, number>();
    private readonly offeredHybridIds = new Set<string>();
    private devouredEnemies = 0;
    private bottomlessProgress = 0;
    private gluttonyAwakened = false;
    private abyssAwakened = false;
    private hellspawnAwakened = false;
    private ascendantPath: UpgradePath | undefined;
    private readonly random: SeededRandom;
    public readonly runId = nextRunId++;

    public constructor(
        private readonly config: RunConfig = defaultConfig,
        seed = 1,
        private readonly upgradeDefinitions: readonly UpgradeDefinition[] = availableUpgrades,
    ) {
        this.leviathanMaxHp = config.leviathanMaxHp;
        this.leviathanHp = config.leviathanMaxHp;
        this.gateHp = config.gateMaxHp;
        this.random = new SeededRandom(seed);
    }

    public advance(deltaMs: number): void {
        if (this.phase === "playing" && Number.isFinite(deltaMs) && deltaMs > 0) {
            this.activeTimeMs += deltaMs;
        }
    }

    public setPaused(paused: boolean): void {
        if (this.phase === "lost") {
            return;
        }

        this.externallyPaused = paused;
        this.refreshPhase();
    }

    public damageLeviathan(damage: number): void {
        this.damageTargets({ leviathan: damage });
    }

    public damageGate(damage: number): void {
        this.damageTargets({ gate: damage });
    }

    public damageTargets(damage: Readonly<{ leviathan?: number; gate?: number }>): void {
        if (this.phase === "lost") {
            return;
        }

        if (damage.leviathan !== undefined) {
            this.leviathanHp = applyDamage(this.leviathanHp, damage.leviathan);
        }
        if (damage.gate !== undefined) {
            this.gateHp = applyDamage(this.gateHp, damage.gate);
        }

        this.resolveLoss();
    }

    public recordEnemyDefeated(): void {
        if (this.phase !== "lost") {
            this.enemiesDefeated += 1;
        }
    }

    public recordDevoured(targetClass: DevourTargetClass): DevourReward {
        if (this.phase === "lost") {
            return { healed: 0, maxHpGained: 0 };
        }

        this.devouredEnemies += 1;
        const previousHp = this.leviathanHp;
        this.healLeviathan(getFeastHealing(this.getUpgradeRank("feast-of-flesh"), targetClass));

        let maxHpGained = 0;
        const bottomlessRank = this.getUpgradeRank("bottomless-stomach");
        if (bottomlessRank > 0) {
            this.bottomlessProgress += 1;
            if (this.bottomlessProgress % 4 === 0) {
                maxHpGained = getBottomlessMaxHpGain(bottomlessRank);
                this.increaseLeviathanMaxHp(maxHpGained);
            }
        }

        return { healed: this.leviathanHp - previousHp, maxHpGained };
    }

    public healLeviathan(amount: number): void {
        if (this.phase === "lost" || !Number.isFinite(amount) || amount <= 0) {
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
        if (this.phase === "lost" || !Number.isFinite(amount) || amount <= 0) {
            return;
        }

        this.souls += amount;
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
        if (this.phase === "lost" || !this.currentOffer.some((card) => card.id === upgradeId)) {
            return false;
        }

        this.upgradeRanks.set(upgradeId, (this.upgradeRanks.get(upgradeId) ?? 0) + 1);
        const selectedPath = this.upgradeDefinitions.find((definition) => definition.id === upgradeId)?.path;
        const gluttonyPoints = this.getPathPoints("gluttony");
        const abyssPoints = this.getPathPoints("abyss");
        const hellspawnPoints = this.getPathPoints("hellspawn");
        if (gluttonyPoints >= gluttonyAwakeningThreshold) {
            this.gluttonyAwakened = true;
        }
        if (abyssPoints >= abyssAwakeningThreshold) {
            this.abyssAwakened = true;
        }
        if (hellspawnPoints >= hellspawnAwakeningThreshold) {
            this.hellspawnAwakened = true;
        }
        if (selectedPath === "gluttony" && gluttonyPoints >= gluttonyAscendantThreshold) {
            this.tryClaimAscendant(selectedPath);
        } else if (selectedPath === "abyss" && abyssPoints >= abyssAscendantThreshold) {
            this.tryClaimAscendant(selectedPath);
        } else if (selectedPath === "hellspawn" && hellspawnPoints >= hellspawnAscendantThreshold) {
            this.tryClaimAscendant(selectedPath);
        }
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

    public getBroodLimit(): number {
        const requested = this.config.broodLimit ?? defaultConfig.broodLimit!;
        return Math.max(1, Math.floor(Number.isFinite(requested) ? requested : defaultConfig.broodLimit!));
    }

    public getSnapshot(): RunSnapshot {
        const crusadePhase = getCrusadePhase(this.activeTimeMs);
        const pathPoints = {
            gluttony: this.getPathPoints("gluttony"),
            abyss: this.getPathPoints("abyss"),
            hellspawn: this.getPathPoints("hellspawn"),
        } satisfies Record<UpgradePath, number>;
        return {
            runId: this.runId,
            phase: this.phase,
            activeTimeMs: this.activeTimeMs,
            crusadePhaseId: crusadePhase.id,
            crusadePhaseName: crusadePhase.name,
            leviathanHp: this.leviathanHp,
            leviathanMaxHp: this.leviathanMaxHp,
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
            devouredEnemies: this.devouredEnemies,
            ...(this.lossReason === undefined ? {} : { lossReason: this.lossReason }),
        };
    }

    public getResult(): RunResult | undefined {
        if (this.lossReason === undefined) {
            return undefined;
        }

        return {
            runId: this.runId,
            outcome: "lost",
            reason: this.lossReason,
            activeTimeMs: this.activeTimeMs,
            leviathanHp: this.leviathanHp,
            gateHp: this.gateHp,
            enemiesDefeated: this.enemiesDefeated,
        };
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
        const pathPoints = {
            gluttony: this.getPathPoints("gluttony"),
            abyss: this.getPathPoints("abyss"),
            hellspawn: this.getPathPoints("hellspawn"),
        } satisfies Record<UpgradePath, number>;
        for (const definition of this.upgradeDefinitions) {
            if (!isHybridUpgrade(definition) || this.getUpgradeRank(definition.id) > 0
                || this.offeredHybridIds.has(definition.id) || this.hybridOfferDeadlines.has(definition.id)) {
                continue;
            }
            const eligible = Object.entries(definition.requiredPathPoints ?? {}).every(([path, required]) =>
                pathPoints[path as UpgradePath] >= (required ?? 0));
            if (eligible) {
                this.hybridOfferDeadlines.set(definition.id, 3);
            }
        }
        const guaranteedUpgradeIds = [...this.hybridOfferDeadlines]
            .filter(([, remainingOffers]) => remainingOffers <= 1)
            .map(([id]) => id);
        this.currentOffer = createUpgradeOffer(this.upgradeDefinitions, this.upgradeRanks, this.random, 3, {
            pathPoints,
            guaranteedUpgradeIds,
        });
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
        } else if (this.pendingLevelUps > 0 && this.currentOffer.length > 0) {
            this.phase = "levelUp";
        } else {
            this.phase = this.externallyPaused ? "paused" : "playing";
        }
    }

    private soulsRequiredForLevel(level: number): number {
        const first = this.config.firstLevelSouls ?? defaultConfig.firstLevelSouls!;
        const growth = this.config.levelSoulGrowth ?? defaultConfig.levelSoulGrowth!;
        return first + Math.max(0, level - 1) * growth;
    }
}
