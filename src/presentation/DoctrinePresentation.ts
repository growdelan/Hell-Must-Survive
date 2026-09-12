import { translateText } from "../i18n/Language";
import { doctrineEmblems } from "./DoctrineEmblems";
import { doctrines, type DoctrineConfig } from "../crusade/CrusadeDoctrines";
import type { ManeuverSummary } from "../crusade/DoctrineManeuvers";

const directions = { top: "↑ PÓŁNOC", right: "→ WSCHÓD", bottom: "↓ POŁUDNIE", left: "← ZACHÓD" };
export class DoctrinePresentation {
    private readonly root = document.createElement("aside");
    private readonly detail = document.createElement("div");
    public constructor(parent: HTMLElement, private readonly config: DoctrineConfig, private readonly warning?: string) {
        this.root.className = "doctrine-hud";
        const name = doctrines[this.config.id].name;
        const emblem = document.createElement("img");
        emblem.className = "doctrine-hud__emblem";
        emblem.src = doctrineEmblems[this.config.id];
        emblem.alt = name;
        emblem.width = 56;
        emblem.height = 56;
        this.detail.className = "doctrine-hud__detail";
        this.detail.setAttribute("aria-live", "polite");
        this.detail.hidden = true;
        this.root.append(emblem, this.detail);
        parent.append(this.root);
    }
    public render(now: number, summaries: readonly Readonly<ManeuverSummary>[]): void {
        const active = summaries.find(item => item.state === "announced" || item.state === "waiting")
            ?? summaries.find(item => item.resolvedAtMs !== undefined && now - item.resolvedAtMs < 3_000);
        const detail = active?.state === "waiting" ? "NATARCIE WSTRZYMANE · TRWA WYDARZENIE" : active?.state === "announced"
            ? `${directions[active.edge]} · ${now < active.executeAtMs ? `NATARCIE ZA ${Math.ceil((active.executeAtMs - now) / 1_000)} s` : active.reason === "core-role-active" ? "POKONAJ POPRZEDNIĄ GRUPĘ" : "NATARCIE GOTOWE"}`
            : active?.state === "released" ? `${directions[active.edge]} · NATARCIE (${active.releasedRoles?.length ?? 0})`
                : active?.state === "skipped" ? "NATARCIE ODWOŁANE" : "";
        this.root.dataset.state = active?.state ?? "idle";
        const text = [detail, this.warning].filter(Boolean).join("\n");
        this.detail.hidden = text.length === 0;
        if (this.detail.textContent !== translateText(text)) this.detail.textContent = text;
    }
    public setHidden(hidden: boolean): void { this.root.hidden = hidden; }
    public destroy(): void { this.root.remove(); }
}
