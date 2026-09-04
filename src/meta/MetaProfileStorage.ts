import { createDefaultMetaProfile, decodeMetaProfile, encodeMetaProfile, type MetaProfileV1 } from "./MetaProfile";

export const metaProfileStorageKey = "hell-must-survive:meta-profile";

export interface MetaStorage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}

export interface MetaProfileLoadResult {
    readonly profile: MetaProfileV1;
    readonly persistent: boolean;
    readonly warnings: readonly string[];
}

export class MetaProfileStorage {
    public constructor(private readonly storage: MetaStorage | undefined) {}

    public load(): MetaProfileLoadResult {
        if (this.storage === undefined) {
            return {
                profile: createDefaultMetaProfile(),
                persistent: false,
                warnings: ["Trwały magazyn profilu jest niedostępny."],
            };
        }
        try {
            const decoded = decodeMetaProfile(this.storage.getItem(metaProfileStorageKey));
            return { ...decoded, persistent: true };
        } catch {
            return {
                profile: createDefaultMetaProfile(),
                persistent: false,
                warnings: ["Nie udało się odczytać trwałego profilu."],
            };
        }
    }

    public save(profile: MetaProfileV1): boolean {
        if (this.storage === undefined) return false;
        try {
            this.storage.setItem(metaProfileStorageKey, encodeMetaProfile(profile));
            return true;
        } catch {
            return false;
        }
    }

    public reset(): boolean {
        if (this.storage === undefined) return false;
        try {
            this.storage.removeItem(metaProfileStorageKey);
            return true;
        } catch {
            return false;
        }
    }
}

export function resolveMetaStorage(windowObject: Window): MetaStorage | undefined {
    try {
        return windowObject.localStorage;
    } catch {
        return undefined;
    }
}
