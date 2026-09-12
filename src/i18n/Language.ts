import { english } from "./English";

export type Language = "en" | "pl";
export const languageStorageKey = "hell-must-survive.language.v1";
type LanguageStorage = Pick<Storage, "getItem" | "setItem">;

export class LanguagePreference {
    private language: Language = "en";
    private readonly listeners = new Set<() => void>();

    public constructor(private readonly storage?: LanguageStorage) {
        try {
            if (storage?.getItem(languageStorageKey) === "pl") this.language = "pl";
        } catch { /* Niedostępny storage nie blokuje gry. */ }
    }

    public get(): Language { return this.language; }

    public set(language: Language): boolean {
        this.language = language;
        let saved = false;
        try {
            this.storage?.setItem(languageStorageKey, language);
            saved = this.storage !== undefined;
        } catch { /* Wybór nadal działa w bieżącej sesji. */ }
        for (const listener of this.listeners) listener();
        return saved;
    }

    public subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }
}

function browserStorage(): Storage | undefined {
    try { return typeof window === "undefined" ? undefined : window.localStorage; } catch { return undefined; }
}

export const languagePreference = new LanguagePreference(browserStorage());

// Katalog obejmuje pełne zdania i fragmenty otaczające wartości dynamiczne.
// Tłumaczenie wyłącznie na granicy prezentacji zachowuje kanoniczne dane runu i replaya.
const normalizeWhitespace = (value: string): string => value.replace(/\s+/g, " ");
const phrases = new Map<string, string>();
for (const [source, target] of Object.entries(english)) {
    phrases.set(normalizeWhitespace(source), target);
    if (source.toUpperCase() !== source) phrases.set(normalizeWhitespace(source.toUpperCase()), target.toUpperCase());
}
const escapePattern = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${[...phrases.keys()].sort((a, b) => b.length - a.length)
    .map(value => value.split(" ").map(escapePattern).join("\\s+")).join("|")})(?![\\p{L}\\p{N}_])`, "gu");
const cache = new Map<string, string>();

export function translateText(source: string, language: Language = languagePreference.get()): string {
    if (language === "pl" || !source) return source;
    const known = cache.get(source);
    if (known !== undefined) return known;
    const translated = source.replace(pattern, match => phrases.get(normalizeWhitespace(match))!);
    if (cache.size >= 2048) cache.clear();
    cache.set(source, translated);
    return translated;
}
