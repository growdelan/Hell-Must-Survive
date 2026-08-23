import { describe, expect, it } from "vitest";

import {
    decideSoulSpawn,
    getSoulPresentation,
    getSoulSoftLimit,
    SoulLedger,
    type SoulSpawnCandidate,
} from "./Souls";

describe("bezstratna ekonomia Souls", () => {
    it("wyznacza miękkie progi 116 dla desktopu i 77 dla mobile", () => {
        expect(getSoulSoftLimit(144)).toBe(116);
        expect(getSoulSoftLimit(96)).toBe(77);
    });

    it("poniżej miękkiego progu tworzy nową encję", () => {
        const souls = createSouls(115, 10_000);

        expect(decideSoulSpawn(0, 0, souls, 144, 120)).toEqual({ kind: "spawn" });
    });

    it("od miękkiego progu scala wyłącznie w promieniu 120 px", () => {
        const near = createSouls(116, 10_000);
        near[40] = { id: 41, x: 120, y: 0 };
        expect(decideSoulSpawn(0, 0, near, 144, 120)).toEqual({ kind: "merge", targetId: 41 });

        const far = createSouls(116, 10_000);
        far[40] = { id: 41, x: 121, y: 0 };
        expect(decideSoulSpawn(0, 0, far, 144, 120)).toEqual({ kind: "spawn" });
    });

    it("przy pełnym limicie scala globalnie z najbliższą orbą", () => {
        const souls = createSouls(144, 10_000);
        souls[80] = { id: 81, x: 800, y: 0 };

        expect(decideSoulSpawn(0, 0, souls, 144, 120)).toEqual({ kind: "merge", targetId: 81 });
    });

    it("remis odległości rozstrzyga najniższym ID", () => {
        const souls = createSouls(144, 10_000);
        souls[8] = { id: 9, x: -50, y: 0 };
        souls[2] = { id: 3, x: 50, y: 0 };

        expect(decideSoulSpawn(0, 0, souls, 144, 120)).toEqual({ kind: "merge", targetId: 3 });
    });

    it("bez dostępnej encji kieruje wartość do bezpośredniego zebrania", () => {
        expect(decideSoulSpawn(0, 0, [], 0, 120)).toEqual({ kind: "collect-directly" });
    });

    it("zachowuje bilans po produkcji, scaleniu i zebraniu", () => {
        const ledger = new SoulLedger();
        ledger.recordProduced(13);
        ledger.recordProduced(7);
        ledger.recordCollected(20);

        expect(ledger.getSnapshot()).toEqual({
            soulsProduced: 20,
            soulsCollected: 20,
            soulsCurrentlyOnArena: 0,
            soulsLost: 0,
        });
    });

    it.each([
        [39, 1, 0.06],
        [40, 1.15, 0.06],
        [100, 1.35, 0.06],
        [250, 1.55, 0.12],
    ])("dobiera prezentację dla wartości %i bez zmiany mechaniki zbierania", (value, scale, pulseStrength) => {
        expect(getSoulPresentation(value)).toEqual({ scale, pulseStrength });
    });
});

function createSouls(count: number, spacing: number): SoulSpawnCandidate[] {
    return Array.from({ length: count }, (_, index) => ({
        id: index + 1,
        x: spacing + index * spacing,
        y: 0,
    }));
}
