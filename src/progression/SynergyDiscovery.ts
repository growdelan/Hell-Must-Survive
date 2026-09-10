import type { SynergyIngredients, SynergyId } from "./SynergyCatalog";

export const synergyDiscoveryKey = "hell-must-survive:synergy-discoveries:v1";
export const synergyIngredientIds = {
    "hunger-of-ruin": ["devouring-maw", "brand_of_ruin"],
    "living-artillery": ["infernal_artillery", "infernal-brood"],
    "abyssal-maw": ["drag-them-below", "maw_beneath_gate"],
    "scorched-chains": ["chains_of_damnation", "hellfire_moat"],
    "bastion-feast": ["devouring-maw", "soul_furnace"],
    "doom-spores": ["brood-within", "infernal-brood"],
} as const;
const knownIds = new Set<string>(Object.values(synergyIngredientIds).flat());

export class SynergyDiscovery {
    private readonly discovered = new Set<string>();
    public persistent = true;

    public constructor(private readonly storage?: Pick<Storage, "getItem" | "setItem">) {
        if (storage === undefined) { this.persistent = false; return; }
        try {
            const raw = storage.getItem(synergyDiscoveryKey);
            if (raw === null) return;
            const data: unknown = JSON.parse(raw);
            if (typeof data === "object" && data !== null && "version" in data && data.version === 1
                && "ingredients" in data && Array.isArray(data.ingredients)) {
                for (const id of data.ingredients) if (typeof id === "string" && knownIds.has(id)) this.discovered.add(id);
            }
        } catch { this.persistent = false; }
    }

    public has(id: string): boolean { return this.discovered.has(id); }
    public knowsRecipe(id: SynergyId): boolean { return synergyIngredientIds[id].every(ingredient => this.has(ingredient)); }

    public observe(build: SynergyIngredients): void {
        const owned = [
            ...Object.entries(build.upgradeRanks).filter(([, rank]) => (rank ?? 0) > 0).map(([id]) => id),
            ...Object.entries(build.gateRanks).filter(([, rank]) => (rank ?? 0) > 0).map(([id]) => id),
            build.specialization,
        ];
        let changed = false;
        for (const id of owned) {
            if (id !== undefined && knownIds.has(id) && !this.discovered.has(id)) {
                this.discovered.add(id);
                changed = true;
            }
        }
        if (!changed || this.storage === undefined) return;
        try {
            this.storage.setItem(synergyDiscoveryKey, JSON.stringify({ version: 1, ingredients: [...this.discovered].sort() }));
            this.persistent = true;
        } catch { this.persistent = false; }
    }
}

let discovery: SynergyDiscovery | undefined;
export function getSynergyDiscovery(): SynergyDiscovery {
    if (discovery === undefined) {
        let storage: Storage | undefined;
        try { storage = window.localStorage; } catch { /* Session-only discovery remains usable. */ }
        const smokeProfile = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("doctrineProfile") : null;
        if (smokeProfile === "old" || smokeProfile === "fresh") {
            let serialized: string | null = null;
            try { serialized = smokeProfile === "old" ? storage?.getItem(synergyDiscoveryKey) ?? null : null; } catch { /* Smoke pozostaje w RAM. */ }
            discovery = new SynergyDiscovery({ getItem: () => serialized, setItem: (_key, value) => { serialized = value; } });
        } else discovery = new SynergyDiscovery(storage);
    }
    return discovery;
}

export function getKnownSynergyRecipes(): SynergyId[] {
    const discoveries = getSynergyDiscovery();
    return (Object.keys(synergyIngredientIds) as SynergyId[]).filter(id => discoveries.knowsRecipe(id));
}
