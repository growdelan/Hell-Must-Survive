import type { GateUpgradeId } from "../progression/GateUpgrades";
import type { GateDamageSourceId } from "../combat/GateDamage";
import { gateDamageTextureKeys, gateRuntimeTextureKeys } from "./GameArt";
import { groundAuraDepth } from "./PresentationDepth";

export type GateShowcase = "gate-fire" | "gate-artillery" | "gate-sustain" | "gate-maw-brand";
export type GateDamageVisualState = keyof typeof gateDamageTextureKeys;

export type GateVfxVariant =
    | "hellfire-moat"
    | "infernal-artillery"
    | "chains-of-damnation"
    | "soul-furnace"
    | "flames-of-retaliation"
    | "infernal-pulse"
    | "demonic-battlements"
    | "maw-closure"
    | "brand-mark"
    | "brand-proc"
    | "gate-hit"
    | "gate-ascension"
    | "gate-destroyed";

export interface GateVfxPlan {
    readonly textureKey: string;
    readonly alpha: number;
    readonly startScale: number;
    readonly endScale: number;
    readonly durationMs: number;
    readonly tint?: number;
    readonly depth: number;
}

export const gateDestroyedPresentationMs = 700;

export function getGateDamageVisualState(gateHp: number, gateMaxHp: number): GateDamageVisualState {
    if (!Number.isFinite(gateMaxHp) || gateMaxHp <= 0 || !Number.isFinite(gateHp)) {
        return "destroyed";
    }
    const ratio = Math.max(0, Math.min(1, gateHp / gateMaxHp));
    if (ratio <= 0) return "destroyed";
    if (ratio <= 0.25) return "critical";
    if (ratio <= 0.5) return "heavy";
    if (ratio <= 0.75) return "damaged";
    return "intact";
}

export function getGateDamageTextureKey(gateHp: number, gateMaxHp: number): string {
    return gateDamageTextureKeys[getGateDamageVisualState(gateHp, gateMaxHp)];
}

export function getGateDamageTextureKeyForState(state: GateDamageVisualState): string {
    return gateDamageTextureKeys[state];
}

export function resolveGateDamageShowcaseState(
    isDevelopment: boolean,
    search: string,
): GateDamageVisualState | undefined {
    if (!isDevelopment) return undefined;
    const value = new URLSearchParams(search).get("gateDamageState");
    return value !== null && Object.hasOwn(gateDamageTextureKeys, value)
        ? value as GateDamageVisualState
        : undefined;
}

export function getGateResultBackgroundTextureKey(reason: string): string | undefined {
    return reason === "gate-destroyed" ? gateDamageTextureKeys.destroyed : undefined;
}

export function shouldDelayGateDestroyedPresentation(
    reason: string,
    skipDeathAnimation: boolean,
    proceduralArt: boolean,
): boolean {
    return reason === "gate-destroyed" && !skipDeathAnimation && !proceduralArt;
}

const variantPlans: Readonly<Record<GateVfxVariant, Omit<GateVfxPlan, "alpha" | "startScale" | "endScale">>> = {
    "hellfire-moat": { textureKey: gateRuntimeTextureKeys.hellfireMoat, durationMs: 520, depth: 2.45 },
    "infernal-artillery": { textureKey: gateRuntimeTextureKeys.infernalFireballImpact, durationMs: 260, depth: 3.76 },
    "chains-of-damnation": { textureKey: gateRuntimeTextureKeys.chainHook, durationMs: 340, depth: 3.78 },
    "soul-furnace": { textureKey: gateRuntimeTextureKeys.soulWisp, durationMs: 480, depth: 3.74 },
    "flames-of-retaliation": { textureKey: gateRuntimeTextureKeys.retaliationBurst, durationMs: 300, depth: 3.8 },
    "infernal-pulse": {
        textureKey: gateRuntimeTextureKeys.infernalPulseRing,
        durationMs: 440,
        depth: groundAuraDepth,
    },
    "demonic-battlements": { textureKey: gateRuntimeTextureKeys.hellwatcherBolt, durationMs: 260, depth: 3.8 },
    "maw-closure": { textureKey: gateRuntimeTextureKeys.mawOpen, durationMs: 380, depth: 3.76 },
    "brand-mark": { textureKey: gateRuntimeTextureKeys.brandOfRuinMark, durationMs: 460, depth: 4.08 },
    "brand-proc": { textureKey: gateRuntimeTextureKeys.brandOfRuinMark, durationMs: 340, tint: 0xff7a2a, depth: 4.08 },
    "gate-hit": { textureKey: gateRuntimeTextureKeys.retaliationBurst, durationMs: 260, tint: 0xffb24a, depth: 2.7 },
    "gate-ascension": { textureKey: gateRuntimeTextureKeys.soulWardArc, durationMs: 760, tint: 0xffc85a, depth: 2.65 },
    "gate-destroyed": {
        textureKey: gateDamageTextureKeys.destroyed,
        durationMs: 700,
        tint: 0x6b2018,
        depth: 2.65,
    },
};

