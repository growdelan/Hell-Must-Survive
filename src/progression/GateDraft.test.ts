import { describe, expect, it } from "vitest";

import type { GateFortificationSnapshot } from "../run/GateFortificationState";
import { createGateDraftOffer } from "./GateDraft";
import { gateUpgradeIds, type GateUpgradeId, type GateUpgradeRank } from "./GateUpgrades";
import { SeededRandom } from "./SeededRandom";

describe("GateDraft", () => {
    it("tworzy pierwszy draft z damage, control/sustain i wildcardem bez gwarancji Furnace", () => {
        let offerWithoutFurnace = false;
        for (let seed = 1; seed <= 100; seed += 1) {
            const offer = createGateDraftOffer(snapshot({}), new SeededRandom(seed));

            expect(offer).toHaveLength(3);
            expect(new Set(offer.map(({ id }) => id))).toHaveLength(3);
            expect(offer.some(({ category }) => category === "damage")).toBe(true);
            expect(offer.some(({ category }) => category === "control" || category === "sustain")).toBe(true);
            expect(offer.every((card) => card.kind === "new" && card.currentRank === 0 && card.nextRank === 1)).toBe(true);
            expect(offer.every((card) => card.parameterChanges.length > 0)).toBe(true);
            offerWithoutFurnace ||= offer.every(({ id }) => id !== "soul_furnace");
        }
        expect(offerWithoutFurnace).toBe(true);

        const offer = createGateDraftOffer(snapshot({}), new SeededRandom(45));
        expect(offer.every((card) => card.parameterChanges.every((change) =>
            change.difference === change.next - change.current))).toBe(true);
        expect(Object.isFrozen(offer)).toBe(true);
        expect(Object.isFrozen(offer[0])).toBe(true);
        expect(Object.isFrozen(offer[0]!.parameterChanges)).toBe(true);
    });

    it("uzupełnia pierwszy draft wildcardami bez duplikatów przy uszczuplonej puli", () => {
        const offer = createGateDraftOffer(snapshot({
            hellfire_moat: 3,
            infernal_artillery: 3,
            flames_of_retaliation: 3,
            demonic_battlements: 3,
            maw_beneath_gate: 3,
            brand_of_ruin: 3,
        }), new SeededRandom(12));

        expect(offer).toHaveLength(3);
        expect(new Set(offer.map(({ id }) => id))).toHaveLength(3);
        expect(offer.map(({ category }) => category).sort()).toEqual(["control", "control", "sustain"]);
    });

    it("gwarantuje rozwój posiadanej i nową kartę, a Rank III zawsze wyklucza", () => {
        const offer = createGateDraftOffer(snapshot({
            hellfire_moat: 1,
            infernal_artillery: 2,
            chains_of_damnation: 3,
        }, 2), new SeededRandom(91));

        expect(offer).toHaveLength(3);
        expect(offer.some((card) => card.kind === "upgrade")).toBe(true);
        expect(offer.some((card) => card.kind === "new")).toBe(true);
        expect(offer.map(({ id }) => id)).not.toContain("chains_of_damnation");
        expect(new Set(offer.map(({ id }) => id))).toHaveLength(3);
    });

    it("uzupełnia trzy sloty legalnym wildcardem, gdy nie ma kandydata owned", () => {
        const offer = createGateDraftOffer(snapshot({ hellfire_moat: 3 }, 3), new SeededRandom(7));

        expect(offer).toHaveLength(3);
        expect(offer.every((card) => card.kind === "new")).toBe(true);
        expect(new Set(offer.map(({ id }) => id))).toHaveLength(3);
    });

    it("generuje 1000 legalnych ofert bez duplikatów i maxed kart", () => {
        for (let seed = 1; seed <= 1000; seed += 1) {
            const ranks = Object.fromEntries(gateUpgradeIds.map((id, index) => {
                const rank = ((seed + index) % 4) as 0 | GateUpgradeRank;
                return rank === 0 ? undefined : [id, rank];
            }).filter((entry): entry is [GateUpgradeId, GateUpgradeRank] => entry !== undefined));
            const offer = createGateDraftOffer(snapshot(ranks, 1 + seed % 3), new SeededRandom(seed));

            expect(offer).toHaveLength(3);
            expect(new Set(offer.map(({ id }) => id))).toHaveLength(3);
            expect(offer.every((card) => ranks[card.id] !== 3)).toBe(true);
            if (Object.values(ranks).some((rank) => rank === 1 || rank === 2)) {
                expect(offer.some((card) => card.kind === "upgrade")).toBe(true);
            }
            if (gateUpgradeIds.some((id) => ranks[id] === undefined)) {
                expect(offer.some((card) => card.kind === "new")).toBe(true);
            }
        }
    });
});

function snapshot(
    upgrades: Readonly<Partial<Record<GateUpgradeId, GateUpgradeRank>>>,
    draftsCompleted = 0,
): GateFortificationSnapshot {
    return { upgrades, draftsCompleted, ascended: false };
}
