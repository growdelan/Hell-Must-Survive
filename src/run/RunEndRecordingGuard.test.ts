import { describe, expect, it } from "vitest";

import { RunEndRecordingGuard } from "./RunEndRecordingGuard";

describe("jednokrotna finalizacja runu", () => {
    it("pozwala zapisać wynik raz i otwiera się ponownie po resecie", () => {
        const guard = new RunEndRecordingGuard();

        expect(guard.claim()).toBe(true);
        expect(guard.claim()).toBe(false);
        guard.reset();
        expect(guard.claim()).toBe(true);
    });
});
