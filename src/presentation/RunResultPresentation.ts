import { decodeTrial, trialCatalog } from "../meta/TrialBook";
import { doctrines, resolveDoctrine } from "../crusade/CrusadeDoctrines";
import { synergyNames } from "../progression/Synergies";
import type { RunResult } from "../run/RunSession";
import { getGateUpgradeDefinition, type GateUpgradeId } from "../progression/GateUpgrades";
import { createPactRunProfile } from "../meta/PactRules";
import { formatSynergyFirstUse } from "./SynergyUi";

export interface RunResultTip {
    readonly id: "victory-replay" | "protect-gate" | "protect-leviathan";
    readonly text: string;
}

export interface RunReportRow {
    readonly label?: string;
    readonly value: string;
}

const upgradePathNames = {
    gluttony: "Obżarstwo",
    abyss: "Otchłań",
    hellspawn: "Piekielny Pomiot",
} as const;

export function getRunBuildHighlight(result: RunResult): string {
    const synergyOrder = Object.keys(synergyNames) as (keyof typeof synergyNames)[];
    const triggered = (result.synergies ?? []).filter(entry => entry.triggers > 0)
        .sort((left, right) => right.triggers - left.triggers
            || synergyOrder.indexOf(left.id) - synergyOrder.indexOf(right.id))[0];
    if (triggered !== undefined) return `Najczęstsza synergia · ${synergyNames[triggered.id]} · ${triggered.triggers} odpaleń`;

    const pathOrder = ["gluttony", "abyss", "hellspawn"] as const;
    const maximum = Math.max(...pathOrder.map(path => result.build.pathPoints[path]));
    const tied = pathOrder.filter(path => result.build.pathPoints[path] === maximum);
    const firstAwakened = result.build.firstAwakenedPath ?? result.metaAudit?.firstAwakenedPath;
    const path = firstAwakened !== undefined && tied.includes(firstAwakened) ? firstAwakened : tied[0]!;
    return `Dominująca ścieżka · ${upgradePathNames[path]} · ${maximum} pkt`;
}

export function getRunReportRows(lines: readonly string[]): RunReportRow[] {
    const paragraphs: string[] = [];
    for (const line of lines) {
        if (line.startsWith("  ") && paragraphs.length > 0) {
            paragraphs[paragraphs.length - 1] += `\n${line.trim()}`;
        } else if (line.trim()) {
            paragraphs.push(line.trim());
        }
    }
    return paragraphs.flatMap((paragraph) => {
        const rows: RunReportRow[] = [];
        for (const part of paragraph.split(/\s+•\s+/)) {
            const metric = part.match(/^([^:\n]+):\s+([\s\S]*)$/);
            if (metric !== null) rows.push({ label: metric[1]!.trim(), value: metric[2]! });
            else if (rows.length > 0) {
                const previous = rows[rows.length - 1]!;
                rows[rows.length - 1] = { ...previous, value: `${previous.value} • ${part}` };
            } else rows.push({ value: part });
        }
        return rows;
    });
}

export const runResultLayout = Object.freeze({
    titleY: 60,
    titleFontSize: 46,
    detailsCenterY: 275,
    detailsFontSize: 17,
    detailsLineSpacing: 3,
    detailsMaximumCharactersPerLine: 96,
    compactDetailsFontSize: 14,
    compactDetailsLineSpacing: 2,
    compactDetailsMaximumCharactersPerLine: 65,
    detailsAvailableHeight: 360,
    gateColumnX: 930,
    mainColumnX: 350,
    columnWidth: 520,
    gateMaximumCharactersPerLine: 58,
    settlementY: 497,
    settlementFontSize: 14,
    settlementLineSpacing: 2,
    settlementAvailableHeight: 62,
    tipY: 548,
});

export function formatRunTime(milliseconds: number): string {
    const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
}

