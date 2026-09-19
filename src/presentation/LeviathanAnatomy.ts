import type { AwakensVariantId } from "../meta/MetaIdentifiers";
import type { RunResult } from "../run/RunSession";
import type { UpgradePath } from "../progression/Upgrades";

export interface LeviathanAnatomyState {
    readonly core: UpgradePath | "base";
    readonly ascendant: boolean;
    readonly scale: number;
    readonly parts: readonly AnatomyPart[];
}

export interface AnatomyPart {
    readonly id: string;
    readonly path: UpgradePath;
    readonly frame: number;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly depth: number;
    readonly role: "skin" | "jaw" | "arm" | "belly" | "spines";
    readonly side: number;
}

export interface LeviathanAnatomySnapshot {
    readonly upgradeRanks?: Readonly<Record<string, number>>;
    readonly firstAwakenedPath?: UpgradePath;
    readonly ascendantPath?: UpgradePath;
    readonly activeAwakensVariant?: AwakensVariantId;
    readonly gluttonyAwakened?: boolean;
    readonly abyssAwakened?: boolean;
    readonly hellspawnAwakened?: boolean;
}

export interface LeviathanAnatomyPresentationSnapshot extends LeviathanAnatomySnapshot {
    readonly activeTimeMs: number;
    readonly leviathanHp: number;
}

export function createRunResultAnatomySnapshot(result: RunResult): LeviathanAnatomyPresentationSnapshot {
    const awakenedPaths = result.build.awakenedPaths ?? result.metaAudit?.awakenedPaths ?? [];
    const firstAwakenedPath = result.build.firstAwakenedPath ?? result.metaAudit?.firstAwakenedPath;
    return {
        activeTimeMs: result.activeTimeMs,
        leviathanHp: result.hp.leviathan.current,
        upgradeRanks: Object.freeze(Object.fromEntries(result.build.upgrades.map(upgrade => [upgrade.id, upgrade.rank]))),
        ...(firstAwakenedPath === undefined ? {} : { firstAwakenedPath }),
        ...(result.build.ascendantPath === undefined ? {} : { ascendantPath: result.build.ascendantPath }),
        ...(result.build.activeAwakensVariant === undefined ? {} : {
            activeAwakensVariant: result.build.activeAwakensVariant,
        }),
        gluttonyAwakened: awakenedPaths.includes("gluttony"),
        abyssAwakened: awakenedPaths.includes("abyss"),
        hellspawnAwakened: awakenedPaths.includes("hellspawn"),
    };
}

