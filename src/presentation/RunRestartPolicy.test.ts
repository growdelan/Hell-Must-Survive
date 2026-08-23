import { describe, expect, it } from "vitest";

import { getRunStartData } from "./RunRestartPolicy";

describe("RunRestartPolicy", () => {
    it("nie przekazuje seeda dla nowego runu", () => {
        expect(getRunStartData("fresh", 77)).toEqual({});
    });

    it("przekazuje ukończony seed dla replay", () => {
        expect(getRunStartData("replay", 77)).toEqual({ seed: 77 });
    });
});