export function getRunResultLines(result: RunResult): readonly string[] {
    const maximumCharactersPerLine = result.gate === undefined
        ? runResultLayout.detailsMaximumCharactersPerLine
        : runResultLayout.compactDetailsMaximumCharactersPerLine;
    const path = result.build.ascendantPath === undefined ? "brak" : result.build.ascendantPath.toUpperCase();
    const specialization = result.corruption.specialization === undefined
        ? "brak"
        : ({
            "crimson-dominion": "Crimson Dominion",
            "abyssal-dominion": "Abyssal Dominion",
            "infernal-brood": "Infernal Brood",
        } as const)[result.corruption.specialization];
    const pactLine = result.metaConfig === undefined ? [] : [formatPactResult(result.metaConfig.pactRanks)];
    return [
        ...(result.metaConfig?.doctrine === undefined ? [] : [
            `${doctrines[resolveDoctrine(result.metaConfig.doctrine).config.id].name} · osobny rekord`,
            `Manewry: ${result.doctrineManeuvers?.filter(item => item.state === "released").length ?? 0} wypuszczone / ${result.doctrineManeuvers?.filter(item => item.state === "skipped").length ?? 0} pominięte`,
        ]),
        ...(result.metaConfig?.doctrineWarning ? [result.metaConfig.doctrineWarning] : []),
        ...(result.terrainEvents?.length ? [`Wydarzenia: ${result.terrainEvents.filter(event => event.outcome === "success").length}/${result.terrainEvents.length} • leczenie Wrót: ${Math.round(result.terrainEvents.reduce((sum, event) => sum + event.healing, 0))}`] : []),
        `Czas: ${formatRunTime(result.activeTimeMs)}   •   Seed: ${result.seed}`,
        `Build: poziom ${result.build.level}   •   Ascendant: ${path}`,
        ...formatUpgradeLines(result.build.upgrades, maximumCharactersPerLine),
        `Pokonani: ${result.stats.enemiesDefeated}   •   Pożarci: ${result.stats.devouredEnemies}`,
        `Corruption: ${formatCoverage(result.corruption.finalCoverage)}   •   Maksimum: ${formatCoverage(result.corruption.maximumCoverage)}`,
        `Etap: ${formatCorruptionStage(result.corruption.highestStage)}   •   Specjalizacja: ${specialization}`,
        ...pactLine,
        ...(result.metaConfig?.equippedTitle ? [`Tytuł runu: ${trialCatalog[result.metaConfig.equippedTitle].name}`] : []),
        ...(result.gate === undefined ? getTrialResultLines(result) : []),
        formatSouls(result.souls),
        `HP Lewiatana: ${Math.ceil(result.hp.leviathan.current)}/${result.hp.leviathan.max}`,
        `HP Wrót: ${Math.ceil(result.hp.gate.current)}/${result.hp.gate.max}`,
    ].flatMap((line) => wrapResultLine(line, maximumCharactersPerLine));
}

export function getRunResultDetailsFontSize(result: RunResult): number {
    const compact = getGateRunResultLines(result).length > 0;
    const lines = getRunResultLines(result).length + 2;
    const spacing = compact ? runResultLayout.compactDetailsLineSpacing : runResultLayout.detailsLineSpacing;
    const preferred = compact ? runResultLayout.compactDetailsFontSize : runResultLayout.detailsFontSize;
    return Math.max(10, Math.min(preferred,
        Math.floor((runResultLayout.detailsAvailableHeight - (lines - 1) * spacing) / lines) - 4));
}

function formatPactResult(ranks: NonNullable<RunResult["metaConfig"]>["pactRanks"]): string {
    const profile = createPactRunProfile(ranks);
    return `Pakty: Bastion ${ranks["broken-bastion"]} · Blood Price ${ranks["blood-price"]} · Champion ${ranks["unbroken-champion"]}   •   Potępienie: ${profile.condemnation}`;
}

export function getSettlementLines(result: RunResult): readonly string[] {
    const settlement = result.settlement;
    if (settlement === undefined) return [];
    if (settlement.status === "ineligible") return ["Żar: run deweloperski — brak trwałej nagrody"];
    if (settlement.status === "save-failed") return ["Żar: zapis nieudany — saldo bez zmian"];
    if (settlement.status === "duplicate") {
        return [`Żar: wynik już rozliczony   •   Saldo: ${settlement.receipt.balance}`];
    }
    const receipt = settlement.receipt;
    const firstTimeTotal = receipt.firstTimeBonuses.reduce((sum, bonus) => sum + bonus.amount, 0);
    return [
        `Żar: baza ${receipt.baseEmber}   •   Pakty +${receipt.pactBonus}   •   Bonusy jednorazowe +${firstTimeTotal}`,
        `Wypłata: +${receipt.totalAward}   •   Saldo: ${receipt.balance}`,
        ...(receipt.newUnlocks.length === 0
            ? []
            : [receipt.newUnlocks.includes("crusade-doctrines")
                ? "Odblokowano doktryny krucjaty — sprawdź Kuźnię"
                : `Nowe odblokowania: ${receipt.newUnlocks.length} — sprawdź Kuźnię`]),
    ];
}

