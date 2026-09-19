import { describe, expect, it } from "vitest";
import { HellRootsTelemetry, type HellRootsMetadata } from "../../src/hellRoots/HellRootsTelemetry";
import { analyzeHellRoots } from "./AnalyzeHellRoots";
const metadata: HellRootsMetadata = { schemaVersion: 1, experimentId: "hell-roots-e0", attemptId: "synthetic-1",
    participantId: "synthetic-test", sessionId: "synthetic", condition: "network", seed: 41001, fixtureRevision: "test-1",
    balanceRevision: "test-1", appVersion: "test", gitCommit: "synthetic", sourceDirty: true, sourceFingerprint: "synthetic",
    presetHash: "synthetic", inputKind: "synthetic", viewport: { width: 1280, height: 720 }, moderatorHelp: false };
function fixture() {
    const buffer = new HellRootsTelemetry("synthetic"); buffer.start(metadata);
    for (const [index, emitter] of (["gate", "organ", "organ", "gate"] as const).entries()) {
        buffer.cast(index * 100, index + 1, emitter, 1, false, 1);
        buffer.record("pulse_resolved", index * 100, { castId: index + 1, emitterId: emitter, hits: index === 2 ? 0 : 1,
            damage: index === 2 ? 0 : 10, kills: 0, knockedBack: 0 });
    }
    buffer.finish(500, "segment-complete", {}); return buffer.export();
}
describe("analyzer eksportu E0 — dane syntetyczne", () => {
    it("wiąże rzeczywiste skuteczne casty i pozostawia obserwacje unobserved", () => {
        const report = analyzeHellRoots(fixture());
        expect(report.valid).toBe(true); expect(report.attempts[0]!.included).toBe(true);
        expect(report.attempts[0]!.metrics).toMatchObject({ usefulSwitches: 2, casts: 4, hits: 3, damage: 30, intentionalPreparation: "unobserved" });
    });
    it("odrzuca brak końca, podwójny cast, lukę sekwencji i niezgodną atrybucję", () => {
        for (const mutate of [
            (data: ReturnType<typeof fixture>) => { data.attempts[0]!.events.pop(); },
            (data: ReturnType<typeof fixture>) => { data.attempts[0]!.events.splice(2, 0, data.attempts[0]!.events[1]!); },
            (data: ReturnType<typeof fixture>) => { data.attempts[0]!.events[2] = { ...data.attempts[0]!.events[2]!, data: { ...data.attempts[0]!.events[2]!.data, emitterId: "organ" } }; },
        ]) {
            const data = fixture(); mutate(data); expect(analyzeHellRoots(data).valid).toBe(false);
        }
    });
    it("rozdziela rewizje i seedy zamiast tworzyć jedną średnią", () => {
        const a = fixture(); const b = fixture().attempts[0]!;
        const copy = JSON.parse(JSON.stringify(b));
        copy.metadata.attemptId = "synthetic-2"; copy.metadata.fixtureRevision = "test-2";
        copy.events[0].data.attemptId = "synthetic-2";
        const report = analyzeHellRoots({ ...a, attempts: [...a.attempts, copy] });
        expect(report.valid).toBe(true); expect(report.attempts[0]!.group).not.toBe(report.attempts[1]!.group);
    });
    it("zachowuje niekompletne próby w raporcie i wyklucza je z porównań", () => {
        const data = fixture(); data.attempts[0]!.incompleteReasons.push("buffer-limit");
        const report = analyzeHellRoots(data);
        expect(report.valid).toBe(true); expect(report.attempts[0]!.included).toBe(false);
        expect(report.attempts[0]!.errors).toContain("buffer-limit");
    });
    it("raportuje błędny payload zamiast wywracać analizę podczas liczenia metryk", () => {
        const data = fixture();
        data.attempts[0]!.events[1] = { sequence: 2, activeTimeMs: 0, type: "network_state_changed",
            data: { from: null, to: null, reason: "invalid", gridRevision: 0, suppressionRevision: 0 } };
        expect(() => analyzeHellRoots(data)).not.toThrow();
        expect(analyzeHellRoots(data).valid).toBe(false);
    });

});
