import type { EnemyRole } from "./Combat";
import { resolveTargetClass } from "./TargetClassification";

export interface EnemyDefinition {
    readonly role: EnemyRole;
    readonly maxHp: number;
    readonly speed: number;
    readonly attackRange: number;
    readonly attackCooldownMs: number;
    readonly leviathanDamage: number;
    readonly gateDamage: number;
    readonly soulsValue: number;
    readonly displayWidth: number;
    readonly proceduralDisplayWidth?: number;
    readonly collisionRadius: number;
    readonly tint: number;
    readonly damageTakenMultiplier: number;
    readonly preferredMinimumRange?: number;
    readonly leviathanContactRange?: number;
}

export const enemyDefinitions: Readonly<Record<EnemyRole, EnemyDefinition>> = {
    penitent: {
        role: "penitent",
        maxHp: 45,
        speed: 125,
        attackRange: 108,
        attackCooldownMs: 780,
        leviathanDamage: 9,
        gateDamage: 13,
        soulsValue: 20,
        displayWidth: 56,
        collisionRadius: 12,
        tint: 0xe8d695,
        damageTakenMultiplier: 1,
    },
    crusader: {
        role: "crusader",
        maxHp: 80,
        speed: 95,
        attackRange: 108,
        attackCooldownMs: 780,
        leviathanDamage: 16,
        gateDamage: 16,
        soulsValue: 30,
        displayWidth: 56,
        collisionRadius: 15,
        tint: 0x9fb4ca,
        damageTakenMultiplier: 1,
    },
    longbowman: {
        role: "longbowman",
        maxHp: 60,
        speed: 90,
        attackRange: 520,
        preferredMinimumRange: 340,
        attackCooldownMs: 1900,
        leviathanDamage: 13,
        gateDamage: 10,
        soulsValue: 32,
        displayWidth: 56,
        collisionRadius: 12,
        tint: 0x85b477,
        damageTakenMultiplier: 1,
        leviathanContactRange: 720,
    },
    templar: {
        role: "templar",
        maxHp: 180,
        speed: 65,
        attackRange: 116,
        attackCooldownMs: 1050,
        leviathanDamage: 21,
        gateDamage: 21,
        soulsValue: 48,
        displayWidth: 56,
        collisionRadius: 18,
        tint: 0xd9dce8,
        damageTakenMultiplier: 0.65,
    },
    priest: {
        role: "priest",
        maxHp: 105,
        speed: 80,
        attackRange: 280,
        attackCooldownMs: 1800,
        leviathanDamage: 11,
        gateDamage: 11,
        soulsValue: 44,
        displayWidth: 56,
        collisionRadius: 14,
        tint: 0xf0df9f,
        damageTakenMultiplier: 1,
        preferredMinimumRange: 180,
    },
    exorcist: {
        role: "exorcist",
        maxHp: 135,
        speed: 72,
        attackRange: 310,
        attackCooldownMs: 2100,
        leviathanDamage: 15,
        gateDamage: 15,
        soulsValue: 56,
        displayWidth: 56,
        collisionRadius: 16,
        tint: 0xc39ce5,
        damageTakenMultiplier: 1,
        preferredMinimumRange: 210,
    },
    paladin: {
        role: "paladin",
        maxHp: 250,
        speed: 105,
        attackRange: 124,
        attackCooldownMs: 1250,
        leviathanDamage: 28,
        gateDamage: 24,
        soulsValue: 72,
        displayWidth: 56,
        collisionRadius: 19,
        tint: 0xf1c45e,
        damageTakenMultiplier: 0.72,
    },
    "siege-engine": {
        role: "siege-engine",
        maxHp: 460,
        speed: 42,
        attackRange: 230,
        attackCooldownMs: 4400,
        leviathanDamage: 0,
        gateDamage: 78,
        soulsValue: 110,
        displayWidth: 98.8,
        proceduralDisplayWidth: 88,
        collisionRadius: 38,
        tint: 0x9e5942,
        damageTakenMultiplier: 0.8,
    },
};

export function getEnemyDisplayWidth(role: EnemyRole, proceduralArt: boolean): number {
    const definition = enemyDefinitions[role];
    return proceduralArt ? definition.proceduralDisplayWidth ?? definition.displayWidth : definition.displayWidth;
}

export function getEnemyGateAttackRange(role: EnemyRole): number {
    const definition = enemyDefinitions[role];
    return role === "penitent" || role === "crusader" || role === "templar" || role === "paladin"
        ? definition.collisionRadius + 4
        : definition.attackRange;
}

export function isEliteEnemyRole(role: EnemyRole): boolean {
    return resolveTargetClass(role) === "elite";
}

export function applyEnemyDamage(role: EnemyRole, currentHp: number, damage: number, ignoresArmor = false): number {
    if (!Number.isFinite(damage) || damage <= 0) {
        return Math.max(0, currentHp);
    }
    const multiplier = ignoresArmor ? 1 : enemyDefinitions[role].damageTakenMultiplier;
    return Math.max(0, currentHp - damage * multiplier);
}
