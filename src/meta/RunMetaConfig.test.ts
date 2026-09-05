import { describe, expect, it } from "vitest";

import { createRunSeed } from "../progression/SeededRandom";
import {
    createDefaultRunMetaSelection,
    createReplayRunMetaConfig,
    createRunMetaConfig,
    metaContentRevision,
} from "./RunMetaConfig";

describe("RunMetaConfig", () => {
    it("tworzy niezmienną konfigurację bazową bez wpływu na wybory rozgrywki", () => {
        const selection = createDefaultRunMetaSelection();
        const config = createRunMetaConfig(selection, createRunSeed(77, "crypto"), () => "settlement-a");

        expect(config).toMatchObject({
            settlementId: "settlement-a",
            seed: 77,
            seedSource: "crypto",
            demonId: "leviathan",
            circleId: "hell-gate",
            arenaId: "hell-gate-arena",
            awakensVariants: {
                gluttony: "infernal-rebirth",
                abyss: "infernal-rebirth",
                hellspawn: "infernal-rebirth",
            },
            pactRanks: { "broken-bastion": 0, "blood-price": 0, "unbroken-champion": 0 },
            contentRevision: metaContentRevision,
        });
        expect(Object.isFrozen(config)).toBe(true);
        expect(Object.isFrozen(config.awakensVariants)).toBe(true);
        expect(Object.isFrozen(config.pactRanks)).toBe(true);
    });

    it("replay zachowuje wybory i rewizje, ale otrzymuje nowy settlement", () => {
        const original = createRunMetaConfig(
            { ...createDefaultRunMetaSelection(), cosmeticId: "aura-abyss" },
            createRunSeed(91, "development"),
            () => "settlement-a",
        );
        const replay = createReplayRunMetaConfig(original, createRunSeed(91, "replay"), () => "settlement-b");

        expect(replay).toEqual({
            ...original,
            settlementId: "settlement-b",
            seedSource: "replay",
        });
        expect(replay.settlementId).not.toBe(original.settlementId);
    });
});
