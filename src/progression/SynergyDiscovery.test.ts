import { describe, expect, it } from "vitest";
import { SynergyDiscovery } from "./SynergyDiscovery";
import { evaluateSynergies } from "./SynergyCatalog";

describe("trwałe odkrywanie składników synergii", () => {
    it("zachowuje zapis v1 i współdzieli poznane składniki nowych receptur", () => {
        let raw = JSON.stringify({ version: 1, ingredients: ["devouring-maw", "soul_furnace", "infernal-brood"] });
        const storage = { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } };
        const discovery = new SynergyDiscovery(storage);
        expect(discovery.knowsRecipe("bastion-feast")).toBe(true);
        expect(discovery.knowsRecipe("hunger-of-ruin")).toBe(false);
        discovery.observe({ upgradeRanks: {}, gateRanks: { brand_of_ruin: 1, infernal_artillery: 1 } });
        const restored = new SynergyDiscovery(storage);
        expect(restored.knowsRecipe("hunger-of-ruin")).toBe(true);
        expect(restored.knowsRecipe("living-artillery")).toBe(true);
        expect(restored.knowsRecipe("bastion-feast")).toBe(true);
        expect(evaluateSynergies({ upgradeRanks: {}, gateRanks: { brand_of_ruin: 1, infernal_artillery: 1 } })).toEqual([]);
    });
    it("łączy odkrycia z różnych runów i nie aktywuje przez to synergii obecnego buildu", () => {
        const values = new Map<string,string>();
        let writes = 0;
        const storage = {getItem: (key:string) => values.get(key) ?? null,
            setItem: (key:string, value:string) => {values.set(key,value); writes++;}};
        const first = new SynergyDiscovery(storage);
        first.observe({upgradeRanks:{},gateRanks:{chains_of_damnation:1}});
        expect(first.has("hellfire_moat")).toBe(false);
        expect(first.knowsRecipe("scorched-chains")).toBe(false);
        first.observe({upgradeRanks:{},gateRanks:{chains_of_damnation:1}});
        expect(writes).toBe(1);
        const second = new SynergyDiscovery(storage);
        const build = {upgradeRanks:{},gateRanks:{hellfire_moat:1}};
        second.observe(build);
        expect(second.knowsRecipe("scorched-chains")).toBe(true);
        expect(evaluateSynergies(build)).toEqual([]);
        expect(new SynergyDiscovery(storage).knowsRecipe("scorched-chains")).toBe(true);
    });

    it("ignoruje uszkodzony zapis i nieznane identyfikatory bez odkrywania receptur", () => {
        for (const raw of ["{", JSON.stringify({version:1,ingredients:["unknown",{}, "chains_of_damnation"]})]) {
            const discovery = new SynergyDiscovery({getItem:()=>raw,setItem:()=>{}});
            expect(discovery.knowsRecipe("scorched-chains")).toBe(false);
            expect(discovery.has("unknown")).toBe(false);
        }
    });

    it("zachowuje odkrycia w sesji przy odmowie zapisu i rejestruje specjalizację", () => {
        const discovery = new SynergyDiscovery({getItem:()=>null,setItem:()=>{throw new Error("quota");}});
        discovery.observe({upgradeRanks:{"brood-within":1},gateRanks:{},specialization:"infernal-brood"});
        expect(discovery.knowsRecipe("doom-spores")).toBe(true);
        expect(discovery.persistent).toBe(false);
    });
});
