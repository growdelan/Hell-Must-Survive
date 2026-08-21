import type { EnemyRole } from "./Combat";

export interface EnemyDefinition {
    readonly role: EnemyRole;
    readonly maxHp: number;
    readonly speed: number;
    readonly attackRange: number;
    readonly attackCooldownMs: number;
    readonly leviathanDamage: number;
    readonly gateDamage: number;
    readonly soulsValue: number;
    readonly radius: number;
    readonly tint: number;
    readonly damageTakenMultiplier: number;
    readonly preferredMinimumRange?: number;
    readonly leviathanContactRange?: number;
}

export const enemyDefinitions: Readonly<Record<EnemyRole, EnemyDefinition>> = {
    penitent: {
        role: "penitent",
        maxHp: 45,
        speed: 112,
        attackRange: 108,
        attackCooldownMs: 780,
        leviathanDamage: 9,
        gateDamage: 13,
        soulsValue: 20,
        radius: 18,
        tint: 0xe8d695,
        damageTakenMultiplier: 1,
    },
    crusader: {
        role: "crusader",
        maxHp: 80,
        speed: 92,
        attackRange: 108,
        attackCooldownMs: 780,
        leviathanDamage: 16,
        gateDamage: 16,
        soulsValue: 30,
        radius: 23,
        tint: 0x9fb4ca,
        damageTakenMultiplier: 1,
    },
    longbowman: {
        role: "longbowman",
        maxHp: 60,
        speed: 98,
        attackRange: 520,
        preferredMinimumRange: 340,
        attackCooldownMs: 1900,
        leviathanDamage: 13,
        gateDamage: 13,
        soulsValue: 32,
        radius: 19,
        tint: 0x85b477,
        damageTakenMultiplier: 1,
        leviathanContactRange: 720,
    },
    templar: {
        role: "templar",
        maxHp: 180,
        speed: 72,
        attackRange: 116,
        attackCooldownMs: 1050,
        leviathanDamage: 21,
        gateDamage: 21,
        soulsValue: 48,
        radius: 27,
        tint: 0xd9dce8,
        damageTakenMultiplier: 0.65,
    },
};

export function applyEnemyDamage(role: EnemyRole, currentHp: number, damage: number, ignoresArmor = false): number {
    if (!Number.isFinite(damage) || damage <= 0) {
        return Math.max(0, currentHp);
    }
    const multiplier = ignoresArmor ? 1 : enemyDefinitions[role].damageTakenMultiplier;
    return Math.max(0, currentHp - damage * multiplier);
}
