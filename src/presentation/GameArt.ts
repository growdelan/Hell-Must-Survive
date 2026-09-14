import { hellRootsArtAssets } from "./HellRootsArt";
import { terrainArtAssets } from "./TerrainEventPresentation";
import { synergyArtAssets } from "./SynergyPresentation";
import type { EnemyRole } from "../combat/Combat";
import type { BroodKind } from "../progression/Hellspawn";
import { gateUpgradeIds, type GateUpgradeId } from "../progression/GateUpgrades";
import { availableUpgrades, type UpgradePath } from "../progression/Upgrades";

export interface GameArtImageAsset {
    readonly key: string;
    readonly path: string;
}

export interface GameArtSpriteSheetAsset extends GameArtImageAsset {
    readonly frameConfig: Readonly<{ frameWidth: number; frameHeight: number }>;
}

export type GameArtAsset = GameArtImageAsset | GameArtSpriteSheetAsset;

const assetRoot = "assets";

export const characterTextureKeys = {
    leviathan: "art-character-leviathan",
    penitent: "art-character-penitent",
    crusader: "art-character-crusader",
    longbowman: "art-character-longbowman",
    templar: "art-character-templar",
    priest: "art-character-priest",
    exorcist: "art-character-exorcist",
    paladin: "art-character-paladin",
    "siege-engine": "art-character-siege-engine",
} as const;

export const leviathanAnimationTextureKey = "art-character-leviathan-animation-v1";
export const gabrielAnimationTextureKey = "art-character-gabriel-animation-v1";
export const gabrielAttackAnimationTextureKey = "art-vfx-gabriel-attacks-v2";
export const gabrielActionTextureKey = "art-vfx-enemy-gabriel-actions-v1";

export const enemyAnimationTextureKeys: Readonly<Record<EnemyRole, string>> = {
    penitent: "art-character-penitent-animation-v1",
    crusader: "art-character-crusader-animation-v1",
    longbowman: "art-character-longbowman-animation-v1",
    templar: "art-character-templar-animation-v1",
    priest: "art-character-priest-animation-v1",
    exorcist: "art-character-exorcist-animation-v1",
    paladin: "art-character-paladin-animation-v1",
    "siege-engine": "art-character-siege-engine-animation-v1",
};

export const enemyActionTextureKey = "art-vfx-enemy-crusade-actions-v1";

export const broodAnimationTextureKeys: Readonly<Record<BroodKind, string>> = {
    larva: "art-character-brood-larva-animation-v1",
    parasite: "art-character-brood-parasite-animation-v1",
    hellspawn: "art-character-brood-hellspawn-animation-v1",
    imp: "art-character-brood-imp-animation-v1",
};

export const broodActionTextureKey = "art-vfx-leviathan-hellspawn-v1";
export const transformationTextureKey = "art-vfx-transformation-shells-v2";
export const infernalSpinesTextureKey = "art-vfx-infernal-spines-v1";

export const corruptionAnimationTextureKeys = {
    fire: "art-corruption-fire-v2",
    spikes: "art-corruption-spikes-v2",
    rift: "art-corruption-rift-v2",
} as const;

export const corruptionActionTextureKeys = {
    "crimson-dominion": "art-vfx-corruption-crimson-dominion-v1",
    "abyssal-dominion": "art-vfx-corruption-abyssal-dominion-v1",
    "infernal-brood": "art-vfx-corruption-infernal-brood-v1",
} as const;

export const leviathanVfxTextureKeys = {
    gluttony: "art-vfx-leviathan-gluttony-v1",
    abyss: "art-vfx-leviathan-abyss-v1",
} as const;

export const enemyTextureKeys: Readonly<Record<EnemyRole, string>> = {
    ...enemyAnimationTextureKeys,
};

export const worldTextureKeys = {
    arena: "art-world-arena",
    gate: "art-world-gate",
    soul: "art-world-soul",
    corruption: "art-world-corruption",
    gluttonyAwakens: "art-world-gluttony-ascendant",
    abyssAwakens: "art-world-abyss-awakens",
    hellspawnAwakens: "art-world-hellspawn-awakens",
    ascendantCrown: "art-world-ascendant-crown",
} as const;

