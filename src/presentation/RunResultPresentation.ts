import type { RunResult } from "../run/RunSession";

export function formatRunTime(milliseconds: number): string {
    const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
}

export function getRunResultLines(result: RunResult): readonly string[] {
    const upgrades = result.build.upgrades.length === 0
        ? "brak"
        : result.build.upgrades.map((upgrade) => `${upgrade.name} ${upgrade.rank}`).join(", ");
    const path = result.build.ascendantPath === undefined ? "brak" : result.build.ascendantPath.toUpperCase();
    return [
        `Czas: ${formatRunTime(result.activeTimeMs)}   •   Seed: ${result.seed}`,
        `Build: poziom ${result.build.level}   •   Ascendant: ${path}`,
        `Upgrade'y: ${upgrades}`,
        `Pokonani: ${result.stats.enemiesDefeated}   •   Pożarci: ${result.stats.devouredEnemies}`,
        `Corruption: ${formatCoverage(result.corruption.finalCoverage)}   •   Maksimum: ${formatCoverage(result.corruption.maximumCoverage)}`,
        `HP Lewiatana: ${Math.ceil(result.hp.leviathan.current)}/${result.hp.leviathan.max}`,
        `HP Wrót: ${Math.ceil(result.hp.gate.current)}/${result.hp.gate.max}`,
    ];
}

function formatCoverage(coverage: number): string {
    return `${(coverage * 100).toFixed(1)}%`;
}
