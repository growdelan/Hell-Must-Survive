import { pactIds, type PactId } from "./MetaIdentifiers";

export interface PactRunProfile {
    readonly ranks: Readonly<Record<PactId, number>>;
    readonly condemnation: number;
    readonly gateHpMultiplier: number;
    readonly enemyLeviathanDamageMultiplier: number;
    readonly gabrielHpMultiplier: number;
    readonly gabrielDamageMultiplier: number;
    readonly estimatedEmberMultiplier: number;
}

export function createPactRunProfile(ranks: Readonly<Record<PactId, number>>): PactRunProfile {
    const normalized = Object.freeze(Object.fromEntries(pactIds.map((id) => [
        id,
        Math.min(3, Math.max(0, Math.floor(Number.isFinite(ranks[id]) ? ranks[id] : 0))),
    ])) as Record<PactId, number>);
    const brokenBastion = normalized["broken-bastion"];
    const bloodPrice = normalized["blood-price"];
    const unbrokenChampion = normalized["unbroken-champion"];
    const condemnation = pactIds.reduce((sum, id) => sum + normalized[id], 0);
    return Object.freeze({
        ranks: normalized,
        condemnation,
        gateHpMultiplier: (100 - brokenBastion * 10) / 100,
        enemyLeviathanDamageMultiplier: (100 + bloodPrice * 10) / 100,
        gabrielHpMultiplier: (100 + unbrokenChampion * 15) / 100,
        gabrielDamageMultiplier: (100 + bloodPrice * 10 + unbrokenChampion * 8) / 100,
        estimatedEmberMultiplier: (100 + condemnation * 8) / 100,
    });
}

export function getPactDescription(id: PactId, rank: number): string {
    const safeRank = Math.min(3, Math.max(0, Math.floor(rank)));
    if (id === "broken-bastion") return `Wrota: -${safeRank * 10}% maks. i startowego HP`;
    if (id === "blood-price") return `Obrażenia Lewiatana od wrogów: +${safeRank * 10}%`;
    return `Gabriel: +${safeRank * 15}% HP, +${safeRank * 8}% obrażeń; bonus Żaru dopiero po dotarciu do niego`;
}

export function getPactGateMaxHp(baseMaxHp: number, profile: PactRunProfile): number {
    return Math.round(Math.max(0, baseMaxHp) * profile.gateHpMultiplier);
}

export function getPactLeviathanDamage(
    enemyDamage: number,
    gabrielDamage: number,
    profile: PactRunProfile,
): Readonly<{ enemy: number; gabriel: number; total: number }> {
    const enemy = Math.max(0, enemyDamage) * profile.enemyLeviathanDamageMultiplier;
    const gabriel = Math.max(0, gabrielDamage) * profile.gabrielDamageMultiplier;
    return Object.freeze({ enemy, gabriel, total: enemy + gabriel });
}
