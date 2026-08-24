export enum DamageSource {
    GateUpgrade = "gate-upgrade",
}

export const gateDamageSourceIds = [
    "gate_moat",
    "gate_artillery",
    "gate_chains",
    "gate_retaliation",
    "gate_pulse",
    "gate_battlements",
    "gate_maw",
    "gate_brand_explosion",
] as const;

export type GateDamageSourceId = typeof gateDamageSourceIds[number];

export interface GateDamageHit {
    readonly targetId: number;
    readonly damage: number;
    readonly source: DamageSource.GateUpgrade;
    readonly sourceId: GateDamageSourceId;
}

export interface GateDamageResolution {
    readonly hp: number;
    readonly damageDealt: number;
    readonly killed: boolean;
    readonly source: DamageSource.GateUpgrade;
    readonly sourceId: GateDamageSourceId;
}

export class GateDamagePipeline {
    private readonly damageBySource = new Map<GateDamageSourceId, number>();

    public apply(
        currentHp: number,
        hit: GateDamageHit,
        applyRawDamage: (currentHp: number, rawDamage: number) => number,
    ): GateDamageResolution {
        const safeCurrentHp = Number.isFinite(currentHp) ? Math.max(0, currentHp) : 0;
        if (safeCurrentHp <= 0 || !Number.isFinite(hit.damage) || hit.damage <= 0) {
            return {
                hp: safeCurrentHp,
                damageDealt: 0,
                killed: false,
                source: hit.source,
                sourceId: hit.sourceId,
            };
        }

        const hp = Math.min(safeCurrentHp, Math.max(0, applyRawDamage(safeCurrentHp, hit.damage)));
        const damageDealt = safeCurrentHp - hp;
        if (damageDealt > 0) {
            this.damageBySource.set(hit.sourceId, (this.damageBySource.get(hit.sourceId) ?? 0) + damageDealt);
        }
        return {
            hp,
            damageDealt,
            killed: hp === 0,
            source: hit.source,
            sourceId: hit.sourceId,
        };
    }

    public getDamageBySource(): Readonly<Partial<Record<GateDamageSourceId, number>>> {
        return Object.freeze(Object.fromEntries(this.damageBySource));
    }
}
