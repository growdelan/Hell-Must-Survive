import type { EnemyRole } from "../combat/Combat";
import { deriveSeed, SeededRandom } from "../progression/SeededRandom";
import type { CrusadeProfileId, CrusadeSpawnRequest, SpawnEdge } from "./CrusadeDirector";
import { doctrineCoreLimit, doctrineManeuverInterval, type DoctrineId } from "./CrusadeDoctrines";
import { resolveLimitedSpawnRequests } from "./CrusadeRoleLimits";

export interface ManeuverSummary {
    readonly id: string;
    readonly doctrine: DoctrineId;
    announceAtMs: number;
    executeAtMs: number;
    readonly expiresAtMs: number;
    readonly edge: SpawnEdge;
    readonly centerOffset: number;
    state: "planned" | "announced" | "waiting" | "released" | "skipped";
    reason?: string;
    resolvedAtMs?: number;
    plannedRoles?: readonly EnemyRole[];
    releasedRoles?: readonly EnemyRole[];
}
const edges: readonly SpawnEdge[] = ["top", "right", "bottom", "left"];
const finaleAtMs = 840_000;

export class DoctrineManeuvers {
    private readonly opportunities: ManeuverSummary[] = [];
    private readonly random: SeededRandom;
    private lastTimeMs = 0;
    private stopped = false;

    public constructor(private readonly id: DoctrineId, rootSeed: number) {
        this.random = new SeededRandom(deriveSeed(rootSeed, "crusade-doctrine"));
        if (id !== "baseline") this.plan(60_000);
    }

    public get summaries(): readonly Readonly<ManeuverSummary>[] {
        return this.opportunities.map(item => ({ ...item }));
    }

    public advance(activeTimeMs: number, conflict: boolean): void {
        if (this.stopped || !Number.isFinite(activeTimeMs)) return;
        const previousTime = this.lastTimeMs;
        this.lastTimeMs = Math.max(this.lastTimeMs, activeTimeMs);
        const item = this.pending;
        if (!item) return;
        if (this.lastTimeMs >= finaleAtMs) {
            this.skip(item, "gabriel-arrived");
            return;
        }
        if (this.lastTimeMs < item.announceAtMs) return;
        if (conflict) {
            item.state = "waiting";
            item.reason = "terrain-or-phase-conflict";
            return;
        }
        // Po konflikcie lub przeskoku zegara gracz zawsze dostaje pełną zapowiedź.
        if (item.state === "waiting" || this.lastTimeMs - previousTime > 30_000) {
            item.announceAtMs = this.lastTimeMs;
            item.executeAtMs = this.lastTimeMs + 6_000;
            delete item.reason;
        }
        item.state = "announced";
    }

    public resolveBatch(batch: readonly CrusadeSpawnRequest[], livingRoles: readonly EnemyRole[],
        enemyCount: number, enemyLimit: number, profile: CrusadeProfileId, immediate: boolean): readonly CrusadeSpawnRequest[] | undefined {
        const item = this.pending;
        if (!item || item.state !== "announced" || this.lastTimeMs < item.executeAtMs || batch.length === 0
            || batch.some(spawn => spawn.groupKind !== "regular" || spawn.scheduledAtMs < item.executeAtMs)) return undefined;
        if (!immediate) {
            item.reason = "phase-backlog";
            return undefined;
        }
        if (enemyCount + batch.length > enemyLimit) {
            item.reason = "population-limit";
            return undefined;
        }
        const core: readonly EnemyRole[] = this.id === "iron-siege" ? ["siege-engine"] : ["priest", "exorcist"];
        if (batch.length < core.length + 1) return undefined;
        // Wczesny rdzeń i jego rosnący limit są jawnym wyjątkiem doktryny.
        if (core.some(role => livingRoles.filter(living => living === role).length >= doctrineCoreLimit(this.id, this.lastTimeMs))) {
            item.reason = "core-role-active";
            return undefined;
        }
        const candidate = batch.map((spawn, index) => ({ ...spawn,
            role: core[index] ?? ((index - core.length) % 2 === 0 ? "templar" : "longbowman") as EnemyRole,
            edge: item.edge,
            edgeOffset: Math.max(0.05, Math.min(0.95, item.centerOffset + (index - (batch.length - 1) / 2) * 0.035)),
        }));
        const resolved = resolveLimitedSpawnRequests(candidate, livingRoles, this.lastTimeMs, profile)
            .map((spawn, index) => index < core.length ? { ...spawn, role: core[index]! } : spawn);
        item.state = "released";
        delete item.reason;
        item.resolvedAtMs = this.lastTimeMs;
        item.plannedRoles = candidate.map(spawn => spawn.role);
        item.releasedRoles = resolved.map(spawn => spawn.role);
        this.plan(this.lastTimeMs + doctrineManeuverInterval(this.id, this.lastTimeMs));
        return resolved;
    }

    public resolveOrdinaryBatch<T extends CrusadeSpawnRequest>(batch: readonly T[], livingRoles: readonly EnemyRole[],
        profile: CrusadeProfileId, bypass = false): readonly CrusadeSpawnRequest[] {
        if (this.pending?.state === "announced" && this.pending.reason === "population-limit"
            && batch.every(spawn => spawn.groupKind === "regular")) return [];
        const core = this.id === "iron-siege" ? ["siege-engine"] : this.id === "holy-procession" ? ["priest", "exorcist"] : [];
        const ordinary = batch.map(spawn => core.includes(spawn.role) ? { ...spawn, role: "templar" as const } : spawn);
        return resolveLimitedSpawnRequests(ordinary, livingRoles, this.lastTimeMs, profile, bypass);
    }

    public cancel(): void {
        this.stopped = true;
        const item = this.pending;
        if (item) this.skip(item, "run-ended");
    }

    private get pending(): ManeuverSummary | undefined {
        const item = this.opportunities[this.opportunities.length - 1];
        return item && item.state !== "released" && item.state !== "skipped" ? item : undefined;
    }

    private plan(start: number): void {
        const announceAtMs = start + this.random.next() * 8_000;
        if (announceAtMs + 6_000 >= finaleAtMs) return;
        const previousEdge = this.opportunities[this.opportunities.length - 1]?.edge;
        const available = edges.filter(edge => edge !== previousEdge);
        const edge = available[Math.floor(this.random.next() * available.length)]!;
        this.opportunities.push({ id: `${this.id}-${this.opportunities.length + 1}`, doctrine: this.id,
            announceAtMs, executeAtMs: announceAtMs + 6_000, expiresAtMs: finaleAtMs, edge,
            centerOffset: 0.25 + this.random.next() * 0.5, state: "planned" });
    }

    private skip(item: ManeuverSummary, reason: string): void {
        item.state = "skipped";
        item.reason = reason;
        item.resolvedAtMs = this.lastTimeMs;
    }
}
