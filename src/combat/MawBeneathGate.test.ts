import { describe, expect, it } from "vitest";

import {
    createMawDevourHit,
    getMawBeneathGateProfile,
    getMawTarSpeedMultiplier,
    getMawTargetClass,
    MawBeneathGateRuntime,
    type MawBeneathGateTarget,
} from "./MawBeneathGate";
import { GateDamagePipeline } from "./GateDamage";
import { flushPostCombatRewards } from "./PostCombatRewards";

const gate = { x: 500, y: 500, width: 300, height: 300 };
const target = (
    id: number,
    x: number,
    targetClass: MawBeneathGateTarget["targetClass"] = "regular",
    y = 500,
): MawBeneathGateTarget => ({ id, x, y, hp: 100, targetClass });

describe("Maw Beneath the Gate", () => {
    it("używa centralnej klasyfikacji elit także dla Templara", () => {
        expect(getMawTargetClass("templar")).toBe("elite");
        expect(getMawTargetClass("paladin")).toBe("elite");
        expect(getMawTargetClass("siege-engine")).toBe("elite");
        expect(getMawTargetClass("penitent")).toBe("regular");
    });

    it.each([
        { rank: 1 as const, cooldownMs: 18_000, range: 140, devours: 1, elite: 55, boss: 60 },
        { rank: 2 as const, cooldownMs: 15_000, range: 170, devours: 1, elite: 75, boss: 80 },
        { rank: 3 as const, cooldownMs: 12_000, range: 200, devours: 2, elite: 100, boss: 100 },
    ])("odczytuje kanoniczny profil rangi $rank", ({ rank, cooldownMs, range, devours, elite, boss }) => {
        expect(getMawBeneathGateProfile(rank, false)).toEqual({
            cooldownMs,
            range,
            telegraphMs: 650,
            maxRegularDevours: devours,
            eliteRawDamage: elite,
            gabrielRawDamage: boss,
            biteRadius: 90,
            tarDurationMs: 0,
            tarRadius: 90,
            regularSpeedMultiplier: 1,
            eliteSpeedMultiplier: 1,
        });
    });

    it("blokuje punkt telegraphu przez 650 ms i nie śledzi celu", () => {
        const runtime = new MawBeneathGateRuntime();
        const started = runtime.advance(0, true, 1, false, gate, [target(1, 700)]);
        expect(started.telegraph).toEqual(expect.objectContaining({ x: 700, y: 500, remainingMs: 650 }));
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 18000, durationMs: 18000, activation: 1 });

        const pending = runtime.advance(649, true, 1, false, gate, [target(1, 800)]);
        expect(pending.telegraph).toEqual(expect.objectContaining({ x: 700, y: 500, remainingMs: 1 }));
        const resolved = runtime.advance(1, true, 1, false, gate, [target(1, 800)]);
        expect(resolved.closure).toEqual(expect.objectContaining({ x: 700, y: 500, devouredTargetIds: [] }));
        expect(runtime.getCooldownSnapshot()).toEqual({ remainingMs: 17350, durationMs: 18000, activation: 1 });
    });

    it("liczy zasięg od obrysu prostokątnych Wrót", () => {
        const runtime = new MawBeneathGateRuntime();
        expect(runtime.advance(0, true, 1, false, gate, [target(1, 791)]).telegraph).toBeUndefined();
        expect(runtime.advance(0, true, 1, false, gate, [target(1, 790)]).telegraph)
            .toEqual(expect.objectContaining({ x: 790 }));
    });

    it("Rank III pożera maksymalnie dwóch regularnych w zamrożonym obszarze", () => {
        const runtime = new MawBeneathGateRuntime();
        runtime.advance(0, true, 3, false, gate, [target(1, 700)]);
        const closure = runtime.advance(650, true, 3, false, gate, [
            target(1, 700), target(2, 720), target(3, 730),
        ]).closure;
        expect(closure?.devouredTargetIds).toEqual([1, 2]);
        expect(closure?.hits).toEqual([]);
    });

    it.each([
        { rank: 1 as const, targetClass: "elite" as const, damage: 55, kind: "maw-elite" },
        { rank: 2 as const, targetClass: "elite" as const, damage: 75, kind: "maw-elite" },
        { rank: 1 as const, targetClass: "boss" as const, damage: 60, kind: "maw-boss" },
        { rank: 2 as const, targetClass: "boss" as const, damage: 80, kind: "maw-boss" },
        { rank: 3 as const, targetClass: "boss" as const, damage: 100, kind: "maw-boss" },
    ])("zadaje jawne obrażenia zamiast devour klasy $targetClass", ({ rank, targetClass, damage, kind }) => {
        const runtime = new MawBeneathGateRuntime();
        runtime.advance(0, true, rank, false, gate, [target(0, 700, targetClass)]);
        expect(runtime.advance(650, true, rank, false, gate, [target(0, 700, targetClass)]).closure)
            .toEqual(expect.objectContaining({
                devouredTargetIds: [],
                hits: [expect.objectContaining({ targetId: 0, damage, kind, sourceId: "gate_maw" })],
            }));
    });

    it("Ascended pozostawia smołę 2,5 s i stosuje właściwy slow bez statusu bossa", () => {
        const runtime = new MawBeneathGateRuntime();
        runtime.advance(0, true, 1, true, gate, [target(1, 700)]);
        const tar = runtime.advance(650, true, 1, true, gate, [target(1, 700)]).tar;
        expect(tar).toEqual(expect.objectContaining({ remainingMs: 2500, radius: 90 }));
        expect(getMawTarSpeedMultiplier(tar, target(1, 750))).toBe(0.78);
        expect(getMawTarSpeedMultiplier(tar, target(2, 750, "elite"))).toBe(0.9);
        expect(getMawTarSpeedMultiplier(tar, target(0, 750, "boss"))).toBe(1);
        expect(getMawTarSpeedMultiplier(tar, target(3, 850))).toBe(1);
        expect(runtime.advance(2500, true, 1, true, gate, []).tar).toBeUndefined();
    });

    it("zamraża telegraph, cooldown i smołę podczas pauzy oraz resetuje statystykę", () => {
        const runtime = new MawBeneathGateRuntime();
        runtime.advance(0, true, 1, true, gate, [target(1, 700)]);
        expect(runtime.advance(10_000, false, 1, true, gate, [target(1, 700)]).telegraph?.remainingMs).toBe(650);
        runtime.advance(650, true, 1, true, gate, [target(1, 700)]);
        expect(runtime.advance(10_000, false, 1, true, gate, []).tar?.remainingMs).toBe(2500);
        runtime.recordDevours(1);
        expect(runtime.getEnemiesDevoured()).toBe(1);
        runtime.reset();
        expect(runtime.getEnemiesDevoured()).toBe(0);
        expect(runtime.advance(0, true, 0, false, gate, [])).toEqual({
            organ: { telegraph: undefined, closure: undefined, tar: undefined },
            telegraph: undefined,
            closure: undefined,
            tar: undefined,
        });
    });

    it.each([
        { rank: 1 as const, cooldownMs: 18_000 },
        { rank: 2 as const, cooldownMs: 15_000 },
        { rank: 3 as const, cooldownMs: 12_000 },
    ])("respektuje cooldown rangi $rank i nie zużywa go podczas pauzy", ({ rank, cooldownMs }) => {
        const runtime = new MawBeneathGateRuntime();
        runtime.advance(0, true, rank, false, gate, [target(1, 700)]);
        runtime.advance(650, true, rank, false, gate, [target(1, 700)]);

        expect(runtime.advance(cooldownMs - 651, true, rank, false, gate, [target(1, 700)]).telegraph)
            .toBeUndefined();
        expect(runtime.advance(10_000, false, rank, false, gate, [target(1, 700)]).telegraph)
            .toBeUndefined();
        expect(runtime.advance(1, true, rank, false, gate, [target(1, 700)]).telegraph)
            .toEqual(expect.objectContaining({ remainingMs: 650 }));
    });

    it("egzekucja przechodzi przez GateDamagePipeline dokładnie raz", () => {
        const pipeline = new GateDamagePipeline();
        const hit = createMawDevourHit(7, 40);
        const first = pipeline.apply(40, hit, () => 0);
        const duplicate = pipeline.apply(first.hp, hit, () => 0);

        expect(first).toEqual(expect.objectContaining({ hp: 0, damageDealt: 40, killed: true, sourceId: "gate_maw" }));
        expect(duplicate).toEqual(expect.objectContaining({ damageDealt: 0, killed: false }));
        expect(pipeline.getDamageBySource()).toEqual({ gate_maw: 40 });
    });

    it("rozlicza dokładnie jeden pełny Soul i pomija reward po zakończeniu runu", () => {
        const pipeline = new GateDamagePipeline();
        const hit = createMawDevourHit(7, 40);
        const first = pipeline.apply(40, hit, () => 0);
        const duplicate = pipeline.apply(first.hp, hit, () => 0);
        const rewards = [first, duplicate].flatMap((resolution) => resolution.killed
            ? [{ soulsValue: 44, provenance: "gateMaw" as const }]
            : []);
        let souls = 0;

        expect(flushPostCombatRewards(rewards, true, (reward) => {
            souls += reward.soulsValue;
        })).toBe(1);
        expect(souls).toBe(44);
        expect(flushPostCombatRewards(rewards, false, (reward) => {
            souls += reward.soulsValue;
        })).toBe(0);
        expect(souls).toBe(44);
    });
});
