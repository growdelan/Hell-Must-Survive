import { resolveDoctrine } from "../crusade/CrusadeDoctrines";
import { upgradePaths } from "./MetaIdentifiers";
import type { UpgradePath } from "../progression/Upgrades";
import type { TerrainEventSummary } from "../events/TerrainEvents";
import { synergyNames, type SynergyId } from "../progression/SynergyCatalog";
import type { RunResult } from "../run/RunSession";
import type { RunMetaSelection } from "./RunMetaConfig";
import { decodeTrial, normalizeTrialBook, trialCatalog, type TrialBook, type TrialId } from "./TrialBook";

export interface TrialEvidence {
    readonly firstAwakenedPath?: UpgradePath;
    readonly terrainEvents?: readonly Readonly<TerrainEventSummary>[];
    readonly activatedSynergies?: readonly SynergyId[];
    readonly gateHp: number;
    readonly gateMaxHp: number;
}
export interface TrialProgress {
    readonly name: string;
    readonly condition: string;
    readonly detail: string;
    readonly satisfied: boolean;
    readonly completed: boolean;
}
export interface TrialReceipt {
    readonly id: TrialId;
    readonly status: "not-completed" | "reward" | "step" | "already-completed" | "ineligible" | "save-failed";
    readonly paths: TrialBook["paths"];
}
export function evaluateTrial(selection: RunMetaSelection, book: TrialBook, evidence: TrialEvidence): TrialProgress | undefined {
    const trial = decodeTrial(selection.trial);
    if (trial === undefined) return undefined;
    const firstPath = upgradePaths.find(path => path === evidence.firstAwakenedPath);
    let satisfied = false;
    switch (trial.id) {
        case "T01":
            satisfied = evidence.activatedSynergies?.includes(trial.synergyId) === true;
            break;
        case "T02":
            satisfied = Number.isFinite(evidence.gateHp) && Number.isFinite(evidence.gateMaxHp)
                && evidence.gateMaxHp > 0 && evidence.gateHp * 2 >= evidence.gateMaxHp;
            break;
        case "T03":
        case "T05":
        case "T06": {
            const kind = trial.id === "T03" ? "altar" : trial.id === "T05" ? "sinner" : "reliquary";
            satisfied = evidence.terrainEvents?.some(event => event.kind === kind && event.outcome === "success"
                && (trial.id !== "T03" || event.tier === 3)) === true;
            break;
        }
        case "T04":
            satisfied = firstPath !== undefined;
            break;
        case "T07":
        case "T08": {
            const doctrine = resolveDoctrine(selection.doctrine);
            satisfied = doctrine.warning === undefined && doctrine.config.id === (trial.id === "T07" ? "iron-siege" : "holy-procession");
            break;
        }
    }
    const detail = trial.id === "T04" ? `Zapisane ${book.paths.length}/3; bieżące: ${firstPath ?? "brak"}` : trial.id === "T02" ? `HP Wrót ${Number.isFinite(evidence.gateHp / evidence.gateMaxHp)
        ? Math.floor(evidence.gateHp / evidence.gateMaxHp * 100) : 0}% / 50%` : trial.id === "T01" ? synergyNames[trial.synergyId] : trial.id === "T07" || trial.id === "T08" ? "Wygraj w tej doktrynie" : "Wydarzenie";
    return Object.freeze({ ...trialCatalog[trial.id], detail, satisfied, completed: book.completed.includes(trial.id) });
}
export function trialProgressText(progress?: TrialProgress): string {
    if (progress === undefined) return "";
    return `${progress.name} · ${progress.completed ? "ukończona — bez ponownej nagrody" : `${progress.detail} · ${progress.satisfied ? "spełnione — wygraj" : "w toku"}`}`;
}
export function settleTrial(bookValue: TrialBook | undefined, result: RunResult): { book: TrialBook; receipt?: TrialReceipt } {
    const book = normalizeTrialBook(bookValue);
    const trial = decodeTrial(result.metaConfig?.trial);
    if (trial === undefined || result.metaConfig === undefined) return { book };
    const progress = evaluateTrial(result.metaConfig, book, { gateHp: result.hp.gate.current, gateMaxHp: result.hp.gate.max, activatedSynergies: result.activatedSynergies, terrainEvents: result.terrainEvents, firstAwakenedPath: result.metaAudit?.firstAwakenedPath });
    const eligible = result.metaAudit?.formal === true;
    const candidate = eligible && result.outcome === "won" && progress?.satisfied === true;
    const paths = trial.id === "T04" && candidate && result.metaAudit?.firstAwakenedPath !== undefined
        ? [...new Set([...book.paths, result.metaAudit.firstAwakenedPath])] : book.paths;
    const earned = candidate && (trial.id !== "T04" || paths.length === 3);
    const status = !eligible ? "ineligible" : book.completed.includes(trial.id) ? "already-completed"
        : earned ? "reward" : paths.length > book.paths.length ? "step" : "not-completed";
    return { book: normalizeTrialBook({ ...book, paths, completed: earned ? [...book.completed, trial.id] : book.completed }),
        receipt: Object.freeze({ id: trial.id, status, paths: Object.freeze([...paths]) }) };
}