export const gateDamageTextureKeys = {
    intact: worldTextureKeys.gate,
    damaged: "art-world-gate-damaged",
    heavy: "art-world-gate-heavy",
    critical: "art-world-gate-critical",
    destroyed: "art-world-gate-destroyed",
} as const;

export const corruptionTerrainTextureKeys = {
    base: worldTextureKeys.corruption,
    "living-hell": "art-corruption-living-hell",
    "infernal-growth": "art-corruption-infernal-growth",
    "hell-claims-all": "art-corruption-hell-claims-all",
} as const;

export const corruptionChoiceTextureKeys = {
    "crimson-dominion": "art-corruption-choice-crimson-dominion",
    "abyssal-dominion": "art-corruption-choice-abyssal-dominion",
    "infernal-brood": "art-corruption-choice-infernal-brood",
} as const;

export const gateDraftTextureKeys = {
    background: "art-gate-draft-background",
    ascendedOverlay: "art-gate-draft-ascended-overlay",
    runeFlash: "art-gate-draft-rune-flash",
} as const;

export const gateAscensionTextureKeys = {
    overlay: "art-gate-ascension-hell-reigns-supreme",
} as const;

export const gateUpgradeTextureKeys = Object.freeze(Object.fromEntries(gateUpgradeIds.map((upgradeId) => [
    upgradeId,
    `art-gate-upgrade-${upgradeId}`,
])) as Readonly<Record<GateUpgradeId, string>>);

export const startScreenArtPaths = Object.freeze({
    background: `${assetRoot}/ui/start/before-the-siege.webp`,
});

export const gateDraftArtPaths = Object.freeze({
    background: startScreenArtPaths.background,
    ascendedOverlay: `${assetRoot}/ui/gate-draft/gate_upgrade_ascended_overlay.png`,
    runeFlash: `${assetRoot}/fx/ui/gate_rune_flash.png`,
    selectionRune: `${assetRoot}/ui/gate-draft/gate_selection_rune.svg`,
    upgradeIcons: Object.freeze(Object.fromEntries(gateUpgradeIds.map((upgradeId) => [
        upgradeId,
        `${assetRoot}/ui/gate-upgrades/pixel-v1/icon_${upgradeId}.png`,
    ])) as Readonly<Record<GateUpgradeId, string>>),
});

export const gateAnimationTextureKeys = {
    maw: "art-gate-maw-bite-v2",
    explosions: "art-gate-explosions-v2",
} as const;

export const gateRuntimeTextureKeys = {
    hellfireMoat: "art-gate-runtime-hellfire-moat",
    infernalFireball: "art-gate-runtime-infernal-fireball",
    infernalFireballImpact: "art-gate-runtime-infernal-fireball-impact",
    chainSegment: "art-gate-runtime-chain-segment",
    chainHook: "art-gate-runtime-chain-hook",
    soulWisp: "art-gate-runtime-soul-wisp",
    soulWardArc: "art-gate-runtime-soul-ward-arc",
    retaliationBurst: "art-gate-runtime-retaliation-burst",
    infernalPulseRing: "art-gate-runtime-infernal-pulse-ring",
    hellwatcher: "art-gate-runtime-hellwatcher",
    hellwatcherBolt: "art-gate-runtime-hellwatcher-bolt",
    mawTelegraph: "art-gate-runtime-maw-telegraph",
    mawOpen: "art-gate-runtime-maw-open",
    brandOfRuinMark: "art-gate-runtime-brand-of-ruin-mark",
} as const;

export { gateBodyContract } from "../combat/GateGeometry";

export const eventHorizonTentacleTextureKey = "art-event-horizon-tentacle-v1";

export const awakeningTextureKeys: Readonly<Record<UpgradePath, string>> = {
    gluttony: worldTextureKeys.gluttonyAwakens,
    abyss: worldTextureKeys.abyssAwakens,
    hellspawn: worldTextureKeys.hellspawnAwakens,
};

export const upgradeArt = Object.freeze(Object.fromEntries(availableUpgrades.map((upgrade) => [upgrade.id, {
    mutationKey: `art-mutation-${upgrade.id}`,
    cardKey: `art-card-${upgrade.id}`,
}])) as Readonly<Record<string, Readonly<{ mutationKey: string; cardKey: string }>>>);

