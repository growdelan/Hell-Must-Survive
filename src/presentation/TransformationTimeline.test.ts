import { describe, expect, it } from "vitest";
import { mergeTransformationCue, transformationFrame, type TransformationCue } from "./TransformationTimeline";

const cue: TransformationCue = {
    kind: "awakens", path: "abyss", paths: ["abyss"], startedAtMs: 1000,
    protectionUntilMs: 3000, healed: 12, radius: 200, clearedSlow: true,
    recovery: true, origin: { x: 100, y: 100 },
};

describe("transformation presentation timing", () => {
    it("utrzymuje osłonę Void Shelter po wygaśnięciu przemiany i usuwa ją na granicy ochrony", () => {
        expect(transformationFrame(cue, 2999)).toMatchObject({ protected: true, progress: 1, burst: 0, healing: 0 });
        expect(transformationFrame(cue, 3000)).toMatchObject({ protected: false, visible: false });
    });
    it("nie pokazuje leczenia przy pełnym HP ani nie sugeruje ochrony przy kolejnym Awakens", () => {
        expect(transformationFrame({ ...cue, healed: 0, recovery: false, protectionUntilMs: 1000 }, 1100))
            .toMatchObject({ healing: 0, protected: false });
    });
    it("kolejne ujawnienie zachowuje trwającą ochronę, bez powtórnego recovery", () => {
        const merged = mergeTransformationCue(cue, { ...cue, path: "hellspawn", paths: ["hellspawn"],
            startedAtMs: 1500, protectionUntilMs: 1500, healed: 0, recovery: false, radius: 0 });
        expect(merged).toMatchObject({ protectionUntilMs: 3000, healed: 0, recovery: false, radius: 0 });
        expect(transformationFrame(merged, 2000)).toMatchObject({ protected: true, healing: 0 });
    });
    it("nie przedłuża ochrony Ascendant do długości etykiety", () => {
        const ascendant = { ...cue, kind: "ascendant" as const, protectionUntilMs: 2200 };
        expect(transformationFrame(ascendant, 2200)).toMatchObject({ protected: false, visible: true, progress: 1 });
    });
});
