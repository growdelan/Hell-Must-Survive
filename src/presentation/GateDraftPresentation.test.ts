import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

import { createGateDraftOffer } from "../progression/GateDraft";
import { deriveSeed, SeededRandom } from "../progression/SeededRandom";
import type { GateFortificationSnapshot } from "../run/GateFortificationState";
import {
    gateDraftSelectionAnimationMs,
    getGateDraftCardPresentation,
    getHellRootsCardLine,
} from "./GateDraftPresentation";

describe("prezentacja Gate Draft", () => {
    it("utrzymuje obowiązkową bramkę czasu animacji", () => {
        expect(gateDraftSelectionAnimationMs).toBeGreaterThanOrEqual(450);
        expect(gateDraftSelectionAnimationMs).toBeLessThanOrEqual(650);
    });

    it("ogranicza układ portrait do wąskich ekranów i udostępnia pełne opisy", () => {
        const gateDraftStyles = readFileSync(new URL("../style.css", import.meta.url), "utf8");
        const portraitBreakpoint = "@media (max-width: 640px), (orientation: portrait) and (max-width: 900px)";
        const portraitStyles = gateDraftStyles.slice(gateDraftStyles.indexOf(portraitBreakpoint));

        expect(gateDraftStyles).toMatch(/\.gate-draft\s*\{[^}]*height:\s*100dvh[^}]*overflow:\s*auto/s);
        expect(gateDraftStyles).toMatch(/\.gate-draft-card\s*\{[^}]*min-height:\s*48px/s);
        expect(gateDraftStyles).toContain(portraitBreakpoint);
        expect(gateDraftStyles).not.toContain("@media (orientation: portrait),");
        expect(portraitStyles).toMatch(/\.gate-draft__cards\s*\{[^}]*grid-template-columns:\s*1fr/s);
        expect(portraitStyles).toMatch(/\.gate-draft__cards\s*\{[^}]*overflow-y:\s*auto/s);
        expect(portraitStyles).toMatch(/\.gate-draft__cards\s*\{[^}]*height:\s*100%/s);
        expect(portraitStyles).not.toMatch(/\.gate-draft-card__description\s*\{[^}]*display:\s*none/s);
        expect(portraitStyles).not.toMatch(/\.gate-draft-card__changes\s*\{[^}]*display:\s*none/s);
    });

    it("pokazuje NEW, następną rangę i każdą zmianę liczbową nowej karty", () => {
        const card = createGateDraftOffer(snapshot(), new SeededRandom(45))[0]!;
        const presentation = getGateDraftCardPresentation(card);

        expect(presentation.badge).toBe("NEW");
        expect(presentation.rankLabel).toBe("RANGA I");
        expect(presentation.changes).toHaveLength(card.parameterChanges.length);
        expect(presentation.changes.every((change) => change.includes("— →"))).toBe(true);
    });

    it("pokazuje UPGRADE i porównuje bieżące wartości z Rank II", () => {
        const card = createGateDraftOffer(snapshot({ hellfire_moat: 1 }, 1), new SeededRandom(7))
            .find(({ id }) => id === "hellfire_moat")!;
        const presentation = getGateDraftCardPresentation(card);

        expect(presentation.badge).toBe("UPGRADE");
        expect(presentation.rankLabel).toBe("RANGA II");
        expect(presentation.changes).toContain("Promień: 90 → 105");
        expect(presentation.changes).toContain("Obrażenia / s: 12 → 20");
        expect(presentation.changes).toContain("Tick: 500 ms → 500 ms");
    });
    it("pokazuje projekcję Pulse tylko w V1 i liczy promień z profilu", () => {
        const offer = createGateDraftOffer({ upgrades: {}, draftsCompleted: 0, ascended: false }, new SeededRandom(deriveSeed(4, "gate")));
        const pulse = offer.find(card => card.id === "infernal_pulse");
        if (!pulse) throw new Error("missing pulse");
        expect(getHellRootsCardLine(pulse, false, false)).toEqual([]);
        expect(getHellRootsCardLine(pulse, true, false)[0]).toContain("160");
        expect(getHellRootsCardLine(pulse, true, true)[0]).toContain("190");
    });

});

function snapshot(
    upgrades: GateFortificationSnapshot["upgrades"] = {},
    draftsCompleted = 0,
): GateFortificationSnapshot {
    return { upgrades, draftsCompleted, ascended: false };
}