const characterAssets = Object.entries(characterTextureKeys).map(([name, key]) => ({
    key,
    path: `${assetRoot}/characters/${name}.png`,
}));
const mutationAssets = availableUpgrades.map((upgrade) => ({
    key: upgradeArt[upgrade.id]!.mutationKey,
    path: `${assetRoot}/mutations/${upgrade.id}.png`,
}));
const cardAssets = availableUpgrades.map((upgrade) => ({
    key: upgradeArt[upgrade.id]!.cardKey,
    path: `${assetRoot}/cards/${upgrade.id}.png`,
}));
const worldFileNames: Readonly<Record<keyof typeof worldTextureKeys, string>> = {
    arena: "arena",
    gate: "gate",
    soul: "soul",
    corruption: "corruption",
    gluttonyAwakens: "gluttony-ascendant",
    abyssAwakens: "abyss-awakens",
    hellspawnAwakens: "hellspawn-awakens",
    ascendantCrown: "ascendant-crown",
};
const worldAssets = Object.entries(worldTextureKeys).map(([name, key]) => ({
    key,
    path: `${assetRoot}/world/${worldFileNames[name as keyof typeof worldTextureKeys]}.png`,
}));
const gateDamageAssets: readonly GameArtAsset[] = Object.freeze([
    { key: gateDamageTextureKeys.damaged, path: `${assetRoot}/world/gate-damaged.png` },
    { key: gateDamageTextureKeys.heavy, path: `${assetRoot}/world/gate-heavy.png` },
    { key: gateDamageTextureKeys.critical, path: `${assetRoot}/world/gate-critical.png` },
    { key: gateDamageTextureKeys.destroyed, path: `${assetRoot}/world/gate-destroyed.png` },
]);
const corruptionTerrainAssets = Object.entries(corruptionTerrainTextureKeys).flatMap(([name, key]) => name === "base"
    ? []
    : [{ key, path: `${assetRoot}/corruption/${name}.png` }]);
const corruptionChoiceAssets = Object.entries(corruptionChoiceTextureKeys).map(([name, key]) => ({
    key,
    path: `${assetRoot}/corruption/${name}.png`,
}));
const gateDraftAssets: readonly GameArtAsset[] = [
    { key: gateDraftTextureKeys.background, path: gateDraftArtPaths.background },
    { key: gateDraftTextureKeys.ascendedOverlay, path: gateDraftArtPaths.ascendedOverlay },
    { key: gateDraftTextureKeys.runeFlash, path: gateDraftArtPaths.runeFlash },
    ...gateUpgradeIds.map((upgradeId) => ({
        key: gateUpgradeTextureKeys[upgradeId],
        path: gateDraftArtPaths.upgradeIcons[upgradeId],
    })),
];
const gateRuntimeAssets: readonly GameArtAsset[] = [
    { key: gateAnimationTextureKeys.explosions, path: `${assetRoot}/fx/gate/explosions-sheet-v2.png`,
        frameConfig: { frameWidth: 313, frameHeight: 313 } },
    { key: gateAnimationTextureKeys.maw, path: `${assetRoot}/fx/gate/maw-bite-sheet-v2.png`,
        frameConfig: { frameWidth: 313, frameHeight: 313 } },
    {
        key: gateRuntimeTextureKeys.hellfireMoat,
        path: `${assetRoot}/fx/gate/hellfire_moat_flames_v1.png`,
        frameConfig: { frameWidth: 64, frameHeight: 64 },
    },
    { key: gateRuntimeTextureKeys.infernalFireball, path: `${assetRoot}/fx/gate/infernal_fireball.png` },
    { key: gateRuntimeTextureKeys.infernalFireballImpact, path: `${assetRoot}/fx/gate/infernal_fireball_impact.png` },
    { key: gateRuntimeTextureKeys.chainSegment, path: `${assetRoot}/fx/gate/chain_segment.png` },
    { key: gateRuntimeTextureKeys.chainHook, path: `${assetRoot}/fx/gate/chain_hook.png` },
    { key: gateRuntimeTextureKeys.soulWisp, path: `${assetRoot}/fx/gate/soul_wisp.png` },
    { key: gateRuntimeTextureKeys.soulWardArc, path: `${assetRoot}/fx/gate/soul_ward_arc.png` },
    { key: gateRuntimeTextureKeys.retaliationBurst, path: `${assetRoot}/fx/gate/retaliation_burst.png` },
    { key: gateRuntimeTextureKeys.infernalPulseRing, path: `${assetRoot}/fx/gate/infernal_pulse_ring.png` },
    { key: gateRuntimeTextureKeys.hellwatcher, path: `${assetRoot}/gate/hellwatcher_topdown.png` },
    { key: gateRuntimeTextureKeys.hellwatcherBolt, path: `${assetRoot}/fx/gate/hellwatcher_bolt.png` },
    { key: gateRuntimeTextureKeys.mawTelegraph, path: `${assetRoot}/fx/gate/maw_telegraph.png` },
    { key: gateRuntimeTextureKeys.mawOpen, path: `${assetRoot}/fx/gate/maw_open.png` },
    { key: gateRuntimeTextureKeys.brandOfRuinMark, path: `${assetRoot}/fx/gate/brand_of_ruin_mark.png` },
];

