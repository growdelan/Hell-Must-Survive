import { describe, expect, it } from "vitest";

import { collectTickDamage } from "../combat/Combat";
import { attachRunSoulSummary, hasRunEnded, RunSession } from "./RunSession";
import type { UpgradeDefinition } from "../progression/Upgrades";
import { abyssUpgrades, availableUpgrades, gluttonyUpgrades, hellspawnUpgrades } from "../progression/Upgrades";
import { getDevourAttackMode } from "../progression/Gluttony";
import { GabrielDefeatFinalizer } from "../combat/Gabriel";

function singleGluttonyUpgrade(id: string, effect: UpgradeDefinition["effect"]): readonly UpgradeDefinition[] {
    return [{
        id,
        name: id,
        path: "gluttony",
        maxRank: 3,
        descriptions: ["1", "2", "3"],
        effect,
    }];
}

const leadingPathDefinitions: readonly UpgradeDefinition[] = [
    { id: "test-gluttony", name: "Test Gluttony", path: "gluttony", maxRank: 3, descriptions: ["1", "2", "3"], core: true, effect: "devour" },
    { id: "test-abyss", name: "Test Abyss", path: "abyss", maxRank: 3, descriptions: ["1", "2", "3"], core: true, effect: "tentacle" },
    { id: "test-hellspawn", name: "Test Hellspawn", path: "hellspawn", maxRank: 3, descriptions: ["1", "2", "3"], core: true, effect: "infernalSpines" },
];