export function getGateRunResultLines(result: RunResult): readonly string[] {
    if (result.gate === undefined) {
        return [];
    }
    const upgradeIds = Object.keys(result.gate.upgrades) as GateUpgradeId[];
    const rankLabels = upgradeIds.map((upgradeId) => {
        const rank = result.gate!.upgrades[upgradeId]!;
        return `${getGateUpgradeDefinition(upgradeId).name} ${toRomanRank(rank)}`;
    });
    const damageLabels = upgradeIds.map((upgradeId) => {
        const damage = result.gate!.damageBySource[upgradeId] ?? 0;
        return `${getGateUpgradeDefinition(upgradeId).name} ${formatGateMetric(damage)}`;
    });
    const ascension = result.gate.ascendedAtMs === undefined
        ? "nieosiągnięte"
        : formatRunTime(result.gate.ascendedAtMs);
    const gateAtGabriel = result.gate.gateHpAtGabriel === undefined
        ? "Gabriel nie wszedł"
        : `${formatGateMetric(result.gate.gateHpAtGabriel)}/${result.hp.gate.max} HP`;
    return [
        ...getTrialResultLines(result).flatMap(line => wrapResultLine(line, runResultLayout.gateMaximumCharactersPerLine)),
        ...(getTrialResultLines(result).length ? [""] : []),
        "FORTYFIKACJE WRÓT",
        ...formatWrappedGateMetric("Rangi", rankLabels.length === 0 ? ["brak"] : rankLabels),
        ...formatWrappedGateMetric("Obrażenia", damageLabels.length === 0 ? ["brak"] : damageLabels),
        `Soul Furnace: leczenie ${formatGateMetric(result.gate.soulFurnaceHealing)}   •   absorpcja ${formatGateMetric(result.gate.soulWardAbsorbed)}`,
        `Kontrola: pull ${result.gate.enemiesPulled}   •   knockback ${result.gate.enemiesKnockedBack}   •   devour ${result.gate.enemiesDevoured}`,
        `Ascension 90%: ${ascension}`,
        `Wrota przy Gabrielu: ${gateAtGabriel}`,
        ...(result.synergies ?? []).flatMap((entry) => {
            const title = `${synergyNames[entry.id]}: ${entry.triggers} wyzwoleń • ${formatSynergyFirstUse(entry)}`;
            const detail = entry.id === "abyssal-maw" ? `Przekierowane przyciągnięcia ${entry.triggers}`
                : `${entry.id === "hunger-of-ruin" ? "Premia obrażeń" : "Obrażenia"} ${formatGateMetric(entry.damage)}`
                    + (entry.id === "bastion-feast" ? ` • dodana osłona ${formatGateMetric(entry.wardAdded)}`
                        : entry.id === "hunger-of-ruin" ? ` • nałożone piętna ${entry.marked ?? 0}`
                            : entry.id === "living-artillery" ? ` • wykluci obrońcy ${entry.hatched}`
                                : entry.id === "doom-spores" ? ` • wyklute larwy ${entry.hatched}` : "");
            return (result.synergies?.length ?? 0) > 3 ? [`${title} • ${detail}`] : [title, `  ${detail}`];
        }),
    ];
}

function formatUpgradeLines(
    upgrades: RunResult["build"]["upgrades"],
    maximumCharactersPerLine: number,
): readonly string[] {
    if (upgrades.length === 0) {
        return ["Upgrade'y: brak"];
    }
    const lines: string[] = [];
    let current = "Upgrade'y: ";
    for (const upgrade of upgrades) {
        const label = `${upgrade.name} ${upgrade.rank}`;
        const candidate = current === "Upgrade'y: " ? `${current}${label}` : `${current}, ${label}`;
        if (candidate.length <= maximumCharactersPerLine) {
            current = candidate;
            continue;
        }
        lines.push(current);
        current = `  ${label}`;
    }
    lines.push(current);
    return lines;
}