export function getGatePresentationIntensity(rank: number, ascended: boolean): number {
    const safeRank = Math.max(1, Math.min(3, Math.floor(Number.isFinite(rank) ? rank : 1)));
    return safeRank + (ascended ? 1 : 0);
}

export function getGateVfxPlan(variant: GateVfxVariant, rank: number, ascended: boolean): GateVfxPlan {
    const intensity = getGatePresentationIntensity(rank, ascended);
    const base = variantPlans[variant];
    return {
        ...base,
        alpha: Math.min(1, 0.64 + intensity * 0.09),
        startScale: 0.48 + intensity * 0.06,
        endScale: 1 + intensity * 0.08,
    };
}

const showcaseUpgrades: Readonly<Record<GateShowcase, readonly GateUpgradeId[]>> = {
    "gate-fire": ["hellfire_moat", "flames_of_retaliation", "infernal_pulse"],
    "gate-artillery": ["infernal_artillery", "demonic_battlements"],
    "gate-sustain": ["chains_of_damnation", "soul_furnace"],
    "gate-maw-brand": ["maw_beneath_gate", "brand_of_ruin"],
};

const showcaseSteps: Readonly<Record<GateShowcase, readonly GateVfxVariant[]>> = {
    "gate-fire": ["hellfire-moat", "flames-of-retaliation", "infernal-pulse"],
    "gate-artillery": ["infernal-artillery", "demonic-battlements"],
    "gate-sustain": ["chains-of-damnation", "soul-furnace", "gate-hit", "gate-ascension"],
    "gate-maw-brand": ["maw-closure", "brand-mark", "brand-proc", "gate-hit", "gate-destroyed"],
};

export function getGateShowcaseUpgrades(showcase: GateShowcase): readonly GateUpgradeId[] {
    return showcaseUpgrades[showcase];
}

export function getGateShowcaseSteps(showcase: GateShowcase, ascended = false): readonly GateVfxVariant[] {
    const steps = showcaseSteps[showcase];
    return ascended ? steps : steps.filter((step) => step !== "gate-ascension");
}

export function isGateShowcase(value: string): value is GateShowcase {
    return value === "gate-fire" || value === "gate-artillery" || value === "gate-sustain"
        || value === "gate-maw-brand";
}

const damagePresentation: Readonly<Partial<Record<GateDamageSourceId, Readonly<{
    variant: GateVfxVariant;
    upgradeId: GateUpgradeId;
}>>>> = {
    gate_moat: { variant: "hellfire-moat", upgradeId: "hellfire_moat" },
    gate_artillery: { variant: "infernal-artillery", upgradeId: "infernal_artillery" },
    gate_chains: { variant: "chains-of-damnation", upgradeId: "chains_of_damnation" },
    gate_retaliation: { variant: "flames-of-retaliation", upgradeId: "flames_of_retaliation" },
    gate_pulse: { variant: "infernal-pulse", upgradeId: "infernal_pulse" },
    gate_battlements: { variant: "demonic-battlements", upgradeId: "demonic_battlements" },
    gate_maw: { variant: "maw-closure", upgradeId: "maw_beneath_gate" },
    gate_brand_explosion: { variant: "brand-proc", upgradeId: "brand_of_ruin" },
};

export function getGateDamagePresentation(sourceId: GateDamageSourceId): Readonly<{
    variant: GateVfxVariant;
    upgradeId: GateUpgradeId;
}> | undefined {
    return damagePresentation[sourceId];
}
