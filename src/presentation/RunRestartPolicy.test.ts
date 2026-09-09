import { describe, expect, it } from "vitest";

import { getRunStartData } from "./RunRestartPolicy";
import { createDefaultRunMetaSelection, createRunMetaConfig } from "../meta/RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";

describe("RunRestartPolicy", () => {
    const selection = createDefaultRunMetaSelection();

    it("nie przekazuje seeda dla nowego runu", () => {
        expect(getRunStartData("fresh", 77, selection)).toEqual({ metaSelection: selection });
    });

    it("nowy run zachowuje zakończoną doktrynę i Pakty bez kopiowania seeda", () => {
        const completed = createRunMetaConfig({ ...selection, doctrine: { id: "holy-procession", revision: "doctrines-v3" },
            pactRanks: { ...selection.pactRanks, "broken-bastion": 3 } }, createRunSeed(77, "crypto"));
        const data = getRunStartData("fresh", 77, selection, completed);
        const next = createRunMetaConfig(data.metaSelection!, createRunSeed(78, "crypto"));
        expect(next.seed).toBe(78);
        expect(next.settlementId).not.toBe(completed.settlementId);
        expect(next.doctrine).toEqual(completed.doctrine);
        expect(next.pactRanks).toEqual(completed.pactRanks);
    });

    it("przekazuje ukończony seed i pełną konfigurację dla replay", () => {
        const metaConfig = createRunMetaConfig(selection, createRunSeed(77, "crypto"), () => "settlement-1");
        expect(getRunStartData("replay", 77, selection, metaConfig)).toEqual({
            seed: 77,
            replayMetaConfig: metaConfig,
        });
    });
});
