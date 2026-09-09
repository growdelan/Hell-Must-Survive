import type { PerformanceProfile } from "../playtest/PerformanceProfile";
import type { EnemyRole } from "../combat/Combat";

export const doctrineRevision = "doctrines-v3";
export const doctrineIds = ["baseline", "iron-siege", "holy-procession"] as const;
export type DoctrineId = typeof doctrineIds[number];
export interface DoctrineConfig {
    readonly id: DoctrineId;
    readonly revision: string;
}
export const baselineDoctrine: DoctrineConfig = Object.freeze({ id: "baseline", revision: doctrineRevision });
export const doctrines = Object.freeze({
    baseline: Object.freeze({ name: "Podstawowa krucjata", description: "Znany napór pięciu faz. Broń Wrót i pokonaj Gabriela." }),
    "iron-siege": Object.freeze({ name: "Żelazne Oblężenie", description: "Większy napór od startu. Machiny od 1:00, coraz cięższe natarcia. Wychodź do machin, pilnując Wrót." }),
    "holy-procession": Object.freeze({ name: "Święta Procesja", description: "Większy napór od startu. Procesje od 1:00, coraz liczniejsze wsparcie. Przebij się do kapłana i egzorcysty." }),
});

export function resolveDoctrine(value: unknown): { readonly config: DoctrineConfig; readonly warning?: string } {
    if (value === undefined) return { config: baselineDoctrine };
    if (typeof value === "object" && value !== null && "id" in value && "revision" in value
        && doctrineIds.includes(value.id as DoctrineId) && value.revision === doctrineRevision) {
        return { config: Object.freeze({ id: value.id as DoctrineId, revision: doctrineRevision }) };
    }
    return { config: baselineDoctrine, warning: "Nieobsługiwana doktryna lub rewizja. Użyto bieżącej podstawowej krucjaty; powtórka może się różnić." };
}

export function doctrineRoleWeight(id: DoctrineId, role: EnemyRole, _phaseStartMs: number): number {
    if (id === "baseline") return 1;
    if (id === "iron-siege") return role === "siege-engine" ? 0 : role === "templar" ? 2 : role === "crusader" ? 1.5 : role === "longbowman" ? 0.5 : 1;
    return role === "priest" || role === "exorcist" ? 0 : role === "longbowman" ? 2 : role === "templar" ? 1.5 : 1;
}

export function doctrinePressureStage(activeTimeMs: number): number {
    return activeTimeMs >= 720_000 ? 5 : activeTimeMs >= 540_000 ? 4 : activeTimeMs >= 390_000 ? 3
        : activeTimeMs >= 360_000 ? 2 : activeTimeMs >= 180_000 ? 1 : 0;
}

export function doctrineGroupSize(id: DoctrineId, base: number, activeTimeMs = 0): number {
    const stage = doctrinePressureStage(activeTimeMs);
    return id === "baseline" ? base : Math.max(4, base + (id === "iron-siege" ? 2 + stage : 1 + Math.floor(stage / 2)));
}

export function doctrineIntervalScale(id: DoctrineId, activeTimeMs: number, minimumSize: number, maximumSize: number): number {
    if (id === "baseline") return 1;
    let totalSize = 0;
    for (let size = minimumSize; size <= maximumSize; size++) totalSize += doctrineGroupSize(id, size, activeTimeMs);
    const groupRatio = totalSize / (maximumSize - minimumSize + 1) / ((minimumSize + maximumSize) / 2);
    // Kompensacja wielkości grup zapewnia tę samą krzywą napływu również na mobile.
    return groupRatio / doctrinePressureMultiplier(id, activeTimeMs);
}

export function doctrineCoreLimit(id: DoctrineId, activeTimeMs: number): number {
    if (id === "baseline") return 0;
    const stage = doctrinePressureStage(activeTimeMs);
    return id === "iron-siege" ? (stage < 2 ? 1 : stage < 4 ? 2 : stage - 1) : 1 + Math.min(stage, 4);
}

export function doctrineManeuverInterval(id: DoctrineId, activeTimeMs: number): number {
    return (id === "iron-siege" ? 90_000 : 75_000) * (1 - doctrinePressureStage(activeTimeMs) * 0.12);
}

export function doctrinePerformanceProfile(profile: PerformanceProfile, id: DoctrineId): PerformanceProfile {
    return id === "baseline" ? profile : { ...profile, enemyLimit: Math.ceil(profile.enemyLimit * 1.5) };
}

export function doctrinePressureMultiplier(id: DoctrineId, activeTimeMs: number): number {
    return id === "baseline" ? 1 : 1.4 + doctrinePressureStage(activeTimeMs) * 0.2;
}
