import { getInfernalPulseProfile } from "../combat/InfernalPulse";
import { getProjectedPulseRadius } from "../combat/ProjectedPulse";
import { getGateBounds } from "../combat/GateGeometry";
import { translateText } from "../i18n/Language";
import type { GateDraftCard } from "../progression/GateDraft";

export const gateDraftSelectionAnimationMs = 550;

const parameterLabels: Readonly<Record<string, string>> = {
    additionalPierceTargets: "Dodatkowe przebicia",
    attackerCooldownMs: "Cooldown napastnika",
    cooldownMs: "Cooldown",
    damageTakenMultiplier: "Mnożnik obrażeń",
    directRawDamage: "Obrażenia bezpośrednie",
    eliteKnockbackPx: "Odrzut elit",
    elitePullPx: "Przyciągnięcie elit",
    eliteRawDamage: "Obrażenia elit",
    gabrielRawDamage: "Obrażenia Gabriela",
    healMaxHpRatio: "Leczenie max HP",
    hellwatcherCount: "Hellwatchery",
    maxRegularDevours: "Pożarcia regularnych",
    maxTargets: "Cele",
    pierceDamageMultiplier: "Mnożnik przebicia",
    radius: "Promień",
    range: "Zasięg",
    rawDamage: "Obrażenia",
    rawDamagePerSecond: "Obrażenia / s",
    regularKnockbackPx: "Odrzut regularnych",
    regularPullPx: "Przyciągnięcie regularnych",
    soulWardDecayDelayMs: "Opóźnienie zaniku Ward",
    soulWardDecayMaxHpRatioPerSecond: "Zanik Ward / s",
    soulWardMaxHpRatio: "Limit Soul Ward",
    splashRadius: "Promień splash",
    splashRawDamage: "Obrażenia splash",
    telegraphMs: "Telegraph",
    throttleMs: "Limit leczenia",
    tickMs: "Tick",
    burnDurationMs: "Czas burn",
    burnDamageMultiplier: "Mnożnik burn",
};

const percentParameters = new Set([
    "burnDamageMultiplier",
    "damageTakenMultiplier",
    "healMaxHpRatio",
    "pierceDamageMultiplier",
    "soulWardDecayMaxHpRatioPerSecond",
    "soulWardMaxHpRatio",
]);

export interface GateDraftCardPresentation {
    readonly badge: "NEW" | "UPGRADE";
    readonly rankLabel: string;
    readonly changes: readonly string[];
}

export function getGateDraftCardPresentation(card: GateDraftCard): GateDraftCardPresentation {
    return {
        badge: card.kind === "new" ? "NEW" : "UPGRADE",
        rankLabel: `RANGA ${toRoman(card.nextRank)}`,
        changes: card.parameterChanges.map((change) => {
            const current = card.kind === "new" ? "—" : formatGateParameter(change.parameter, change.current);
            return `${parameterLabels[change.parameter] ?? splitCamelCase(change.parameter)}: ${current} → ${formatGateParameter(change.parameter, change.next)}`;
        }),
    };
}

function formatGateParameter(parameter: string, value: number): string {
    if (parameter.endsWith("Ms")) {
        return value >= 1000 ? `${formatNumber(value / 1000)} s` : `${formatNumber(value)} ms`;
    }
    if (percentParameters.has(parameter)) {
        const percent = parameter === "damageTakenMultiplier" ? (value - 1) * 100 : value * 100;
        return `${percent > 0 && parameter === "damageTakenMultiplier" ? "+" : ""}${formatNumber(percent)}%`;
    }
    return formatNumber(value);
}

function formatNumber(value: number): string {
    return Number.isInteger(value) ? `${value}` : value.toLocaleString("pl-PL", { maximumFractionDigits: 2 });
}

function splitCamelCase(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (letter) => letter.toUpperCase());
}

function toRoman(rank: number): string {
    return (["I", "II", "III"] as const)[rank - 1] ?? `${rank}`;
}

export function getHellRootsCardLine(card: GateDraftCard, enabled: boolean, ascended: boolean): string[] {
    if (!enabled) return [];
    const organ = getHellOrganCardLine(card.id);
    if (organ) return [organ];
    if (card.id !== "infernal_pulse") return [];
    const profile = getInfernalPulseProfile(card.nextRank, ascended);
    const radius = getProjectedPulseRadius(getGateBounds({ x: 0, y: 0 }), profile.radius);
    return [`${translateText("Może bić z połączonego organu przedpola.")} ${translateText("Promień projekcji")}: ${radius}.`];
}

export function getHellOrganCardLine(id: string): string {
    if (id === "brand_of_ruin") return translateText("Język Piętna: z bliska F / X pada lub dotknij organu. Piętnuje 2/3/4 cele na 6/8/10 s; cooldown 14/12/10 s.");
    if (id === "demonic_battlements") return translateText("Oko Czatujące: namierza elitę lub dalszy cel, ładuje 0,8 s i strzela. Własny cooldown 3,5/3/2,5 s.");
    if (id === "flames_of_retaliation") return translateText("Nerw Odwetu: zranienie Lewiatana w pobliżu wyzwala ognisty odwet. Własny cooldown 10/9/8 s.");
    if (id === "soul_furnace") return translateText("Komora Dusz: zabijaj w pobliżu, potem podejdź po leczenie Wrót. Zapas 3/4/5 dusz, wypłata co 10 s.");
    if (id === "chains_of_damnation") return translateText("Ścięgno Kajdan: zwab grupę lub elitę. Więzy 2 s, cele 2/3/4, własny cooldown 12/10/8 s.");
    return id === "infernal_artillery" ? translateText("Płuco: przebiegnij przez połączony organ. Własna salwa, cooldown ×1,5.")
        : id === "maw_beneath_gate" ? translateText("Gardziel: zasysa i pożera 2/3/4 wrogów. Promień 110/120/130. Własny cooldown ×1,5.")
            : id === "hellfire_moat" ? translateText("Żółciowy Pęcherz: z bliska F / X pada lub dotknij organu. Ładowanie 18 s. Kałuża 140/165/190 na 5/6,5/8 s: spowolnienie 35%, ogień +25% (także 3 s po wyjściu).") : "";
}