describe("RunSession", () => {
    it("Uczta nie dodaje osłony po śmiertelnym rozliczeniu walki", () => {
        const session = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650, initialUpgradeRanks: { "devouring-maw": 1 } });
        session.applyGateUpgrade("soul_furnace");
        session.synchronizeSynergies();
        expect(session.synergies.has("bastion-feast")).toBe(true);
        const synergySnapshot = session.getSnapshot().synergies!;
        expect(synergySnapshot).toEqual([expect.objectContaining({ id: "bastion-feast", conditionsMet: 0 })]);
        expect(Object.isFrozen(synergySnapshot)).toBe(true);
        expect(Object.isFrozen(synergySnapshot[0])).toBe(true);
        session.resolveCombatOutcome({ gate: 650 }, false);
        expect(session.addBastionWard()).toBe(0);
        expect(session.getSnapshot().gateFortifications.soulWardHp).toBe(0);
        expect(session.getResult()?.reason).toBe("gate-destroyed");
    });

    it("przy remisie chroni ostatnio wybraną bazową ścieżkę", () => {
        const session = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: { "test-gluttony": 1 },
        }, 4600, leadingPathDefinitions);
        session.collectSouls(300);

        expect(session.chooseUpgrade("test-abyss")).toBe(true);
        expect(session.getUpgradeOffer()[0]?.path).toBe("abyss");
    });

    it("bez historii rozstrzyga remis deterministycznie streamem ofert", () => {
        const createTiedOffer = (seed: number): readonly string[] => {
            const session = new RunSession({
                leviathanMaxHp: 420,
                gateMaxHp: 650,
                initialUpgradeRanks: { "test-gluttony": 1, "test-abyss": 1 },
            }, seed, leadingPathDefinitions, seed);
            session.collectSouls(158);
            return session.getUpgradeOffer().map(({ id }) => id);
        };

        expect(createTiedOffer(4610)).toEqual(createTiedOffer(4610));
        expect(new Set([1, 10_000].map((seed) => createTiedOffer(seed)[0]))).toEqual(
            new Set(["test-gluttony", "test-abyss"]),
        );
    });

    it("wybór hybrydy nie zastępuje historii bazowej ścieżki", () => {
        const hybridDefinitions: readonly UpgradeDefinition[] = [
            ...leadingPathDefinitions.slice(0, 2),
            {
                id: "test-hybrid",
                name: "Test Hybrid",
                path: "gluttony",
                maxRank: 1,
                descriptions: ["1"],
                requiredPathPoints: {},
                effect: "feedingTentacles",
            },
        ];
        const session = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: { "test-gluttony": 1 },
        }, 4620, hybridDefinitions);
        session.collectSouls(500);

        expect(session.chooseUpgrade("test-abyss")).toBe(true);
        expect(session.chooseUpgrade("test-hybrid")).toBe(true);
        expect(session.getUpgradeOffer()[0]?.path).toBe("abyss");
    });

    it("odtwarza cztery Gate Drafty i przyjmuje wyłącznie kartę z bieżącej oferty", () => {
        const first = new RunSession(undefined, 4500);
        const replay = new RunSession(undefined, 4500);
        const firstOffers: string[][] = [];
        const replayOffers: string[][] = [];

        for (let draft = 0; draft < 4; draft += 1) {
            expect(first.prepareGateDraft()).toBe(true);
            expect(replay.prepareGateDraft()).toBe(true);
            const firstOffer = first.getGateDraftOffer();
            const replayOffer = replay.getGateDraftOffer();
            firstOffers.push(firstOffer.map(({ id }) => id));
            replayOffers.push(replayOffer.map(({ id }) => id));

            const outsideOffer = ["hellfire_moat", "infernal_artillery", "chains_of_damnation",
                "soul_furnace", "flames_of_retaliation", "infernal_pulse", "demonic_battlements",
                "maw_beneath_gate", "brand_of_ruin"].find((id) => !firstOffer.some((card) => card.id === id));
            expect(first.chooseGateUpgrade(outsideOffer!)).toBe(false);
            expect(first.prepareGateDraft()).toBe(false);
            expect(first.chooseGateUpgrade(firstOffer[0]!.id)).toBe(true);
            expect(replay.chooseGateUpgrade(replayOffer[0]!.id)).toBe(true);
            expect(first.getGateDraftOffer()).toEqual([]);
        }

        expect(firstOffers).toEqual(replayOffers);
        expect(first.getSnapshot().gateFortifications.draftsCompleted).toBe(4);
        expect(first.prepareGateDraft()).toBe(false);
    });

    it("izoluje Gate Draft od zwykłych ofert w obu kierunkach", () => {
        const gateFirst = new RunSession(undefined, 4510);
        const gateControl = new RunSession(undefined, 4510);
        gateFirst.prepareGateDraft();
        gateFirst.collectSouls(65);
        gateControl.collectSouls(65);

        expect(gateFirst.getUpgradeOffer().map(({ id }) => id))
            .toEqual(gateControl.getUpgradeOffer().map(({ id }) => id));

        const offersFirst = new RunSession(undefined, 4520);
        const offersControl = new RunSession(undefined, 4520);
        offersFirst.collectSouls(65);
        offersFirst.chooseUpgrade(offersFirst.getUpgradeOffer()[0]!.id);
        offersFirst.prepareGateDraft();
        offersControl.prepareGateDraft();

        expect(offersFirst.getGateDraftOffer().map(({ id }) => id))
            .toEqual(offersControl.getGateDraftOffer().map(({ id }) => id));
    });
    it("udostępnia stan Gate Fortifications w snapshotcie i resetuje go w nowym runie", () => {
        const session = new RunSession();

        expect(session.applyGateUpgrade("hellfire_moat")).toBe(true);
        expect(session.applyGateUpgrade("hellfire_moat")).toBe(true);
        expect(session.ascendGateFortifications()).toBe(true);
        expect(session.getSnapshot().gateFortifications).toEqual({
            upgrades: { hellfire_moat: 2 },
            draftsCompleted: 2,
            ascended: true,
            ascendedAtMs: 0,
            soulWardHp: 0,
            soulWardMaxHp: 0,
            soulFurnaceHealing: 0,
            soulWardAbsorbed: 0,
        });

        const restarted = new RunSession();
        expect(restarted.getSnapshot().gateFortifications).toEqual({
            upgrades: {},
            draftsCompleted: 0,
            ascended: false,
            soulWardHp: 0,
            soulWardMaxHp: 0,
            soulFurnaceHealing: 0,
            soulWardAbsorbed: 0,
        });
    });

    it("leczy Wrota po legalnej śmierci bez zmiany Souls i nie dubluje masowego zgonu", () => {
        const session = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 });
        session.applyGateUpgrade("soul_furnace");
        session.damageGate(10);
        const soulsBefore = session.getSnapshot().souls;

        expect(session.recordSoulFurnaceDeath(1, 220)).toMatchObject({
            triggered: true,
            gateHp: 641.625,
            healed: 1.625,
        });
        expect(session.recordSoulFurnaceDeath(2, 0).triggered).toBe(false);
        expect(session.getSnapshot()).toMatchObject({ souls: soulsBefore, gateHp: 641.625 });

        session.advance(800);
        expect(session.recordSoulFurnaceDeath(3, 221).triggered).toBe(false);
        expect(session.recordSoulFurnaceDeath(4, 220).triggered).toBe(true);
        session.advance(800);
        expect(session.recordSoulFurnaceDeath(1, 0).triggered).toBe(false);
    });

    it("absorbuje Soul Ward przed HP Wrót, liczy statystyki i resetuje runtime w nowym runie", () => {
        const session = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 });
        session.applyGateUpgrade("soul_furnace");
        session.applyGateUpgrade("soul_furnace");
        session.applyGateUpgrade("soul_furnace");
        session.recordSoulFurnaceDeath(1, 0);

        expect(session.resolveCombatOutcome({ gate: 3 }, false)).toEqual({ gateDamageAccepted: true });
        expect(session.getSnapshot()).toMatchObject({
            gateHp: 650,
            gateFortifications: { soulWardHp: 0.25, soulWardMaxHp: 39, soulWardAbsorbed: 3 },
        });
        expect(session.damageGate(3)).toBe(true);
        expect(session.getSnapshot()).toMatchObject({
            gateHp: 647.25,
            gateFortifications: { soulWardHp: 0, soulWardAbsorbed: 3.25 },
        });
        expect(session.damageGate(0)).toBe(false);

        const restarted = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 });
        expect(restarted.getSnapshot().gateFortifications).toMatchObject({
            soulWardHp: 0,
            soulFurnaceHealing: 0,
            soulWardAbsorbed: 0,
        });
    });

    it("liczy decay Soul Ward tylko podczas aktywnej gry", () => {
        const session = new RunSession({ leviathanMaxHp: 420, gateMaxHp: 650 });
        session.applyGateUpgrade("soul_furnace");
        session.applyGateUpgrade("soul_furnace");
        session.applyGateUpgrade("soul_furnace");
        session.recordSoulFurnaceDeath(1, 0);
        session.setPaused(true);
        session.advance(10_000);
        expect(session.getSnapshot().gateFortifications.soulWardHp).toBe(3.25);

        session.setPaused(false);
        session.advance(4_000);
        expect(session.getSnapshot().gateFortifications.soulWardHp).toBe(3.25);
        session.advance(1_000);
        expect(session.getSnapshot().gateFortifications.soulWardHp).toBe(0);
    });

    it("blokuje zmiany Gate Fortifications po zakończeniu runu", () => {
        const session = new RunSession();
        session.defeatBoss();

        expect(session.applyGateUpgrade("brand_of_ruin")).toBe(false);
        expect(session.ascendGateFortifications()).toBe(false);
    });

    it("odpala Hell Reigns Supreme raz przy pierwszym maksimum 90% i zapisuje aktywny czas", () => {
        const session = new RunSession();
        session.applyGateUpgrade("hellfire_moat");
        session.advance(12_345);

        expect(session.updateCorruption(0.899, "active")).toBe(false);
        expect(session.getSnapshot().gateFortifications).toMatchObject({ ascended: false });
        expect(session.updateCorruption(0.9, "suppressed")).toBe(true);
        expect(session.getSnapshot().gateFortifications).toMatchObject({
            upgrades: { hellfire_moat: 1 },
            ascended: true,
            ascendedAtMs: 12_345,
        });

        session.setPaused(true);
        session.advance(2_600);
        expect(session.getSnapshot().activeTimeMs).toBe(12_345);
        session.setPaused(false);

        session.advance(1_000);
        expect(session.updateCorruption(0.2, "active")).toBe(false);
        expect(session.updateCorruption(1, "active")).toBe(false);
        expect(session.getSnapshot().gateFortifications.ascendedAtMs).toBe(12_345);
    });

    it("zachowuje Ascension dla późniejszego Gate Upgradu i resetuje je w nowym runie", () => {
        const session = new RunSession();
        expect(session.updateCorruption(0.9, "inactive")).toBe(true);
        expect(session.applyGateUpgrade("infernal_artillery")).toBe(true);
        expect(session.getSnapshot().gateFortifications).toMatchObject({
            upgrades: { infernal_artillery: 1 },
            ascended: true,
            ascendedAtMs: 0,
        });

        expect(new RunSession().getSnapshot().gateFortifications).toMatchObject({
            upgrades: {},
            ascended: false,
        });
    });

    it("zaczyna od trzech rdzeni i raportuje karty zalegalizowane przez pierwszy wybór", () => {
        const devour = new RunSession(undefined, 3301);
        devour.collectSouls(65);
        expect(devour.getUpgradeOffer().map((card) => card.id).sort()).toEqual([
            "devouring-maw",
            "grasp-of-the-abyss",
            "infernal-spines",
        ]);
        expect(devour.chooseUpgrade("devouring-maw")).toBe(true);
        expect([...devour.getLastUnlockedUpgradeNames()].sort()).toEqual([
            "Bottomless Stomach",
            "Feast of Flesh",
            "Ruptured Belly",
        ]);

        const spines = new RunSession(undefined, 3302);
        spines.collectSouls(65);
        expect(spines.chooseUpgrade("infernal-spines")).toBe(true);
        expect(spines.getLastUnlockedUpgradeNames()).toEqual([]);
    });

    it("po pierwszym Awakens nie gwarantuje już slotu prowadzącej ścieżki", () => {
        const offers = Array.from({ length: 64 }, (_, seed) => {
            const session = new RunSession({
                leviathanMaxHp: 420,
                gateMaxHp: 650,
                initialUpgradeRanks: { "devouring-maw": 3, "second-mouth": 1 },
            }, seed + 1);
            session.collectSouls(session.getSnapshot().soulsForNextLevel);
            return session.getUpgradeOffer();
        });

        expect(offers.some((offer) => offer.every((card) => card.path !== "gluttony"))).toBe(true);
    });

    it("ładuje kontrolowany preset buildu bez przekraczania rang i wylicza transformację", () => {
        const session = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: {
                "devouring-maw": 99,
                "feast-of-flesh": 3,
                "bottomless-stomach": 3,
                "ruptured-belly": 3,
                unknown: 3,
            },
        });

        expect(session.getSnapshot()).toMatchObject({
            gluttonyAwakened: true,
            firstAwakenedPath: "gluttony",
            level: 13,
            pathPoints: { gluttony: 12 },
        });
        expect(session.getUpgradeRank("devouring-maw")).toBe(3);
        expect(session.getUpgradeRank("unknown")).toBe(0);
    });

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

    it("wygrywa wyłącznie po śmierci Gabriela, bez zwycięstwa od samego czasu", () => {
        const session = new RunSession(undefined, 77);
        session.advance(1_000_000);

        expect(session.getResult()).toBeUndefined();
        session.defeatBoss();

        expect(session.getResult()).toMatchObject({ outcome: "won", reason: "gabriel-defeated", seed: 77 });
    });

    it("daje porażce pierwszeństwo przed śmiercią Gabriela w tej samej aktualizacji", () => {
        const leviathanLoss = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        const gateLoss = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });

        leviathanLoss.resolveCombatOutcome({ leviathan: 20 }, true);
        gateLoss.resolveCombatOutcome({ gate: 30 }, true);

        expect(leviathanLoss.getResult()).toMatchObject({ outcome: "lost", reason: "leviathan-destroyed" });
        expect(gateLoss.getResult()).toMatchObject({ outcome: "lost", reason: "gate-destroyed" });
    });

    it("finalizuje pokonanie Gabriela raz przed atomowym wynikiem i wlicza go do statystyk", () => {
        const session = new RunSession(undefined, 55);
        const finalizer = new GabrielDefeatFinalizer();
        const finalize = () => finalizer.finalize(() => session.recordEnemyDefeated());

        expect(finalize()).toBe(true);
        session.resolveCombatOutcome({}, true);
        expect(finalize()).toBe(false);

        expect(session.getResult()).toMatchObject({
            outcome: "won",
            enemiesDefeated: 1,
            stats: { enemiesDefeated: 1 },
        });
    });

    it("zwraca niezmienny, kompletny wynik z seedem, buildem, statystykami i HP", () => {
        const session = new RunSession(undefined, 123);
        session.collectSouls(65);
        session.chooseUpgrade(session.getUpgradeOffer()[0]!.id);
        session.recordEnemyDefeated();
        session.defeatBoss();

        const result = session.getResult()!;
        expect(result).toMatchObject({
            outcome: "won",
            seed: 123,
            build: { level: 2 },
            stats: { enemiesDefeated: 1, devouredEnemies: 0 },
            hp: { leviathan: { current: 420, max: 420 }, gate: { current: 650, max: 650 } },
        });
        expect(result.build.upgrades).toHaveLength(1);
        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.build)).toBe(true);
        expect(Object.isFrozen(result.build.upgrades)).toBe(true);
        expect(Object.isFrozen(result.hp.leviathan)).toBe(true);
    });

    it("utrwala w wyniku dane potrzebne do odtworzenia końcowej anatomii", () => {
        const session = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: {
                "devouring-maw": 1,
                "feast-of-flesh": 1,
                "bottomless-stomach": 1,
                "ruptured-belly": 1,
            },
        }, 123);
        session.activateAwakensVariant("second-heart");
        session.defeatBoss();

        const result = session.getResult()!;
        expect(result.build).toMatchObject({
            firstAwakenedPath: "gluttony",
            awakenedPaths: ["gluttony"],
            activeAwakensVariant: "second-heart",
        });
        expect(Object.isFrozen(result.build.awakenedPaths)).toBe(true);
    });

    it("dołącza do wyniku niezmienny, bezstratny bilans Souls", () => {
        const session = new RunSession(undefined, 123);
        session.defeatBoss();

        const result = attachRunSoulSummary(session.getResult()!, {
            produced: 120,
            collected: 95,
            remaining: 25,
            lost: 0,
        });

        expect(result.souls).toEqual({ produced: 120, collected: 95, remaining: 25, lost: 0 });
        expect(result.souls!.produced).toBe(result.souls!.collected + result.souls!.remaining);
        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.souls)).toBe(true);
    });

    it("nie przyjmuje obrażeń ani zdarzeń po zakończeniu", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        session.damageGate(30);
        session.damageLeviathan(20);
        session.recordEnemyDefeated();

        expect(session.getSnapshot()).toMatchObject({ leviathanHp: 20, gateHp: 0, enemiesDefeated: 0 });
    });

    it("brama końca aktualizacji blokuje Souls, spawny, zmianę fazy i zdarzenia bossa w kończącym ticku", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        const emitted: string[] = [];
        session.resolveCombatOutcome({ leviathan: 20 }, true);

        if (!hasRunEnded(session.getResult())) {
            session.collectSouls(40);
            session.advance(180_000);
            emitted.push("spawn", "phase", "boss");
        }

        expect(emitted).toEqual([]);
        expect(session.getSnapshot()).toMatchObject({ phase: "lost", souls: 0, activeTimeMs: 0 });
    });

    it("nowy run ma świeży stan bez czasu, obrażeń i wyniku poprzedniej sesji", () => {
        const first = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        first.advance(5000);
        first.recordEnemyDefeated();
        first.updateCorruption(0.42, "active");
        first.damageLeviathan(20);

        const restarted = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });

        expect(restarted.runId).not.toBe(first.runId);
        expect(restarted.getSnapshot()).toMatchObject({
            phase: "playing",
            activeTimeMs: 0,
            leviathanHp: 20,
            gateHp: 30,
            enemiesDefeated: 0,
            corruption: {
                currentCoverage: 0,
                maximumCoverage: 0,
                stage: "stain",
                bonusState: "inactive",
            },
        });
        expect(first.getResult()?.corruption).toEqual({
            finalCoverage: 0.42,
            maximumCoverage: 0.42,
            highestStage: "infernal-growth",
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

    it("zmienia fazę krucjaty wyłącznie po trzech minutach aktywnej gry", () => {
        const session = new RunSession();
        session.advance(179_000);
        session.setPaused(true);
        session.advance(60_000);

        expect(session.getSnapshot()).toMatchObject({
            activeTimeMs: 179_000,
            crusadePhaseName: "The First Crusade",
        });

        session.setPaused(false);
        session.advance(1_000);

        expect(session.getSnapshot()).toMatchObject({
            activeTimeMs: 180_000,
            crusadePhaseName: "The Consecrated Host",
        });
    });

    it("dwa typowe dropy Souls uruchamiają pierwszy level-up i zatrzymują timer", () => {
        const session = new RunSession(undefined, 21);
        session.advance(20_000);
        session.collectSouls(32);
        session.collectSouls(33);
        session.advance(40_000);

        expect(session.getSnapshot()).toMatchObject({ phase: "levelUp", level: 2, activeTimeMs: 20_000 });
        expect(session.getUpgradeOffer()).toHaveLength(3);
    });

    it("kolejkuje nadmiar Souls jako osobne wybory", () => {
        const session = new RunSession(undefined, 12);
        session.collectSouls(160);
        const firstOffer = session.getUpgradeOffer();

        expect(session.getSnapshot()).toMatchObject({ pendingLevelUps: 2, level: 3, phase: "levelUp" });
        expect(session.chooseUpgrade(firstOffer[0]!.id)).toBe(true);
        expect(session.getSnapshot()).toMatchObject({ pendingLevelUps: 1, phase: "levelUp" });
        expect(session.getUpgradeOffer()).not.toBe(firstOffer);
        expect(session.chooseUpgrade(session.getUpgradeOffer()[0]!.id)).toBe(true);
        expect(session.getSnapshot()).toMatchObject({ pendingLevelUps: 0, phase: "playing" });
    });

    it("używa progów 65, 93 i 121 oraz zachowuje nadmiar Souls", () => {
        const session = new RunSession(undefined, 12);

        session.collectSouls(197);

        expect(session.getSnapshot()).toMatchObject({
            level: 3,
            pendingLevelUps: 2,
            souls: 39,
            soulsForNextLevel: 121,
        });
    });

    it("odtwarza oferty dla tego samego seeda i nalicza rangi", () => {
        const first = new RunSession(undefined, 99);
        const second = new RunSession(undefined, 99);
        first.collectSouls(65);
        second.collectSouls(65);

        expect(first.getUpgradeOffer().map((card) => card.id)).toEqual(second.getUpgradeOffer().map((card) => card.id));
        const chosen = first.getUpgradeOffer()[0]!;
        first.chooseUpgrade(chosen.id);
        expect(first.getUpgradeRank(chosen.id)).toBe(1);
    });

    it("automatycznie wraca do gry przy pustej puli", () => {
        const definition = [{
            id: "single",
            name: "Single",
            path: "gluttony" as const,
            maxRank: 1,
            descriptions: ["Test"],
            effect: "future" as const,
        }];
        const session = new RunSession(undefined, 1, definition);
        session.collectSouls(65);
        session.chooseUpgrade("single");
        session.collectSouls(93);

        expect(session.getSnapshot()).toMatchObject({ phase: "playing", pendingLevelUps: 0 });
        expect(session.getUpgradeOffer()).toEqual([]);
    });

    it("leczy za pożarcie bez przekraczania maksymalnego HP", () => {
        const session = new RunSession(undefined, 1, singleGluttonyUpgrade("feast-of-flesh", "feast"));
        session.collectSouls(65);
        session.chooseUpgrade("feast-of-flesh");
        session.damageLeviathan(100);

        const reward = session.recordDevourBatch({ source: "devour", victims: [
            { targetId: 1, targetClass: "regular" },
            { targetId: 2, targetClass: "regular" },
            { targetId: 3, targetClass: "regular" },
        ] });

        expect(reward.healed).toBe(30);
        expect(session.getSnapshot()).toMatchObject({ leviathanHp: 350, leviathanMaxHp: 420 });
    });

    it("Bottomless Stomach co sześć ofiar zwiększa max HP i zachowuje proporcję HP", () => {
        const session = new RunSession(undefined, 1, singleGluttonyUpgrade("bottomless-stomach", "maxHp"));
        session.collectSouls(65);
        session.chooseUpgrade("bottomless-stomach");
        session.damageLeviathan(210);
        const reward = session.recordDevourBatch({ source: "devour", victims: [
            { targetId: 1, targetClass: "regular" },
            { targetId: 2, targetClass: "regular" },
            { targetId: 3, targetClass: "regular" },
            { targetId: 4, targetClass: "regular" },
            { targetId: 5, targetClass: "regular" },
            { targetId: 6, targetClass: "regular" },
        ] });

        expect(reward.maxHpGained).toBe(16);
        expect(session.getSnapshot()).toMatchObject({
            leviathanHp: 218,
            leviathanMaxHp: 436,
            bottomlessDevoursTowardNext: 0,
            bottomlessBonusMaxHp: 16,
            bottomlessBonusCap: 120,
        });
    });

    it("Bottomless Stomach respektuje cap rangi, a awans nie nalicza bonusu wstecz", () => {
        const definitions = singleGluttonyUpgrade("bottomless-stomach", "maxHp");
        const session = new RunSession({
            leviathanMaxHp: 420,
            gateMaxHp: 650,
            initialUpgradeRanks: { "bottomless-stomach": 1 },
        }, 1, definitions);
        session.damageLeviathan(210);
        session.recordDevourBatch({ source: "devour", victims: Array.from({ length: 60 }, (_, index) => ({
            targetId: index + 1,
            targetClass: "regular" as const,
        })) });

        expect(session.getSnapshot()).toMatchObject({
            leviathanHp: 270,
            leviathanMaxHp: 540,
            bottomlessBonusMaxHp: 120,
            bottomlessBonusCap: 120,
        });

        session.collectSouls(1_000);
        expect(session.chooseUpgrade("bottomless-stomach")).toBe(true);
        expect(session.getSnapshot()).toMatchObject({
            leviathanHp: 270,
            leviathanMaxHp: 540,
            bottomlessBonusMaxHp: 120,
            bottomlessBonusCap: 210,
        });
    });

    it("przyspieszony seedowany build osiąga progi 4 i 10 oraz nie blokuje dalszych kart", () => {
        const first = new RunSession(undefined, 404, gluttonyUpgrades);
        const second = new RunSession(undefined, 404, gluttonyUpgrades);
        first.collectSouls(3000);
        second.collectSouls(3000);
        const firstChoices: string[] = [];
        const secondChoices: string[] = [];

        for (let index = 0; index < 11; index += 1) {
            const firstChoice = first.getUpgradeOffer()[0]!.id;
            const secondChoice = second.getUpgradeOffer()[0]!.id;
            firstChoices.push(firstChoice);
            secondChoices.push(secondChoice);
            first.chooseUpgrade(firstChoice);
            second.chooseUpgrade(secondChoice);
            if (index === 3) {
                expect(first.getSnapshot()).toMatchObject({ gluttonyAwakened: true, pathPoints: { gluttony: 4 } });
            }
        }

        expect(firstChoices).toEqual(secondChoices);
        expect(first.getSnapshot()).toMatchObject({
            pathPoints: { gluttony: 11 },
            ascendantPath: "gluttony",
            phase: "levelUp",
        });
        expect(first.getSnapshot().pendingLevelUps).toBeGreaterThan(0);
        expect(first.tryClaimAscendant("abyss")).toBe(false);
        expect(first.getUpgradeOffer().length).toBeGreaterThan(0);
    });

    it("odblokowuje działający capstone przy 10 punktach po uruchomieniu rdzenia Devouring Maw", () => {
        const session = new RunSession(undefined, 818, gluttonyUpgrades);
        session.collectSouls(3000);

        for (let point = 0; point < 10; point += 1) {
            const choice = session.getUpgradeOffer()[0];
            expect(choice).toBeDefined();
            session.chooseUpgrade(choice!.id);
        }

        const snapshot = session.getSnapshot();
        expect(snapshot).toMatchObject({
            pathPoints: { gluttony: 10 },
            ascendantPath: "gluttony",
        });
        expect(session.getUpgradeRank("devouring-maw")).toBeGreaterThan(0);
        expect(getDevourAttackMode(session.getUpgradeRank("devouring-maw"), snapshot.ascendantPath === "gluttony", 1))
            .not.toBe("none");
    });

    it("przyspieszony seedowany run Abyss osiąga Awakens i Beneath All Things", () => {
        const first = new RunSession(undefined, 606, abyssUpgrades);
        const second = new RunSession(undefined, 606, abyssUpgrades);
        first.collectSouls(3000);
        second.collectSouls(3000);
        const firstChoices: string[] = [];
        const secondChoices: string[] = [];

        for (let point = 0; point < 11; point += 1) {
            const firstChoice = first.getUpgradeOffer()[0]!.id;
            const secondChoice = second.getUpgradeOffer()[0]!.id;
            firstChoices.push(firstChoice);
            secondChoices.push(secondChoice);
            first.chooseUpgrade(firstChoice);
            second.chooseUpgrade(secondChoice);
            if (point === 3) {
                expect(first.getSnapshot()).toMatchObject({ abyssAwakened: true, pathPoints: { abyss: 4 } });
            }
        }

        expect(firstChoices).toEqual(secondChoices);
        expect(first.getSnapshot()).toMatchObject({
            abyssAwakened: true,
            pathPoints: { abyss: 11 },
            ascendantPath: "abyss",
            phase: "levelUp",
        });
        expect(first.getUpgradeOffer().length).toBeGreaterThan(0);
    });

    it("utrzymuje jednego globalnego Ascendant i nie blokuje późniejszych kart", () => {
        const definitions: readonly UpgradeDefinition[] = [
            {
                id: "gluttony-test",
                name: "Gluttony",
                path: "gluttony",
                maxRank: 10,
                descriptions: ["test"],
                effect: "future",
            },
            {
                id: "abyss-test",
                name: "Abyss",
                path: "abyss",
                maxRank: 10,
                descriptions: ["test"],
                effect: "future",
            },
            {
                id: "abyss-late-card",
                name: "Abyss Late Card",
                path: "abyss",
                maxRank: 1,
                descriptions: ["test"],
                effect: "future",
            },
        ];
        const session = new RunSession(undefined, 77, definitions);
        session.collectSouls(10_000);

        for (let rank = 0; rank < 10; rank += 1) {
            expect(session.chooseUpgrade("gluttony-test")).toBe(true);
        }
        for (let rank = 0; rank < 10; rank += 1) {
            expect(session.chooseUpgrade("abyss-test")).toBe(true);
        }
        expect(session.chooseUpgrade("abyss-late-card")).toBe(true);

        expect(session.getSnapshot()).toMatchObject({
            gluttonyAwakened: true,
            abyssAwakened: true,
            ascendantPath: "gluttony",
            upgradeRanks: { "abyss-late-card": 1 },
        });
        expect(session.tryClaimAscendant("abyss")).toBe(false);
    });

    it("przyspieszony seedowany run Hellspawn osiąga Awakens i Father of Vermin", () => {
        const first = new RunSession(undefined, 707, hellspawnUpgrades);
        const second = new RunSession(undefined, 707, hellspawnUpgrades);
        first.collectSouls(3000);
        second.collectSouls(3000);
        const firstChoices: string[] = [];
        const secondChoices: string[] = [];

        for (let point = 0; point < 11; point += 1) {
            const firstChoice = first.getUpgradeOffer()[0]!.id;
            const secondChoice = second.getUpgradeOffer()[0]!.id;
            firstChoices.push(firstChoice);
            secondChoices.push(secondChoice);
            first.chooseUpgrade(firstChoice);
            second.chooseUpgrade(secondChoice);
            if (point === 3) {
                expect(first.getSnapshot()).toMatchObject({ hellspawnAwakened: true, pathPoints: { hellspawn: 4 } });
            }
        }

        expect(firstChoices).toEqual(secondChoices);
        expect(first.getSnapshot()).toMatchObject({
            hellspawnAwakened: true,
            pathPoints: { hellspawn: 11 },
            ascendantPath: "hellspawn",
            phase: "levelUp",
        });
        expect(first.getUpgradeOffer().length).toBeGreaterThan(0);
    });

    it.each([
        ["feeding-tentacles", ["gluttony", "abyss"], 811],
        ["brood-feast", ["gluttony", "hellspawn"], 812],
        ["tentacled-brood", ["abyss", "hellspawn"], 813],
    ] as const)("przyspieszony seedowany run odblokowuje %s i oferuje ją najpóźniej w trzecim level-upie",
        (hybridId, requiredPaths, seed) => {
            const first = runHybridScenario(hybridId, requiredPaths, seed);
            const second = runHybridScenario(hybridId, requiredPaths, seed);

            expect(first.choices).toEqual(second.choices);
            expect(first.offerNumber).toBeGreaterThanOrEqual(1);
            expect(first.offerNumber).toBeLessThanOrEqual(3);
            expect(first.pathPointsAfterChoice).toEqual(first.pathPointsBeforeChoice);
            expect(first.rank).toBe(1);
        });

    it("zachowuje kolejkę level-upów podczas jednorazowego wyboru Corruption", () => {
        const session = new RunSession(undefined, 920);
        session.collectSouls(160);
        const firstOffer = session.getUpgradeOffer();
        session.updateCorruption(0.05, "active");

        expect(session.getSnapshot()).toMatchObject({
            phase: "levelUp",
            pendingLevelUps: 2,
            corruption: { pendingChoice: true, stage: "blood-soil" },
        });
        expect(session.chooseUpgrade(firstOffer[0]!.id)).toBe(true);
        expect(session.getSnapshot()).toMatchObject({ pendingLevelUps: 1, corruption: { pendingChoice: true } });
        expect(session.chooseCorruptionSpecialization("crimson-dominion")).toBe(true);
        expect(session.chooseCorruptionSpecialization("infernal-brood")).toBe(false);
        expect(session.getSnapshot()).toMatchObject({
            phase: "levelUp",
            pendingLevelUps: 1,
            corruption: { pendingChoice: false, specialization: "crimson-dominion" },
        });
        expect(session.getUpgradeOffer()).toHaveLength(3);
    });

    it("Crimson leczy według maksymalnego HP, ale nie po końcu runu ani w Exorcism", () => {
        const session = new RunSession({ leviathanMaxHp: 500, gateMaxHp: 30 });
        session.damageLeviathan(100);
        session.updateCorruption(0.05, "active");
        session.chooseCorruptionSpecialization("crimson-dominion");
        expect(session.applyCrimsonRegeneration(2_000)).toBe(3);

        session.updateCorruption(0.05, "suppressed");
        expect(session.applyCrimsonRegeneration(2500)).toBe(0);
        session.damageGate(30);
        expect(session.applyCrimsonRegeneration(2500)).toBe(0);
        expect(session.chooseCorruptionSpecialization("abyssal-dominion")).toBe(false);
    });

    it("Crimson przy 40% redukuje obrażenia Lewiatana, ale nie Wrót", () => {
        const session = new RunSession({ leviathanMaxHp: 400, gateMaxHp: 600 }, 12);
        session.updateCorruption(0.05, "active");
        expect(session.chooseCorruptionSpecialization("crimson-dominion")).toBe(true);
        session.updateCorruption(0.4, "active");

        session.resolveCombatOutcome({ leviathan: 100, gate: 100 }, false);
        expect(session.getSnapshot()).toMatchObject({ leviathanHp: 312, gateHp: 500 });

        session.updateCorruption(0.4, "suppressed");
        session.resolveCombatOutcome({ leviathan: 100, gate: 100 }, false);
        expect(session.getSnapshot()).toMatchObject({ leviathanHp: 212, gateHp: 400 });
    });

    it("Hell Claims All nie kończy runu, zachowuje moce po czyszczeniu i zapisuje maksimum", () => {
        const session = new RunSession({ leviathanMaxHp: 500, gateMaxHp: 600 }, 27);
        session.damageLeviathan(100);
        session.updateCorruption(0.7, "inactive");
        expect(session.chooseCorruptionSpecialization("crimson-dominion")).toBe(true);
        expect(session.getResult()).toBeUndefined();
        expect(session.getSnapshot().corruption.bonusState).toBe("active");
        expect(session.applyCrimsonRegeneration(1_000)).toBe(2.5);

        session.resolveCombatOutcome({ leviathan: 100, gate: 100 }, false);
        expect(session.getSnapshot()).toMatchObject({ leviathanHp: 324.5, gateHp: 500 });
        session.updateCorruption(0.25, "inactive");
        expect(session.getSnapshot().corruption).toMatchObject({
            currentCoverage: 0.25,
            maximumCoverage: 0.7,
            stage: "hell-claims-all",
            bonusState: "active",
        });

        session.updateCorruption(0.9, "inactive");
        expect(session.getResult()).toBeUndefined();
        session.damageGate(500);
        expect(session.getResult()?.corruption).toEqual({
            finalCoverage: 0.9,
            maximumCoverage: 0.9,
            highestStage: "hell-claims-all",
            specialization: "crimson-dominion",
        });
    });

    it("zapisuje specjalizację i etap Blood Soil w wyniku runu", () => {
        const session = new RunSession({ leviathanMaxHp: 20, gateMaxHp: 30 });
        session.updateCorruption(0.05, "active");
        session.chooseCorruptionSpecialization("infernal-brood");
        session.damageGate(30);

        expect(session.getResult()?.corruption).toEqual({
            finalCoverage: 0.05,
            maximumCoverage: 0.05,
            highestStage: "blood-soil",
            specialization: "infernal-brood",
        });
    });
});

