import { deriveSeed, SeededRandom } from "../progression/SeededRandom";

export type TerrainEventKind = "sinner" | "reliquary" | "altar";
export interface TerrainPoint { readonly x: number; readonly y: number }
export const terrainEventCatalog = {
    sinner: { name: "Spętany Grzesznik", instruction: "Zerwij 3 łańcuchy • naprawa Wrót + osłona z nadmiaru", hp: 60 },
    reliquary: { name: "Krucjata Relikwiarza", instruction: "Przechwyć transport • 100 Souls + przyciąganie dusz przez 20 s", hp: 360 },
    altar: { name: "Ołtarz Nienasycenia", instruction: "Nakarm rytuał • wyjdź na 2 s, aby odebrać zdobyty próg", hp: 0 },
} as const;
export const terrainEventBalance = { announcementMs: 5000, durationMs: 45000, deliveryMs: 2000,
    ritualRadius: 230, ritualKills: 15, waveDamage: 120, corruptionRadius: 180, souls: 100,
    suppressionRadius: 160, escortLimit: 3 } as const;
export interface TerrainObject extends TerrainPoint { readonly id: number; hp: number; readonly maxHp: number }
export interface TerrainEventSummary {
    id: number; kind: TerrainEventKind; outcome: "active" | "success" | "expired" | "skipped" | "cancelled";
    shield?: number; tier?: number; buffMs?: number; reason?: string; startedAt: number; participationMs: number; healing: number; souls: number; cells: number; damage: number;
}
export interface TerrainEventState {
    id: number; kind: TerrainEventKind; stage: "announcement" | "active" | "delivery";
    position: TerrainPoint; origin: TerrainPoint; destination: TerrainPoint;
    announcedAt: number; activeAt: number; deadline: number; rewardAt?: number;
    objects: TerrainObject[]; progress: number; tier: number; exitSince?: number; lastHitAt?: number;
}
export type TerrainCommand = { type: "spawn" | "reinforce" | "cleanup" | "reward"; tier: number; id: number; kind: TerrainEventKind; position: TerrainPoint };
export interface TerrainObservation { now: number; playing: boolean; ended: boolean; player: TerrainPoint; candidates: readonly TerrainPoint[] }
const distance = (a: TerrainPoint, b: TerrainPoint): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Pure active-time lifecycle. Commands are drained once by the world adapter. */
export class TerrainEventRuntime {
    public state?: TerrainEventState;
    public readonly summaries: TerrainEventSummary[] = [];
    private readonly schedule: { at: number; kind: TerrainEventKind }[];
    private cursor = 0;
    private previousTime = 0;
    private deathIds = new Set<number>();
    private commands: TerrainCommand[] = [];
    public enabled = true;
    public constructor(seed: number, preset?: TerrainEventKind, presetAtMs = 1000) {
        const random = new SeededRandom(deriveSeed(seed, "terrain-events"));
        const order = random.shuffle<TerrainEventKind>(["sinner", "reliquary", "altar"]);
        this.schedule = preset ? [{ at: presetAtMs, kind: preset }] : order.map((kind, index) => ({ kind, at: 90000 + index * 180000 + Math.floor(random.next() * 15000) }));
        this.random = random;
    }
    private readonly random: SeededRandom;
    public advance(observation: TerrainObservation): TerrainCommand[] {
        const { now, player } = observation;
        if (observation.ended) { this.finish("cancelled"); this.commands = []; return []; }
        if (!observation.playing) return [];
        const delta = Math.max(0, now - this.previousTime);
        this.previousTime = now;
        if (!this.enabled) { this.finish("cancelled"); return this.drain(); }
        const scheduled = this.schedule[this.cursor];
        if (!this.state && scheduled && now >= scheduled.at) {
            this.cursor++;
            const id = this.cursor;
            const summary: TerrainEventSummary = { id, kind: scheduled.kind, outcome: "active", startedAt: now, participationMs: 0, healing: 0, souls: 0, cells: 0, damage: 0 };
            this.summaries.push(summary);
            if (now > scheduled.at + 15000 || observation.candidates.length === 0) {
                summary.outcome = "skipped"; summary.reason = observation.candidates.length ? "missed-window" : "no-position";
            } else {
                const origin = observation.candidates[Math.floor(this.random.next() * observation.candidates.length)]!;
                const kind = scheduled.kind;
                const hp = terrainEventCatalog[kind].hp;
                const objects = Array.from({ length: kind === "sinner" ? 3 : kind === "reliquary" ? 1 : 0 }, (_, index) => ({
                    id: -(id * 10 + index + 1), x: origin.x + (kind === "sinner" ? Math.cos(-Math.PI / 2 + index * Math.PI * 2 / 3) * 145 : 0), y: origin.y + (kind === "sinner" ? Math.sin(-Math.PI / 2 + index * Math.PI * 2 / 3) * 115 : 0),
                    hp, maxHp: hp,
                }));
                this.state = { id, kind, stage: "announcement", position: origin, origin,
                    destination: { x: origin.x, y: origin.y < 800 ? origin.y + 400 : origin.y - 400 },
                    announcedAt: now, activeAt: now + terrainEventBalance.announcementMs,
                    deadline: now + terrainEventBalance.announcementMs + (kind === "altar" ? 65000 : terrainEventBalance.durationMs), objects, progress: 0, tier: 0 };
                this.deathIds.clear();
            }
        }
        const state = this.state;
        if (!state) return this.drain();
        if (state.stage === "delivery") {
            if (now >= state.rewardAt!) { this.commands.push(this.command("reward")); this.finish("success"); }
        } else if (now >= state.deadline) {
            if (state.kind === "altar" && state.tier > 0) this.commands.push(this.command("reward"));
            this.finish(state.kind === "altar" && state.tier > 0 ? "success" : "expired");
        } else {
            if (state.stage === "announcement" && now >= state.activeAt) { state.stage = "active"; this.commands.push(this.command("spawn")); }
            if (state.stage === "active") {
                if (distance(player, state.position) <= terrainEventBalance.ritualRadius) this.summary()!.participationMs += Math.min(delta, Math.max(0, now - state.activeAt));
                if (state.kind === "reliquary") {
                    const t = Math.min(1, (now - state.activeAt) / terrainEventBalance.durationMs);
                    state.position = { x: state.origin.x, y: state.origin.y + (state.destination.y - state.origin.y) * t };
                    state.objects[0] = { ...state.objects[0]!, ...state.position };
                }
                if (state.kind === "altar") {
                    const tier = state.progress >= 15 ? 3 : state.progress >= 9 ? 2 : state.progress >= 4 ? 1 : 0;
                    if (tier > state.tier) {
                        state.tier = tier; this.summary()!.tier = tier;
                        if (tier < 3) this.commands.push(this.command("reinforce"));
                    }
                    if (distance(player, state.position) > terrainEventBalance.ritualRadius && tier > 0) state.exitSince ??= now;
                    else state.exitSince = undefined;
                }
                const claimed = state.kind === "altar" && (state.tier === 3 || state.exitSince !== undefined && now - state.exitSince >= 2000);
                if ((state.kind !== "altar" && state.objects.every(object => object.hp <= 0)) || claimed) {
                    state.stage = "delivery"; state.rewardAt = now + (state.kind === "sinner" ? terrainEventBalance.deliveryMs : 0);
                    if (state.kind !== "sinner") { this.commands.push(this.command("reward")); this.finish("success"); }
                }
            }
        }
        return this.drain();
    }
    public hit(id: number, damage: number, now: number): number {
        if (!this.state || this.state.stage !== "active" || now >= this.state.deadline || !Number.isFinite(damage) || damage <= 0) return 0;
        const object = this.state.objects.find(candidate => candidate.id === id);
        if (!object) return 0;
        const applied = Math.min(object.hp, damage); object.hp -= applied; this.state.lastHitAt = now; return applied;
    }
    public recordDeath(id: number, position: TerrainPoint, player: TerrainPoint, now: number): void {
        const state = this.state;
        if (!state || state.kind !== "altar" || state.stage !== "active" || now >= state.deadline || this.deathIds.has(id)) return;
        if (distance(position, state.position) > terrainEventBalance.ritualRadius || distance(player, state.position) > terrainEventBalance.ritualRadius) return;
        this.deathIds.add(id); state.progress++;
    }
    public suppresses(point: TerrainPoint): boolean {
        return this.state?.kind === "reliquary" && this.state.stage === "active" && distance(point, this.state.position) <= terrainEventBalance.suppressionRadius;
    }
    public snapshot(): TerrainEventState | undefined {
        return this.state ? { ...this.state, position: { ...this.state.position }, objects: this.state.objects.map(object => ({ ...object })) } : undefined;
    }
    public summary(): TerrainEventSummary | undefined { return this.summaries.at(-1); }
    private command(type: TerrainCommand["type"]): TerrainCommand { return { type, tier: this.state!.tier, id: this.state!.id, kind: this.state!.kind, position: { ...this.state!.position } }; }
    private finish(outcome: TerrainEventSummary["outcome"]): void {
        if (!this.state) return;
        this.summary()!.outcome = outcome;
        this.commands.push(this.command("cleanup")); this.state = undefined; this.deathIds.clear();
    }
    private drain(): TerrainCommand[] { const commands = this.commands; this.commands = []; return commands; }
}