export function resolveLeviathanAnatomy(snapshot: LeviathanAnatomySnapshot): LeviathanAnatomyState {
    const core = snapshot.ascendantPath ?? snapshot.firstAwakenedPath ?? "base";
    const ranks = snapshot.upgradeRanks ?? {};
    const rank = (id: string) => Math.max(0, Math.min(3, Math.floor(ranks[id] ?? 0)));
    const parts: AnatomyPart[] = [];
    const add = (id: string, path: UpgradePath, row: number, x: number, y: number, width: number, height: number,
        depth: number, role: AnatomyPart["role"] = "skin", side = 0, forcedRank = rank(id)) => {
        if (forcedRank > 0) parts.push({ id, path, frame: row * 3 + forcedRank - 1, x, y, width, height, depth, role, side });
    };
    add("bottomless-stomach", "gluttony", 2, 0, 24, 50 + rank("bottomless-stomach") * 5, 46, 3.08, "belly");
    add("feast-of-flesh", "gluttony", 1, 0, 15, 67, 48, 3.12);
    add("ruptured-belly", "gluttony", 3, 0, 29, 20 + rank("ruptured-belly") * 3, 37, 3.18, "belly");
    const secondMouth = rank("second-mouth");
    if (secondMouth === 3) {
        for (const side of [-1, 1]) add("second-mouth", "gluttony", 4, side * 35, 21, 30, 31, 3.26, "jaw", side);
    } else add("second-mouth", "gluttony", 4, 0, 43, 24 + secondMouth * 3, 27, 3.26, "jaw");

    const grasp = rank("grasp-of-the-abyss");
    const extraArms = snapshot.activeAwakensVariant === "event-horizon" ? 2 : 0;
    const arms = (grasp > 0 ? 1 + rank("many-armed-horror") : 0) + extraArms;
    const reach = rank("abyssal-reach");
    for (let index = 0; index < arms; index += 1) {
        const side = index % 2 === 0 ? -1 : 1;
        const pair = Math.floor(index / 2);
        add(`arm-${index}`, "abyss", 0, side * (28 - pair * 3), -12 + pair * 13,
            28 + Math.max(1, grasp) * 3, 54 + reach * 7 + (snapshot.abyssAwakened ? 6 : 0),
            pair === 0 ? 2.96 : 3.22, "arm", side, Math.max(1, grasp));
    }
    add("drag-them-below", "abyss", 2, -43, 34 + reach * 3, 25, 27, 3.24);
    add("abyssal-reach", "abyss", 3, -36, 12, 14, 36, 3.25);
    add("eyes-of-the-deep", "abyss", 4, 25, -22, 26, 28, 3.27);
    add("brood-within", "hellspawn", 0, 17, -40, 33, 29, 3.1);
    add("parasitic-birth", "hellspawn", 1, 34, 3, 27, 31, 3.2);
    add("infernal-spines", "hellspawn", 2, -6, -43, 28 + rank("infernal-spines") * 4, 43, 3.15, "spines");
    add("living-carcass", "hellspawn", 3, -26, -31, 28, 26, 3.16);
    add("broodmother", "hellspawn", 4, 13, 46, 34, 27, 3.19, "belly");
    // Hybrydy używają osobnych powierzchni organów, a nie dodatkowych orbitujących obiektów.
    add("feeding-tentacles", "gluttony", 4, -34, 39, 22, 23, 3.28, "jaw", -1, rank("feeding-tentacles") > 0 ? 3 : 0);
    add("brood-feast", "gluttony", 1, 10, 33, 22, 34, 3.29, "belly", 0, rank("brood-feast") > 0 ? 3 : 0);
    add("tentacled-brood", "hellspawn", 0, -31, 1, 20, 26, 3.31, "skin", 0, rank("tentacled-brood") > 0 ? 2 : 0);
    const awakened = { gluttony: snapshot.gluttonyAwakened, abyss: snapshot.abyssAwakened, hellspawn: snapshot.hellspawnAwakened };
    const developed = parts.map(part => awakened[part.path] && part.path !== core ? {
        ...part, width: part.width * 1.07,
        height: part.height * (part.role === "spines" ? 1.12 : 1.04),
    } : part);
    return { core, ascendant: snapshot.ascendantPath !== undefined,
        scale: snapshot.ascendantPath ? 1.24 : core === "base" ? 1 : 1.12, parts: developed };
}

export const anatomyPartTextureKeys = {
    gluttony: "leviathan-organs-gluttony-v1",
    abyss: "leviathan-organs-abyss-v1",
    hellspawn: "leviathan-organs-hellspawn-v1",
} as const;

export const anatomyCoreTextureKeys = {
    gluttony: "leviathan-anatomy-gluttony-v1",
    abyss: "leviathan-anatomy-abyss-v1",
    hellspawn: "leviathan-anatomy-hellspawn-v1",
} as const;

export function anatomyAnimationFrame(frame: string | number): number {
    const value = Number(frame);
    return Number.isInteger(value) && value >= 0 && value <= 7 ? value : 0;
}

// Rejestr złotego oka w klatkach atlasów; wspólny punkt mocowania całej anatomii.
export const anatomyEyeRegistration: Readonly<Record<UpgradePath | "base", readonly (readonly [number, number])[]>> = {
    base: [[136, 109], [137, 119], [133, 157], [132, 142], [142, 92], [137, 126], [142, 120], [130, 153]],
    gluttony: [[130, 152], [129, 156], [144, 158], [109, 156], [127, 155], [128, 146], [142, 167], [128, 110], [130, 131], [127, 136], [141, 162], [118, 161], [129, 139], [126, 105], [150, 148], [128, 110]],
    abyss: [[134, 130], [140, 133], [128, 126], [133, 127], [138, 127], [125, 119], [122, 147], [128, 110], [129, 116], [137, 110], [127, 109], [129, 111], [129, 107], [128, 87], [121, 109], [97, 179]],
    hellspawn: [[130, 147], [126, 149], [154, 159], [122, 151], [129, 143], [128, 144], [137, 163], [148, 187], [128, 162], [127, 154], [136, 145], [119, 161], [129, 151], [127, 146], [149, 170], [89, 186]],
};