const gateAscensionAssets: readonly GameArtAsset[] = [
    {
        key: gateAscensionTextureKeys.overlay,
        path: `${assetRoot}/fx/ui/hell_reigns_supreme_overlay.png`,
    },
];

export const leviathanAnimationAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze([
    {
        key: leviathanAnimationTextureKey,
        path: `${assetRoot}/characters/animated/leviathan-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 320 },
    },
    {
        key: leviathanVfxTextureKeys.gluttony,
        path: `${assetRoot}/fx/leviathan/gluttony-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 256 },
    },
    {
        key: leviathanVfxTextureKeys.abyss,
        path: `${assetRoot}/fx/leviathan/abyss-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 256 },
    },
]);

export const enemyAnimationAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze(
    Object.entries(enemyAnimationTextureKeys).map(([role, key]) => ({
        key,
        path: `${assetRoot}/characters/animated/${role}-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 320 },
    })),
);

export const enemyActionAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze([{
    key: enemyActionTextureKey,
    path: `${assetRoot}/fx/enemies/crusade-actions-sheet-v1.png`,
    frameConfig: { frameWidth: 256, frameHeight: 256 },
}]);

export const gabrielPresentationAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze([
    { key: gabrielAttackAnimationTextureKey, path: `${assetRoot}/fx/enemies/gabriel-attacks-sheet-v2.png`,
        frameConfig: { frameWidth: 313, frameHeight: 313 } },
    {
        key: gabrielAnimationTextureKey,
        path: `${assetRoot}/characters/animated/gabriel-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 320 },
    },
    {
        key: gabrielActionTextureKey,
        path: `${assetRoot}/fx/enemies/gabriel-actions-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 256 },
    },
]);

export const broodAnimationAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze(
    Object.entries(broodAnimationTextureKeys).map(([kind, key]) => ({
        key,
        path: `${assetRoot}/characters/animated/brood/${kind}-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 320 },
    })),
);

export const broodActionAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze([{
    key: broodActionTextureKey,
    path: `${assetRoot}/fx/leviathan/hellspawn-sheet-v1.png`,
    frameConfig: { frameWidth: 256, frameHeight: 256 },
}, {
    key: infernalSpinesTextureKey,
    path: `${assetRoot}/fx/leviathan/infernal-spines-sheet-v1.png`,
    frameConfig: { frameWidth: 512, frameHeight: 256 },
}]);

export const corruptionActionAssets: readonly GameArtSpriteSheetAsset[] = Object.freeze(
    Object.entries(corruptionActionTextureKeys).map(([specialization, key]) => ({
        key,
        path: `${assetRoot}/fx/corruption/${specialization}-sheet-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 256 },
    })),
);

export const gateFortificationArtAssets: readonly GameArtAsset[] = Object.freeze([
    ...gateDraftAssets,
    ...gateRuntimeAssets,
    ...gateAscensionAssets,
]);

