import { languagePreference, translateText } from "./Language";

const translatedAttributes = ["aria-label", "aria-description", "aria-valuetext", "title", "alt", "placeholder"];
interface SourceText { source: string; rendered: string }

export function localizeDom(root: HTMLElement): () => void {
    const sources = new WeakMap<Node, Map<string, SourceText>>();
    const documentTarget = root.ownerDocument;
    const apply = (node: Node, key: string, current: string, write: (value: string) => void): void => {
        let fields = sources.get(node);
        if (!fields) { fields = new Map(); sources.set(node, fields); }
        const previous = fields.get(key);
        const source = previous?.rendered === current ? previous.source : current;
        const rendered = translateText(source);
        fields.set(key, { source, rendered });
        if (rendered !== current) write(rendered);
    };
    const visit = (node: Node): void => {
        const element = node.nodeType === Node.ELEMENT_NODE ? node as Element : node.parentElement;
        if (element?.closest("script, style, [data-no-localize]")) return;
        if (node.nodeType === Node.TEXT_NODE) {
            apply(node, "text", node.nodeValue ?? "", value => { node.nodeValue = value; });
            return;
        }
        if (node.nodeType === Node.ELEMENT_NODE) {
            for (const attribute of translatedAttributes) {
                const value = element!.getAttribute(attribute);
                if (value !== null) apply(node, attribute, value, text => element!.setAttribute(attribute, text));
            }
        }
        for (const child of node.childNodes) visit(child);
    };
    const observer = new MutationObserver(records => {
        const changed = new Set<Node>();
        for (const record of records) {
            if (record.type === "childList") for (const node of record.addedNodes) changed.add(node);
            else changed.add(record.target);
        }
        for (const node of changed) if (root.contains(node)) visit(node);
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: translatedAttributes });
    const refresh = (): void => {
        documentTarget.documentElement.lang = languagePreference.get();
        visit(root);
    };
    refresh();
    const unsubscribe = languagePreference.subscribe(refresh);
    return () => { observer.disconnect(); unsubscribe(); };
}
