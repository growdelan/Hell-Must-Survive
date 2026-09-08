import { gateDamageSourceIds } from "../combat/GateDamage.ts";
import { synergyNames, type SynergyCounter, type SynergyId } from "../progression/SynergyCatalog.ts";
import type { BalanceEventV1 } from "./BalanceRunTrace.ts";

export const outgoingDamageSources = [...gateDamageSourceIds, ...Object.keys(synergyNames),
    "leviathan-direct", "leviathan-autonomous", "corruption-environment", "terrain-altar", "debug"] as const;
export interface EnemyDamagePayload {
    readonly hitId: number;
    readonly targetId: number;
    readonly sourceId: string;
    readonly beforeHp: number;
    readonly afterHp: number;
    readonly damage: number;
    readonly bonusSourceId?: "hunger-of-ruin";
    readonly bonusDamage?: number;
}
export interface SynergyDiagnosticsSnapshot {
    readonly enabled: boolean;
    readonly counters: Readonly<Partial<Record<SynergyId, Readonly<SynergyCounter>>>>;
    readonly peaks: Readonly<{ burns: number; trails: number; spores: number; defenders?: number; marks?: number }>;
    readonly damageBySource: Readonly<Record<string, number>>;
}

export class OutgoingDamageLedger {
    private hitId = 0;
    private readonly totals: Record<string, number> = Object.create(null);
    public record(targetId: number, sourceId: string, beforeHp: number, afterHp: number, bonusDamage = 0): EnemyDamagePayload | undefined {
        const damage = beforeHp - afterHp;
        if (!Number.isFinite(damage) || damage <= 0) return undefined;
        const bonus = Math.max(0, Math.min(damage, Number.isFinite(bonusDamage) ? bonusDamage : 0));
        this.totals[sourceId] = (this.totals[sourceId] ?? 0) + damage - bonus;
        if (bonus > 0) this.totals["hunger-of-ruin"] = (this.totals["hunger-of-ruin"] ?? 0) + bonus;
        return { hitId: ++this.hitId, targetId, sourceId, beforeHp, afterHp, damage,
            ...(bonus > 0 ? { bonusSourceId: "hunger-of-ruin" as const, bonusDamage: bonus } : {}) };

    }
    public snapshot(): Readonly<Record<string, number>> { return { ...this.totals }; }
}

export function analyzeSynergyDiagnostics(events: readonly BalanceEventV1[], revision: string) {
    const errors: string[] = [];
    const snapshots = events.filter((event) => event.type === "snapshot")
        .map((event) => (event.payload as { synergies?: SynergyDiagnosticsSnapshot } | null)?.synergies)
        .filter((snapshot) => snapshot !== undefined);
    const latest = snapshots.at(-1);
    const lastSnapshotEvent = events.filter((event) => event.type === "snapshot").at(-1);
    if (latest === undefined) {
        if (revision.startsWith("prd-012-") || revision.startsWith("terrain-events-")) errors.push("Brak diagnostyki synergii w nowej kohorcie.");
        return { supported: false, reason: "Trace nie zawiera diagnostyki PRD 012; brak danych nie oznacza zerowego wkładu.", errors };
    }
    const totals: Record<string, number> = Object.create(null);
    const hitIds = new Set<number>();
    let unknownSources = 0;
    for (const event of events.filter((event) => event.type === "enemy-damage" && event.sequence <= (lastSnapshotEvent?.sequence ?? 0))) {
        const hit = event.payload as EnemyDamagePayload | null;
        if (typeof hit !== "object" || hit === null || !Number.isInteger(hit.hitId) || hit.hitId <= 0 || !Number.isInteger(hit.targetId)
            || !Number.isFinite(hit.beforeHp) || !Number.isFinite(hit.afterHp) || hit.afterHp < 0
            || !Number.isFinite(hit.damage) || hit.damage <= 0 || Math.abs(hit.beforeHp - hit.afterHp - hit.damage) > 0.00001) {
            errors.push("Niepoprawny bilans skutecznego trafienia."); continue;
        }
        if (hitIds.has(hit.hitId)) { errors.push(`Podwójny hitId ${hit.hitId}.`); continue; }
        hitIds.add(hit.hitId);
        if (!outgoingDamageSources.includes(hit.sourceId)) unknownSources += 1;
        const bonus = hit.bonusDamage ?? 0;
        if (!Number.isFinite(bonus) || bonus < 0 || bonus > hit.damage || bonus > 0 && hit.bonusSourceId !== "hunger-of-ruin") {
            errors.push("Niepoprawna atrybucja premii synergii."); continue;
        }
        totals[hit.sourceId] = (totals[hit.sourceId] ?? 0) + hit.damage - bonus;
        if (bonus > 0) totals["hunger-of-ruin"] = (totals["hunger-of-ruin"] ?? 0) + bonus;
    }
    if (unknownSources > 0) errors.push(`Nieznane źródła zadanych obrażeń: ${unknownSources}.`);
    if (!isRecord(latest) || typeof latest.enabled !== "boolean" || !isRecord(latest.damageBySource) || !isRecord(latest.counters)
        || !isRecord(latest.peaks)) {
        errors.push("Niepoprawny snapshot diagnostyki synergii.");
        return { supported: true, errors };
    }
    for (const [pool, limit] of Object.entries({ burns: 16, trails: 12, spores: 8 })) {
        const value = latest.peaks[pool as keyof typeof latest.peaks];
        if (!Number.isInteger(value) || Number(value) < 0 || Number(value) > limit) errors.push(`Niepoprawny szczyt puli: ${pool}.`);
    }
    if (latest.peaks.defenders !== undefined && (!Number.isInteger(latest.peaks.defenders) || Number(latest.peaks.defenders) < 0 || Number(latest.peaks.defenders) > 6)) errors.push("Niepoprawny szczyt puli: defenders.");
    if (latest.peaks.marks !== undefined && (!Number.isInteger(latest.peaks.marks) || Number(latest.peaks.marks) < 0 || Number(latest.peaks.marks) > 16)) errors.push("Niepoprawny szczyt puli: marks.");
    for (const [id, counter] of Object.entries(latest.counters)) {
        if (!(id in synergyNames) || !isRecord(counter)
            || (["triggers", "rejected", "damage", "wardAdded", "hatched"] as const).some((key) => !Number.isFinite(counter[key]) || Number(counter[key]) < 0)) {
            errors.push(`Niepoprawne liczniki synergii: ${id}.`);
        }
    }
    for (const source of new Set([...Object.keys(totals), ...Object.keys(latest.damageBySource)])) {
        const recorded = latest.damageBySource[source] ?? 0;
        if (!Number.isFinite(recorded) || Math.abs((totals[source] ?? 0) - recorded) > 0.01) errors.push(`Nieuzgodniony ledger obrażeń: ${source}.`);
    }
    for (const id of Object.keys(synergyNames) as SynergyId[]) {
        const damage = latest.counters[id]?.damage ?? 0;
        if (!Number.isFinite(damage) || Math.abs((totals[id] ?? 0) - damage) > 0.01) errors.push(`Nieuzgodniony wkład synergii: ${id}.`);
    }
    return { supported: true, asOfActiveTimeMs: lastSnapshotEvent?.activeTimeMs, enabled: latest.enabled, counters: latest.counters, peaks: latest.peaks,
        damageBySource: totals, totalDamage: Object.values(totals).reduce((sum, value) => sum + value, 0), unknownSources, errors };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
