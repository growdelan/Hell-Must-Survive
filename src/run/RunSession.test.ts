import { describe, expect, it } from "vitest";

import { collectTickDamage } from "../combat/Combat";
import { RunSession } from "./RunSession";

describe("RunSession", () => {
    it("kończy run osobną przyczyną po śmierci Lewiatana", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });

        session.damageLeviathan(20);

        expect(session.getResult()).toMatchObject({ outcome: "lost", reason: "leviathan-destroyed" });
    });

    it("kończy run osobną przyczyną po zniszczeniu Wrót", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });

        session.damageGate(30);

        expect(session.getResult()).toMatchObject({ outcome: "lost", reason: "gate-destroyed" });
    });

    it("przy jednoczesnym zniszczeniu obu celów priorytetyzuje śmierć Lewiatana", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });

        const tickDamage = collectTickDamage([
            { target: "gate", damage: 30 },
            { target: "leviathan", damage: 20 },
        ]);
        session.damageTargets(tickDamage);

        expect(session.getResult()).toMatchObject({ reason: "leviathan-destroyed", leviathanHp: 0, gateHp: 0 });
    });

    it("nie przyjmuje obrażeń ani zdarzeń po zakończeniu", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        session.damageGate(30);
        session.damageLeviathan(20);
        session.recordEnemyDefeated();

        expect(session.getSnapshot()).toMatchObject({ leviathanHp: 20, gateHp: 0, enemiesDefeated: 0 });
    });

    it("nowy run ma świeży stan bez czasu, obrażeń i wyniku poprzedniej sesji", () => {
        const first = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        first.advance(5000);
        first.recordEnemyDefeated();
        first.damageLeviathan(20);

        const restarted = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });

        expect(restarted.runId).not.toBe(first.runId);
        expect(restarted.getSnapshot()).toMatchObject({
            phase: "playing",
            activeTimeMs: 0,
            leviathanHp: 20,
            gateHp: 30,
            enemiesDefeated: 0,
        });
    });

    it("timer liczy wyłącznie aktywny czas", () => {
        const session = new RunSession();
        session.advance(1000);
        session.setPaused(true);
        session.advance(1000);
        session.setPaused(false);
        session.advance(500);

        expect(session.getSnapshot().activeTimeMs).toBe(1500);
    });
});
