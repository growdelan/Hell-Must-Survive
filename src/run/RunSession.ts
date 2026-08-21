import { applyDamage } from "../combat/Combat";

export type RunPhase = "playing" | "paused" | "lost";
export type LossReason = "leviathan-destroyed" | "gate-destroyed";

export interface RunConfig {
    readonly leviathanMaxHp: number;
    readonly gateMaxHp: number;
}

export interface RunSnapshot {
    readonly runId: number;
    readonly phase: RunPhase;
    readonly activeTimeMs: number;
    readonly leviathanHp: number;
    readonly leviathanMaxHp: number;
    readonly gateHp: number;
    readonly gateMaxHp: number;
    readonly enemiesDefeated: number;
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

const defaultConfig: RunConfig = {
    leviathanMaxHp: 420,
    gateMaxHp: 650,
};

let nextRunId = 1;

export class RunSession {
    private leviathanHp: number;
    private gateHp: number;
    private activeTimeMs = 0;
    private enemiesDefeated = 0;
    private phase: RunPhase = "playing";
    private lossReason: LossReason | undefined;
    public readonly runId = nextRunId++;

    public constructor(private readonly config: RunConfig = defaultConfig) {
        this.leviathanHp = config.leviathanMaxHp;
        this.gateHp = config.gateMaxHp;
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

        this.phase = paused ? "paused" : "playing";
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

    public getSnapshot(): RunSnapshot {
        return {
            runId: this.runId,
            phase: this.phase,
            activeTimeMs: this.activeTimeMs,
            leviathanHp: this.leviathanHp,
            leviathanMaxHp: this.config.leviathanMaxHp,
            gateHp: this.gateHp,
            gateMaxHp: this.config.gateMaxHp,
            enemiesDefeated: this.enemiesDefeated,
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
}
