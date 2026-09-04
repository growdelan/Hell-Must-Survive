import { describe, expect, it } from "vitest";

import { getRunStartData } from "./RunRestartPolicy";
import { createDefaultRunMetaSelection, createRunMetaConfig } from "../meta/RunMetaConfig";
import { createRunSeed } from "../progression/SeededRandom";

describe("RunRestartPolicy", () => {
    const selection = createDefaultRunMetaSelection();

    it("nie przekazuje seeda dla nowego runu", () => {
        expect(getRunStartData("fresh", 77, selection)).toEqual({ metaSelection: selection });
    });

    it("przekazuje ukończony seed i pełną konfigurację dla replay", () => {
        const metaConfig = createRunMetaConfig(selection, createRunSeed(77, "crypto"), () => "settlement-1");
        expect(getRunStartData("replay", 77, selection, metaConfig)).toEqual({
            seed: 77,
            replayMetaConfig: metaConfig,
        });
    });
});
