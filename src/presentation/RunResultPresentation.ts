import type { RunResult } from "../run/RunSession";

export interface RunResultTip {
    readonly id: "victory-replay" | "protect-gate" | "protect-leviathan";
    readonly text: string;
}

export const runResultLayout = Object.freeze({
    titleY: 60,
    titleFontSize: 46,
    detailsCenterY: 275,
    detailsFontSize: 17,
    detailsLineSpacing: 3,
    detailsMaximumCharactersPerLine: 96,
    detailsAvailableHeight: 360,
    tipY: 485,
});

export function formatRunTime(milliseconds: number): string {
    const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
}

export function getRunResultLines(result: RunResult): readonly string[] {
    const path = result.build.ascendantPath === undefined ? "brak" : result.build.ascendantPath.toUpperCase();
    const specialization = result.corruption.specialization === undefined
        ? "brak"
        : ({
            "crimson-dominion": "Crimson Dominion",
            "abyssal-dominion": "Abyssal Dominion",
            "infernal-brood": "Infernal Brood",
        } as const)[result.corruption.specialization];
    return [
        `Czas: ${formatRunTime(result.activeTimeMs)}   •   Seed: ${result.seed}`,
        `Build: poziom ${result.build.level}   •   Ascendant: ${path}`,
        ...formatUpgradeLines(result.build.upgrades),
        `Pokonani: ${result.stats.enemiesDefeated}   •   Pożarci: ${result.stats.devouredEnemies}`,
        `Corruption: ${formatCoverage(result.corruption.finalCoverage)}   •   Maksimum: ${formatCoverage(result.corruption.maximumCoverage)}`,
        `Etap: ${formatCorruptionStage(result.corruption.highestStage)}   •   Specjalizacja: ${specialization}`,
        formatSouls(result.souls),
        `HP Lewiatana: ${Math.ceil(result.hp.leviathan.current)}/${result.hp.leviathan.max}`,
        `HP Wrót: ${Math.ceil(result.hp.gate.current)}/${result.hp.gate.max}`,
    ];
}

function formatUpgradeLines(upgrades: RunResult["build"]["upgrades"]): readonly string[] {
    if (upgrades.length === 0) {
        return ["Upgrade'y: brak"];
    }
    const lines: string[] = [];
    let current = "Upgrade'y: ";
    for (const upgrade of upgrades) {
        const label = `${upgrade.name} ${upgrade.rank}`;
        const candidate = current === "Upgrade'y: " ? `${current}${label}` : `${current}, ${label}`;
        if (candidate.length <= runResultLayout.detailsMaximumCharactersPerLine) {
            current = candidate;
            continue;
        }
        lines.push(current);
        current = `  ${label}`;
    }
    lines.push(current);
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