export const gameArtAssets: readonly GameArtAsset[] = Object.freeze([
    ...(["gluttony", "abyss", "hellspawn"] as const).map(path => ({
        key: `leviathan-organs-${path}-v1`,
        path: `${assetRoot}/characters/animated/anatomy/${path}-organs-v1.png`,
        frameConfig: { frameWidth: 128, frameHeight: 128 },
    })),
    { key: transformationTextureKey, path: `${assetRoot}/fx/leviathan/transformation-shells-v2.png`,
        frameConfig: { frameWidth: 512, frameHeight: 512 } },
    ...(["gluttony", "abyss", "hellspawn"] as const).map(path => ({
        key: `leviathan-anatomy-${path}-v1`,
        path: `${assetRoot}/characters/animated/anatomy/${path}-body-v1.png`,
        frameConfig: { frameWidth: 256, frameHeight: 320 },
    })),
    ...synergyArtAssets,
    ...terrainArtAssets,
    ...hellRootsArtAssets,
    ...characterAssets,
    ...mutationAssets,
    { key: eventHorizonTentacleTextureKey, path: `${assetRoot}/mutations/event-horizon-tentacle-v1.png` },
    ...cardAssets,
    ...worldAssets,
    ...gateDamageAssets,
    ...corruptionTerrainAssets,
    ...corruptionChoiceAssets,
    ...gateFortificationArtAssets,
    ...leviathanAnimationAssets,
    ...enemyAnimationAssets,
    ...enemyActionAssets,
    ...gabrielPresentationAssets,
    ...broodAnimationAssets,
    ...broodActionAssets,
    ...corruptionActionAssets,
    ...Object.entries(corruptionAnimationTextureKeys).map(([name, key]) => ({
        key, path: `${assetRoot}/fx/corruption/${name}-sheet-v2.png`,
        frameConfig: { frameWidth: 313, frameHeight: 313 },
    })),
]);

export function isSpriteSheetAsset(asset: GameArtAsset): asset is GameArtSpriteSheetAsset {
    return "frameConfig" in asset;
}

export function shouldUseProceduralArt(isDevelopment: boolean, search: string): boolean {
    return isDevelopment && new URLSearchParams(search).get("proceduralArt") === "1";
}

export function shouldUseRasterCardIcons(isDevelopment: boolean, search: string): boolean {
    return !shouldUseProceduralArt(isDevelopment, search);
}

export function getUpgradeCardTextureKey(
    upgradeId: string,
    isDevelopment: boolean,
    search: string,
): string | undefined {
    return shouldUseRasterCardIcons(isDevelopment, search) ? upgradeArt[upgradeId]?.cardKey : undefined;
}

export function getCorruptionChoiceTextureKey(
    specialization: keyof typeof corruptionChoiceTextureKeys,
    isDevelopment: boolean,
    search: string,
): string | undefined {
    return shouldUseRasterCardIcons(isDevelopment, search)
        ? corruptionChoiceTextureKeys[specialization]
        : undefined;
}

export interface ScaledCircleBody {
    readonly radius: number;
    readonly offsetX: number;
    readonly offsetY: number;
}

export function getScaledCircleBody(
    sourceWidth: number,
    sourceHeight: number,
    displayWidth: number,
    worldRadius: number,
): ScaledCircleBody {
    const scale = displayWidth / sourceWidth;
    const radius = worldRadius / scale;
    return {
        radius,
        offsetX: sourceWidth / 2 - radius,
        offsetY: sourceHeight / 2 - radius,
    };
}

export interface UpgradeVisualState {
    readonly id: string;
    readonly rank: number;
    readonly angle: number;
    readonly distance: number;
    readonly size: number;
}

export function getUpgradeVisualStates(ranks: Readonly<Record<string, number>>): readonly UpgradeVisualState[] {
    return availableUpgrades.flatMap((upgrade, index) => {
        const rank = ranks[upgrade.id] ?? 0;
        if (rank === 0) {
            return [];
        }
        return [{
            id: upgrade.id,
            rank,
            angle: index * 2.39996 - Math.PI / 2,
            distance: index < 15 ? 43 + (index % 3) * 8 : 65,
            size: (index < 15 ? 38 : 51) + rank * 5,
        }];
    });
}
