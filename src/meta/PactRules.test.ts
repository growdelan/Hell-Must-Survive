import { describe, expect, it } from "vitest";

import { createPactRunProfile, getPactGateMaxHp, getPactLeviathanDamage } from "./PactRules";
import { SoulFurnaceRuntime } from "../combat/SoulFurnace";

describe("profil wykonawczy Paktów", () => {
    it("zachowuje bazową grę przy Potępieniu 0", () => {
        expect(createPactRunProfile({ "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0 }))
            .toEqual({
                ranks: { "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0 },
                condemnation: 0,
                gateHpMultiplier: 1,
                enemyLeviathanDamageMultiplier: 1,
                gabrielHpMultiplier: 1,
                gabrielDamageMultiplier: 1,
                estimatedEmberMultiplier: 1,
            });
    });

    it.each([
        [1, 0.9, 1.1, 1.15, 1.18],
        [2, 0.8, 1.2, 1.3, 1.36],
        [3, 0.7, 1.3, 1.45, 1.54],
    ])("stosuje rangę %i każdego Paktu", (rank, gate, enemy, hp, gabrielDamage) => {
        const profile = createPactRunProfile({
            "broken-bastion": rank,
            "blood-price": rank,
            "unbroken-champion": rank,
        });
        expect(profile).toMatchObject({
            condemnation: rank * 3,
            gateHpMultiplier: gate,
            enemyLeviathanDamageMultiplier: enemy,
            gabrielHpMultiplier: hp,
            gabrielDamageMultiplier: gabrielDamage,
        });
    });

    it("sumuje Blood Price i Unbroken Champion addytywnie do +54%", () => {
        const profile = createPactRunProfile({
            "broken-bastion": 0,
            "blood-price": 3,
            "unbroken-champion": 3,
        });
        expect(profile.gabrielDamageMultiplier).toBeCloseTo(1.54);
        expect(getPactLeviathanDamage(100, 100, profile)).toEqual({ enemy: 130, gabriel: 154, total: 284 });
    });

    it("skaluje startowe maksimum Wrót, ale nie dotyka go przy randze zero", () => {
        expect(getPactGateMaxHp(650, createPactRunProfile({
            "broken-bastion": 3, "blood-price": 0, "unbroken-champion": 0,
        }))).toBe(455);
        expect(getPactGateMaxHp(650, createPactRunProfile({
            "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0,
        }))).toBe(650);
    });

    it.each([
        ["broken-bastion", 1, 0.9], ["broken-bastion", 2, 0.8], ["broken-bastion", 3, 0.7],
        ["blood-price", 1, 1.1], ["blood-price", 2, 1.2], ["blood-price", 3, 1.3],
        ["unbroken-champion", 1, 1.15], ["unbroken-champion", 2, 1.3], ["unbroken-champion", 3, 1.45],
    ] as const)("izoluje %s rangi %i", (id, rank, expected) => {
        const ranks = { "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0 };
        ranks[id] = rank;
        const profile = createPactRunProfile(ranks);
        const actual = id === "broken-bastion" ? profile.gateHpMultiplier
            : id === "blood-price" ? profile.enemyLeviathanDamageMultiplier
                : profile.gabrielHpMultiplier;
        expect(actual).toBe(expected);
        expect(profile.condemnation).toBe(rank);
    });

    it("zachowuje procenty leczenia i Ward przy obniżonym maksimum Wrót", () => {
        const profile = createPactRunProfile({
            "broken-bastion": 3, "blood-price": 0, "unbroken-champion": 0,
        });
        const gateMaxHp = getPactGateMaxHp(650, profile);
        const furnace = new SoulFurnaceRuntime();
        const resolution = furnace.resolveDeath(1, 0, gateMaxHp, gateMaxHp, 0, 3, false);

        expect(gateMaxHp).toBe(455);
        expect(resolution.soulWardGained).toBeCloseTo(2.275);
        expect(furnace.getSnapshot(gateMaxHp, 3, false).soulWardMaxHp).toBeCloseTo(27.3);
    });
});
