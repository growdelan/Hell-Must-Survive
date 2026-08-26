import { describe, expect, it } from "vitest";

import { applyEnemyDamage } from "./EnemyDefinitions";
import { DamageSource, GateDamagePipeline } from "./GateDamage";
import { flushPostCombatRewards } from "./PostCombatRewards";
import { isExorcismActiveAt } from "./LateEnemyBehaviors";
import { toCorruptionKillProvenance } from "../corruption/CorruptionBalance";

describe("pipeline obrażeń Gate Upgrade", () => {
    it("zapisuje faktycznie zadane obrażenia, szczegółowe źródło i legalną śmierć", () => {
        const pipeline = new GateDamagePipeline();
        const hit = {
            targetId: 7,
            damage: 40,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_moat" as const,
        };

        const armored = pipeline.apply(30, hit, (hp, damage) => applyEnemyDamage("templar", hp, damage));
        const lethal = pipeline.apply(4, hit, (hp, damage) => applyEnemyDamage("penitent", hp, damage));

        expect(armored).toMatchObject({ hp: 4, damageDealt: 26, killed: false });
        expect(lethal).toMatchObject({ hp: 0, damageDealt: 4, killed: true });
        expect(pipeline.getDamageBySource()).toEqual({ gate_moat: 30 });
    });

    it("nie dubluje statystyki po śmierci i zwraca niemutowalny snapshot", () => {
        const pipeline = new GateDamagePipeline();
        const hit = {
            targetId: 7,
            damage: 10,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_moat" as const,
        };

        pipeline.apply(0, hit, (hp) => hp);
        const snapshot = pipeline.getDamageBySource();

        expect(snapshot).toEqual({});
        expect(Object.isFrozen(snapshot)).toBe(true);
    });

    it("rozlicza Infernal Artillery w osobnym liczniku faktycznie zadanych obrażeń", () => {
        const pipeline = new GateDamagePipeline();
        const resolution = pipeline.apply(50, {
            targetId: 4,
            damage: 70,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_artillery",
        }, (hp, damage) => Math.max(0, hp - damage));

        expect(resolution).toMatchObject({ hp: 0, damageDealt: 50, killed: true });
        expect(pipeline.getDamageBySource()).toEqual({ gate_artillery: 50 });
    });

    it("wydziela faktyczny bonus Brand of Ruin bez zwiększania sumy obrażeń", () => {
        const pipeline = new GateDamagePipeline();
        pipeline.apply(50, {
            targetId: 4,
            damage: 48,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_moat",
            bonusSourceId: "gate_brand_amplification",
            baseDamageDealt: 40,
        }, (hp, damage) => Math.max(0, hp - damage));

        expect(pipeline.getDamageBySource()).toEqual({ gate_moat: 40, gate_brand_amplification: 8 });
    });

    it("nie przypisuje Brandowi damage przy lethal overkillu bazowego Gate hitu", () => {
        const pipeline = new GateDamagePipeline();
        pipeline.apply(10, {
            targetId: 4,
            damage: 48,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_moat",
            bonusSourceId: "gate_brand_amplification",
            baseDamageDealt: 10,
        }, () => 0);

        expect(pipeline.getDamageBySource()).toEqual({ gate_moat: 10 });
    });

    it("przekazuje kill do post-combat rewards z pełnym Soulem, a Exorcism tłumi tylko proc Corruption", () => {
        const pipeline = new GateDamagePipeline();
        const deathPosition = { x: 20, y: 20 };
        const killed = pipeline.apply(5, {
            targetId: 7,
            damage: 6,
            source: DamageSource.GateUpgrade,
            sourceId: "gate_moat",
        }, (hp, damage) => Math.max(0, hp - damage));
        let souls = 0;
        let corruptionProcs = 0;

        flushPostCombatRewards(killed.killed ? [{ soulsValue: 44, provenance: "gateMoat" as const }] : [], true, (death) => {
            souls += death.soulsValue;
            const suppressed = isExorcismActiveAt([
                { ...deathPosition, startsAtMs: 1_000, endsAtMs: 2_000 },
            ], deathPosition, 1_500);
            if (!suppressed && toCorruptionKillProvenance(death.provenance) === "standard") {
                corruptionProcs += 1;
            }
        });

        expect({ souls, corruptionProcs }).toEqual({ souls: 44, corruptionProcs: 0 });
    });
});
