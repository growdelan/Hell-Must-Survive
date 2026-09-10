import { synergyNames, type SynergyId } from "../progression/SynergyCatalog";
import type { UpgradePath } from "../progression/Upgrades";
import { upgradePaths } from "./MetaIdentifiers";
import type { RunMetaSelection } from "./RunMetaConfig";
import type { MetaProfileV1 } from "./MetaProfile";
import { areDoctrinesUnlocked } from "./DoctrineAccess";

export const trialRevision = "trials-v1";
export const trialIds = ["T01", "T02", "T03", "T04", "T05", "T06", "T07", "T08"] as const;
export type TrialId = typeof trialIds[number];
export type TrialSelection = Readonly<{ id: "T01"; revision: string; synergyId: SynergyId }>
    | Readonly<{ id: Exclude<TrialId, "T01">; revision: string }>;
export interface TrialBook {
    readonly completed: readonly TrialId[];
    readonly paths: readonly UpgradePath[];
    readonly equippedTitle?: TrialId;
}
export const trialCatalog = Object.freeze(Object.fromEntries([
    ["T01", "Architekt Zagłady", "Aktywuj wybraną poznaną synergię i wygraj."],
    ["T02", "Strażnik Wrót", "Wygraj z co najmniej 50% końcowego maksymalnego HP Wrót."],
    ["T03", "Pan Rytuału", "Ukończ Ołtarz Nienasycenia na III progu i wygraj."],
    ["T04", "Trzy Oblicza", "Wygraj z każdą z trzech ścieżek jako pierwszym Awakens."],
    ["T05", "Wyzwoliciel Potępionych", "Uwolnij Spętanego Grzesznika i wygraj."],
    ["T06", "Łamacz Relikwii", "Przechwyć Krucjatę Relikwiarza i wygraj."],
    ["T07", "Pogromca Oblężenia", "Wygraj w Żelaznym Oblężeniu."],
    ["T08", "Koniec Procesji", "Wygraj w Świętej Procesji."],
].map(([id, name, condition]) => [id, Object.freeze({ name, condition })])) as Record<TrialId, Readonly<{ name: string; condition: string }>>);

export function isTrialId(value: unknown): value is TrialId {
    return trialIds.includes(value as TrialId);
}
export function decodeTrial(value: unknown): TrialSelection | undefined {
    if (typeof value !== "object" || value === null) return undefined;
    const data = value as Record<string, unknown>;
    if (!isTrialId(data.id) || data.revision !== trialRevision) return undefined;
    if (data.id === "T01") {
        if (typeof data.synergyId !== "string" || !Object.hasOwn(synergyNames, data.synergyId)) return undefined;
        return Object.freeze({ id: data.id, revision: trialRevision, synergyId: data.synergyId as SynergyId });
    }
    return data.synergyId === undefined ? Object.freeze({ id: data.id, revision: trialRevision }) : undefined;
}
export function normalizeTrialBook(value?: unknown): TrialBook {
    const data = typeof value === "object" && value !== null ? value as Record<string, unknown> : {};
    const completed = [...new Set(Array.isArray(data.completed) ? data.completed.filter(isTrialId) : [])];
    const paths = [...new Set<UpgradePath>(Array.isArray(data.paths)
        ? data.paths.filter((path): path is UpgradePath => upgradePaths.includes(path)) : [])];
    return Object.freeze({ completed: Object.freeze(completed), paths: Object.freeze(paths),
        ...(isTrialId(data.equippedTitle) && completed.includes(data.equippedTitle) ? { equippedTitle: data.equippedTitle } : {}) });
}
export function trialLockReason(trial: TrialSelection, selection: RunMetaSelection, profile: MetaProfileV1,
    recipes: readonly SynergyId[]): string | undefined {
    if (!profile.completedChallenges.includes("first-formal-result")) return "Księgę odblokujesz po pierwszym formalnym wyniku.";
    if (trial.id === "T01" && !recipes.includes(trial.synergyId)) return "Najpierw poznaj pełną recepturę tej synergii.";
    const doctrine = trial.id === "T07" ? "iron-siege" : trial.id === "T08" ? "holy-procession" : undefined;
    if (doctrine !== undefined) {
        if (!areDoctrinesUnlocked(profile, selection)) return "Najpierw wygraj podstawową krucjatę.";
        if (selection.doctrine?.id !== doctrine) return "Najpierw wybierz właściwą doktrynę powyżej.";
    }
    return undefined;
}
export function authorizeTrial<T extends RunMetaSelection>(selection: T, profile: MetaProfileV1,
    recipes: readonly SynergyId[]): T {
    const trial = decodeTrial(selection.trial);
    const reason = selection.trial === undefined ? undefined : trial === undefined
        ? "Nieobsługiwany cel Księgi." : trialLockReason(trial, selection, profile, recipes);
    const { trial: _trial, trialWarning: _warning, equippedTitle, ...rest } = selection;
    return Object.freeze({ ...rest,
        ...(equippedTitle !== undefined && normalizeTrialBook(profile.trialBook).completed.includes(equippedTitle) ? { equippedTitle } : {}),
        ...(trial === undefined || reason !== undefined ? {} : { trial }),
        ...(reason === undefined ? (selection.trialWarning === undefined ? {} : { trialWarning: selection.trialWarning })
            : { trialWarning: `Zdjęto próbę: ${reason}` }) }) as T;
}
