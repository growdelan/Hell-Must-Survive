import { hellRootsMeasurements } from "../hellRoots/HellRootsDiagnostics";
import type Phaser from "phaser";
import { getHellRootsTelemetry, hellRootsTester, setHellRootsContext } from "../hellRoots/HellRootsBrowser";
import { hellRootsOff, type HellRootsMode } from "../hellRoots/HellRootsContext";
import { translateText } from "../i18n/Language";

export function mountHellRootsHarness(game: Phaser.Game): () => void {
    const launch = document.createElement("button"); launch.textContent = "Test Żywego Piekła";
    launch.className = "hell-roots-launch";
    const panel = document.createElement("section"); panel.className = "hell-roots-harness"; panel.hidden = true;
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-label", "Test Żywego Piekła");
    const title = document.createElement("h2"); title.textContent = "Test Żywego Piekła";
    const notice = document.createElement("p"); notice.textContent = "Dane pozostają tylko w pamięci. Eksportuj sesję przed zamknięciem strony.";
    const result = document.createElement("p"); result.setAttribute("role", "status");
    const fields = document.createElement("div"); fields.className = "hell-roots-fields";
    const field = (label: string, node: HTMLElement): void => {
        const wrapper = document.createElement("label"); wrapper.append(document.createTextNode(label), node); fields.append(wrapper);
    };
    const participant = document.createElement("input"); participant.value = hellRootsTester.participantId; participant.maxLength = 80;
    field("Pseudonim / próba techniczna", participant);
    const condition = document.createElement("select");
    for (const id of ["control", "projection", "network"]) { const option = document.createElement("option"); option.value = id; option.textContent = id; condition.append(option); }
    condition.value = "network"; field("Wariant", condition);
    const seed = document.createElement("select");
    for (const id of [41001, 41002]) { const option = document.createElement("option"); option.textContent = String(id); seed.append(option); }
    field("Seed", seed);
    const input = document.createElement("select");
    for (const id of ["keyboard", "touch", "gamepad", "mixed", "unobserved"]) { const option = document.createElement("option"); option.textContent = id; input.append(option); }
    input.value = "unobserved"; field("Sterowanie", input);
    const device = document.createElement("input"); device.maxLength = 120; field("Urządzenie (opcjonalnie)", device);
    const preparation = document.createElement("textarea"); preparation.maxLength = 2000; field("Celowe przygotowanie (puste = nieobserwowane)", preparation);
    const conscious = document.createElement("textarea"); conscious.maxLength = 2000; field("Świadome użycie (puste = nieobserwowane)", conscious);
    const preference = document.createElement("textarea"); preference.maxLength = 2000; field("Preferencja i uzasadnienie (opcjonalnie)", preference);
    const help = document.createElement("textarea"); help.maxLength = 2000; field("Pomoc / obserwacje", help);
    const output = document.createElement("textarea"); output.readOnly = true; output.hidden = true;
    output.setAttribute("aria-label", "Pełny JSON sesji"); output.rows = 12;
    const actions = document.createElement("div"); actions.className = "hell-roots-actions";
    const button = (label: string, action: () => void): HTMLButtonElement => {
        const node = document.createElement("button"); node.textContent = label; node.onclick = action; actions.append(node); return node;
    };
    const saveObservation = (): void => {
        getHellRootsTelemetry().observeModerator({ intentionalPreparation: preparation.value.trim() || null,
            consciousUse: conscious.value.trim() || null, preference: preference.value.trim() || null,
            help: help.value.trim() ? help.value.split("\n").filter(Boolean) : [] });
    };
    const hide = (): void => { saveObservation(); panel.hidden = true; game.events.emit("hell-roots-harness", false); launch.focus(); };
    const show = (reason?: string): void => {
        panel.hidden = false; output.hidden = true;
        game.events.emit("hell-roots-harness", true);
        const buffer = getHellRootsTelemetry();
        result.textContent = reason ? `${reason} • ${buffer.currentAttempt?.events.at(-1)?.activeTimeMs ?? 0} ms`
            : buffer.nearLimit ? translateText("Bufor blisko limitu — eksportuj przed kolejną próbą.") : "";
        const observation = buffer.currentAttempt?.observation;
        preparation.value = observation?.intentionalPreparation ?? ""; conscious.value = observation?.consciousUse ?? "";
        preference.value = observation?.preference ?? ""; help.value = observation?.help.join("\n") ?? "";
        participant.focus();
    };
    const start = (normal = false, control = false): void => {
        if (!normal && getHellRootsTelemetry().nearLimit) { result.textContent = translateText("Bufor blisko limitu — eksportuj przed kolejną próbą."); return; }
        if (!participant.value.trim()) { participant.focus(); return; }
        saveObservation(); hellRootsTester.participantId = participant.value.trim(); hellRootsTester.inputKind = input.value;
        hellRootsTester.deviceLabel = device.value.trim();
        setHellRootsContext(normal ? { mode: control ? "control" : "network", experiment: false } : { mode: condition.value as HellRootsMode, experiment: true, seed: Number(seed.value) as 41001 | 41002 });
        hide();
        for (const scene of game.scene.getScenes(true)) game.scene.stop(scene.scene.key);
        game.scene.start("RunScene"); game.scene.start("HudScene");
    };
    button("Start / restart próby", () => start());
    button("Normalny run V1", () => start(true));
    if (import.meta.env.DEV) button("Kontrola V1 (pomiar)", () => start(true, true));
    button("Zapisz obserwację", () => { saveObservation(); result.textContent = translateText("Obserwacja zapisana w pamięci sesji."); });
    const fullJson = (): string => { saveObservation(); const json = getHellRootsTelemetry().serialize(); output.value = json; output.hidden = false; return json; };
    button("Eksport sesji", () => {
        const json = fullJson();
        try {
            const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
            const anchor = document.createElement("a"); anchor.href = url;
            anchor.download = `hms-hell-roots-e0-${participant.value.replace(/[^a-zA-Z0-9_-]/g, "_")}-${getHellRootsTelemetry().sessionId}.json`;
            anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch { result.textContent = translateText("Skopiuj pełny JSON z pola poniżej."); }
    });
    button("Eksport pomiarów technicznych", () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify({ measurements: hellRootsMeasurements,
            viewport: { width: innerWidth, height: innerHeight },
            current: { dom: document.querySelectorAll("*").length, rootsHud: document.querySelectorAll(".hell-roots-hud").length,
                canvases: document.querySelectorAll("canvas").length, scenes: game.scene.getScenes(true).map(scene => scene.scene.key) },
            memory: "unobserved" }, null, 2)], { type: "application/json" }));
        const anchor = document.createElement("a"); anchor.href = url; anchor.download = "hell-roots-measurements.json"; anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    button("Pokaż pełny JSON / kopia", () => { fullJson(); output.focus(); output.select(); });
    button("Zamknij", hide);
    button("Zwykła gra (off)", () => {
        hide(); setHellRootsContext(hellRootsOff);
        for (const scene of game.scene.getScenes(true)) game.scene.stop(scene.scene.key);
        game.scene.start("StartScene");
    });
    panel.append(title, notice, result, fields, actions, output);
    document.body.append(launch, panel); launch.onclick = () => show();
    panel.addEventListener("keydown", event => {
        event.stopPropagation();
        if (event.key === "Escape") { event.preventDefault(); hide(); }
        if (event.key === "Tab") {
            const nodes = [...panel.querySelectorAll<HTMLElement>("input,select,textarea:not([hidden]),button")];
            const index = nodes.indexOf(document.activeElement as HTMLElement);
            if (event.shiftKey && index <= 0 || !event.shiftKey && index === nodes.length - 1) {
                event.preventDefault(); nodes[event.shiftKey ? nodes.length-1 : 0]?.focus();
            }
        }
    });
    game.events.on("hell-roots-ended", show);
    return () => { game.events.off("hell-roots-ended", show); launch.remove(); panel.remove(); };
}
