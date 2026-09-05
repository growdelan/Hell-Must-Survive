import { describe, expect, it } from "vitest";

import { resolveDevelopmentRenderer, shouldOpenMetaSmoke } from "./MetaSmoke";

describe("lekki harness Kuźni", () => {
    it("otwiera Kuźnię i wymusza Canvas wyłącznie w development", () => {
        expect(shouldOpenMetaSmoke(true, "?metaSmoke=1")).toBe(true);
        expect(shouldOpenMetaSmoke(false, "?metaSmoke=1")).toBe(false);
        expect(resolveDevelopmentRenderer(true, "?renderer=canvas")).toBe("canvas");
        expect(resolveDevelopmentRenderer(false, "?renderer=canvas")).toBe("auto");
    });
});