function wrapResultLine(line: string, maximumCharactersPerLine: number): readonly string[] {
    if (line.length <= maximumCharactersPerLine) {
        return [line];
    }
    const lines: string[] = [];
    let current = "";
    for (const word of line.split(" ")) {
        const candidate = current.length === 0 ? word : `${current} ${word}`;
        if (candidate.length <= maximumCharactersPerLine) {
            current = candidate;
            continue;
        }
        lines.push(current);
        current = `  ${word}`;
    }
    if (current.length > 0) {
        lines.push(current);
    }
    return lines;
}

export function getRunResultTip(result: RunResult): RunResultTip {
    if (result.reason === "gabriel-defeated") {
        return {
            id: "victory-replay",
            text: "Powtórz ten seed, aby sprawdzić inną ścieżkę buildu przeciw Gabrielowi.",
        };
    }
    if (result.reason === "gate-destroyed") {
        return {
            id: "protect-gate",
            text: "W kolejnym runie wracaj wcześniej do Wrót i priorytetyzuj ich napastników.",
        };
    }
    return {
        id: "protect-leviathan",
        text: "W kolejnym runie zachowaj ruch i opuszczaj telegrafowane strefy przed atakiem.",
    };
}

function formatSouls(souls: RunResult["souls"]): string {
    if (souls === undefined) {
        return "Souls: brak danych";
    }
    return `Souls: ${souls.collected} zebranych / ${souls.produced} wyprodukowanych   •   Na arenie: ${souls.remaining}   •   Utracone: ${souls.lost}`;
}

function formatCorruptionStage(stage: RunResult["corruption"]["highestStage"]): string {
    return ({
        stain: "Stain",
        "blood-soil": "Blood Soil",
        "living-hell": "Living Hell",
        "infernal-growth": "Infernal Growth",
        "hell-claims-all": "Hell Claims All",
    } as const)[stage];
}

function formatCoverage(coverage: number): string {
    return `${(coverage * 100).toFixed(1)}%`;
}

function formatWrappedGateMetric(label: string, values: readonly string[]): readonly string[] {
    const lines: string[] = [];
    let current = `${label}: `;
    for (const value of values) {
        const candidate = current.endsWith(": ") ? `${current}${value}` : `${current}, ${value}`;
        if (candidate.length <= runResultLayout.gateMaximumCharactersPerLine) {
            current = candidate;
            continue;
        }
        lines.push(current);
        current = `  ${value}`;
    }
    lines.push(current);
    return lines;
}

function formatGateMetric(value: number): string {
    const rounded = Math.round(Math.max(0, value) * 10) / 10;
    return Number.isInteger(rounded) ? rounded.toString() : rounded.toFixed(1);
}

function toRomanRank(rank: number): string {
    return (["", "I", "II", "III"] as const)[rank] ?? rank.toString();
}

export function getTrialResultLines(result: RunResult): string[] {
    const trial = decodeTrial(result.metaConfig?.trial);
    if (trial === undefined) return result.metaConfig?.trialWarning ? [result.metaConfig.trialWarning] : [];
    const receipt = result.settlement?.receipt.trial;
    const status = result.settlement?.status;
    const detail = status === "save-failed" ? "Zapis nieudany — bez utrwalenia postępu i nagrody"
        : status === "ineligible" ? "Wynik niekwalifikowany — brak nagrody"
        : status === "duplicate" ? "Wynik już rozliczony — bez ponownej nagrody"
        : receipt?.status === "reward" ? `Nowa odznaka i tytuł: ${trialCatalog[trial.id].name}`
        : receipt?.status === "step" ? "Nowy krok zapisany"
        : receipt?.status === "already-completed" ? "Ukończona wcześniej — bez ponownej nagrody" : "Brak zaliczenia";
    return [`Próba: ${trialCatalog[trial.id].name}`, detail,
        ...(trial.id === "T04" && receipt ? [`Zapisane ${receipt.paths.length}/3: ${receipt.paths.join(", ") || "brak"}`] : [])];
}
