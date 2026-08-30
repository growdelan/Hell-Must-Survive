import type { GateFortificationSnapshot } from "../run/GateFortificationState";
import {
    gateUpgrades,
    isFirstGateDraftDefensiveResponse,
    type AnyGateUpgradeDefinition,
    type GateUpgradeCategory,
    type GateUpgradeId,
    type GateUpgradeRank,
} from "./GateUpgrades";
import type { SeededRandom } from "./SeededRandom";

export type GateDraftCardKind = "new" | "upgrade";

export interface GateParameterChange {
    readonly parameter: string;
    readonly current: number;
    readonly next: number;
    readonly difference: number;
}

export interface GateDraftCard {
    readonly id: GateUpgradeId;
    readonly name: string;
    readonly category: GateUpgradeCategory;
    readonly role: string;
    readonly description: string;
    readonly kind: GateDraftCardKind;
    readonly currentRank: 0 | GateUpgradeRank;
    readonly nextRank: GateUpgradeRank;
    readonly currentParameters: Readonly<Record<string, number>>;
    readonly nextParameters: Readonly<Record<string, number>>;
    readonly parameterChanges: readonly GateParameterChange[];
}

export function createGateDraftOffer(
    snapshot: GateFortificationSnapshot,
    random: SeededRandom,
): readonly GateDraftCard[] {
    const legal = gateUpgrades.filter((definition) => (snapshot.upgrades[definition.id] ?? 0) < 3);
    const newCandidates = random.shuffle(legal.filter((definition) => snapshot.upgrades[definition.id] === undefined));

    if (snapshot.draftsCompleted === 0) {
        const selected: AnyGateUpgradeDefinition[] = [];
        addCandidate(selected, newCandidates.filter(({ category }) => category === "damage"));
        addCandidate(selected, newCandidates.filter(({ id }) => isFirstGateDraftDefensiveResponse(id)));
        while (selected.length < 3) {
            const previousLength = selected.length;
            addCandidate(selected, newCandidates.filter(({ id }) => !isFirstGateDraftDefensiveResponse(id)));
            if (selected.length === previousLength) {
                break;
            }
        }
        return Object.freeze(selected.map((definition) => createGateDraftCard(definition, 0)));
    }

    const ownedCandidates = random.shuffle(legal.filter((definition) => snapshot.upgrades[definition.id] !== undefined));
    const wildcardCandidates = random.shuffle(legal);
    const selected: AnyGateUpgradeDefinition[] = [];
    addCandidate(selected, ownedCandidates);
    addCandidate(selected, newCandidates);
    while (selected.length < 3) {
        const previousLength = selected.length;
        addCandidate(selected, wildcardCandidates);
        if (selected.length === previousLength) {
            break;
        }
    }

    return Object.freeze(selected.map((definition) =>
        createGateDraftCard(definition, snapshot.upgrades[definition.id] ?? 0)));
}

function addCandidate(
    selected: AnyGateUpgradeDefinition[],
    candidates: readonly AnyGateUpgradeDefinition[],
): void {
    const candidate = candidates.find((definition) => !selected.some(({ id }) => id === definition.id));
    if (candidate !== undefined && selected.length < 3) {
        selected.push(candidate);
    }
}

function createGateDraftCard(
    definition: AnyGateUpgradeDefinition,
    currentRank: 0 | GateUpgradeRank,
): GateDraftCard {
    const nextRank = (currentRank + 1) as GateUpgradeRank;
    const currentParameters = currentRank === 0
        ? {}
        : definition.ranks[currentRank - 1].parameters;
    const nextDefinition = definition.ranks[nextRank - 1];
    const nextParameters = nextDefinition.parameters;
    const parameterChanges = Object.entries(nextParameters).map(([parameter, next]) => {
        const current = currentParameters[parameter as keyof typeof currentParameters] ?? 0;
        return Object.freeze({ parameter, current, next, difference: next - current });
    });

    return Object.freeze({
        id: definition.id,
        name: definition.name,
        category: definition.category,
        role: definition.role,
        description: nextDefinition.description,
        kind: currentRank === 0 ? "new" : "upgrade",
        currentRank,
        nextRank,
        currentParameters: Object.freeze({ ...currentParameters }),
        nextParameters: Object.freeze({ ...nextParameters }),
        parameterChanges: Object.freeze(parameterChanges),
    });
}
