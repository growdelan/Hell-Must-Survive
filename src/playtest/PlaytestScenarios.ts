import type { UpgradePath } from "../progression/Upgrades";

export type PlaytestScenarioId =
    | "pure-gluttony"
    | "pure-abyss"
    | "pure-hellspawn"
    | "hybrid-feeding-tentacles"
    | "hybrid-brood-feast"
    | "hybrid-tentacled-brood";

export interface PlaytestScenario {
    readonly id: PlaytestScenarioId;
    readonly label: string;
    readonly startingActiveTimeMs: number;
    readonly initialUpgradeRanks: Readonly<Record<string, number>>;
    readonly expectedPaths: readonly UpgradePath[];
}

export interface DevelopmentScenarioMode {
    readonly scenario: PlaytestScenario;
    readonly kind: "validation" | "navigation" | "anti-camping";
    readonly protectsRun: boolean;
    readonly forcesBossDefeat: boolean;
}

export interface DevelopmentScenarioEvidencePolicy {
    readonly validationKind: "scenario-validation" | "anti-camping-validation" | "navigation-harness";
    readonly countsIncomingDamage: boolean;
    readonly lossRemainedPossible: boolean;
}

export const productionBaseHealth = { leviathan: 420, gate: 650 } as const;

export const antiCampingScenarioContract = Object.freeze({
    maxActiveTimeMs: 540_000,
    locksMovement: true,
    protectsRun: false,
    forcesBossDefeat: false,
    supportedScenarioIds: ["pure-gluttony", "pure-abyss", "pure-hellspawn"] as const,
});

export interface DevelopmentRunPolicy {
    readonly kind: "scenario-validation" | "normal-validation" | "navigation";
    readonly leviathanMaxHp: 420;
    readonly gateMaxHp: 650;
    readonly protectsRun: boolean;
    readonly forcesBossDefeat: boolean;
}

const pure = (id: PlaytestScenarioId, label: string, upgradeIds: readonly string[], path: UpgradePath): PlaytestScenario => ({
    id,
    label,
    startingActiveTimeMs: 839_500,
    initialUpgradeRanks: Object.fromEntries(upgradeIds.map((upgradeId) => [upgradeId, 3])),
    expectedPaths: [path],
});

export const playtestScenarios: Readonly<Record<PlaytestScenarioId, PlaytestScenario>> = {
    "pure-gluttony": pure("pure-gluttony", "Czysta Gluttony", [
        "devouring-maw", "feast-of-flesh", "bottomless-stomach", "ruptured-belly", "second-mouth",
    ], "gluttony"),
    "pure-abyss": pure("pure-abyss", "Czysta Abyss", [
        "grasp-of-the-abyss", "many-armed-horror", "drag-them-below", "abyssal-reach", "eyes-of-the-deep",
    ], "abyss"),
    "pure-hellspawn": pure("pure-hellspawn", "Czysta Hellspawn", [
        "brood-within", "parasitic-birth", "infernal-spines", "living-carcass", "broodmother",
    ], "hellspawn"),
    "hybrid-feeding-tentacles": {
        id: "hybrid-feeding-tentacles",
        label: "Gluttony + Abyss: Feeding Tentacles",
        startingActiveTimeMs: 839_500,
        initialUpgradeRanks: {
            "devouring-maw": 3, "feast-of-flesh": 3,
            "grasp-of-the-abyss": 3, "many-armed-horror": 3,
            "feeding-tentacles": 1,
        },
        expectedPaths: ["gluttony", "abyss"],
    },
    "hybrid-brood-feast": {
        id: "hybrid-brood-feast",
        label: "Gluttony + Hellspawn: Brood Feast",
        startingActiveTimeMs: 839_500,
        initialUpgradeRanks: {
            "devouring-maw": 3, "feast-of-flesh": 3,
            "brood-within": 3, "parasitic-birth": 3,
            "brood-feast": 1,
        },
        expectedPaths: ["gluttony", "hellspawn"],
    },
    "hybrid-tentacled-brood": {
        id: "hybrid-tentacled-brood",
        label: "Abyss + Hellspawn: Tentacled Brood",
        startingActiveTimeMs: 839_500,
        initialUpgradeRanks: {
            "grasp-of-the-abyss": 3, "many-armed-horror": 3,
            "brood-within": 3, "parasitic-birth": 3,
            "tentacled-brood": 1,
        },
        expectedPaths: ["abyss", "hellspawn"],
    },
};

export function resolveDevelopmentScenario(isDevelopment: boolean, search: string): PlaytestScenario | undefined {
    if (!isDevelopment) {
        return undefined;
    }
    const id = new URLSearchParams(search).get("playtestScenario") as PlaytestScenarioId | null;
    return id === null ? undefined : playtestScenarios[id];
}

export function resolveDevelopmentScenarioMode(
    isDevelopment: boolean,
    search: string,
): DevelopmentScenarioMode | undefined {
    const scenario = resolveDevelopmentScenario(isDevelopment, search);
    if (scenario === undefined) {
        return undefined;
    }
    const params = new URLSearchParams(search);
    const navigation = params.get("navigationSmoke") === "1";
    const antiCamping = params.get("antiCamping") === "1"
        && antiCampingScenarioContract.supportedScenarioIds.some((id) => id === scenario.id);
    return {
        scenario,
        kind: navigation ? "navigation" : antiCamping ? "anti-camping" : "validation",
        protectsRun: navigation,
        forcesBossDefeat: navigation,
    };
}

export function getAntiCampingPresetUpgradeIds(mode: DevelopmentScenarioMode | undefined): readonly string[] {
    return mode?.kind === "anti-camping" ? Object.keys(mode.scenario.initialUpgradeRanks) : [];
}

export function getDevelopmentScenarioEvidencePolicy(
    mode: DevelopmentScenarioMode,
): DevelopmentScenarioEvidencePolicy {
    if (mode.kind === "navigation") {
        return {
            validationKind: "navigation-harness",
            countsIncomingDamage: false,
            lossRemainedPossible: false,
        };
    }
    return {
        validationKind: mode.kind === "anti-camping" ? "anti-camping-validation" : "scenario-validation",
        countsIncomingDamage: true,
        lossRemainedPossible: !mode.protectsRun,
    };
}

export function resolveDevelopmentRunPolicy(isDevelopment: boolean, search: string): DevelopmentRunPolicy | undefined {
    if (!isDevelopment) {
        return undefined;
    }
    const scenarioMode = resolveDevelopmentScenarioMode(true, search);
    if (scenarioMode !== undefined) {
        return {
            kind: scenarioMode.kind === "navigation" ? "navigation" : "scenario-validation",
            leviathanMaxHp: productionBaseHealth.leviathan,
            gateMaxHp: productionBaseHealth.gate,
            protectsRun: scenarioMode.protectsRun,
            forcesBossDefeat: scenarioMode.forcesBossDefeat,
        };
    }
    if (new URLSearchParams(search).get("normalValidation") === "1") {
        return {
            kind: "normal-validation",
            leviathanMaxHp: productionBaseHealth.leviathan,
            gateMaxHp: productionBaseHealth.gate,
            protectsRun: false,
            forcesBossDefeat: false,
        };
    }
    return undefined;
}