function runHybridScenario(
    hybridId: string,
    requiredPaths: readonly ["gluttony" | "abyss" | "hellspawn", "gluttony" | "abyss" | "hellspawn"],
    seed: number,
): {
    readonly choices: readonly string[];
    readonly offerNumber: number;
    readonly pathPointsBeforeChoice: RunSession["getSnapshot"] extends () => infer Snapshot
        ? Snapshot extends { pathPoints: infer Points } ? Points : never : never;
    readonly pathPointsAfterChoice: RunSession["getSnapshot"] extends () => infer Snapshot
        ? Snapshot extends { pathPoints: infer Points } ? Points : never : never;
    readonly rank: number;
} {
    const session = new RunSession(undefined, seed, availableUpgrades);
    session.collectSouls(20_000);
    const choices: string[] = [];
    let eligibleOfferNumber = 0;
    let pathPointsBeforeChoice = session.getSnapshot().pathPoints;

    for (let choiceIndex = 0; choiceIndex < 45 && session.getUpgradeRank(hybridId) === 0; choiceIndex += 1) {
        const snapshot = session.getSnapshot();
        const eligible = requiredPaths.every((path) => snapshot.pathPoints[path] >= 3);
        if (eligible) {
            eligibleOfferNumber += 1;
        }
        const offer = session.getUpgradeOffer();
        const hybrid = offer.find((card) => card.id === hybridId);
        if (hybrid !== undefined) {
            pathPointsBeforeChoice = snapshot.pathPoints;
            choices.push(hybrid.id);
            session.chooseUpgrade(hybrid.id);
            break;
        }
        const neededPath = requiredPaths.find((path) => snapshot.pathPoints[path] < 3);
        const selected = offer.find((card) => card.requiredPathPoints === undefined && card.path === neededPath)
            ?? offer.find((card) => card.requiredPathPoints === undefined)
            ?? offer[0];
        expect(selected).toBeDefined();
        choices.push(selected!.id);
        session.chooseUpgrade(selected!.id);
    }

    return {
        choices,
        offerNumber: eligibleOfferNumber,
        pathPointsBeforeChoice,
        pathPointsAfterChoice: session.getSnapshot().pathPoints,
        rank: session.getUpgradeRank(hybridId),
    };
}
