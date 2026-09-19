import { describe, expect, it } from "vitest";
import { HellRootsPlacement, type HellRootsPlacementInput } from "./HellRootsPlacement";
import { getGateBounds } from "../combat/GateGeometry";
import { createRunSeed } from "../progression/SeededRandom";
const input: HellRootsPlacementInput = { active: true, ownsPulse: true, gate: getGateBounds({x:1200,y:800}),
    world: {width:2400,height:1600}, obstacles: [], markers: [] };
describe("normalny organ", () => {
    it("czeka na Pulse i koniec modali, zachowuje punkt przy randze i zmianach świata", () => {
        const placement = new HellRootsPlacement(41001);
        expect(placement.resolve({...input,ownsPulse:false}).state).toBe("waiting");
        expect(placement.resolve({...input,active:false}).state).toBe("waiting");
        const result = placement.resolve(input);
        expect(result.state).toBe("placed");
        expect(placement.resolve({...input,obstacles:[{x:1200,y:800,width:2400,height:1600}]})).toBe(result);
        expect(new HellRootsPlacement(41001).resolve(input)).toEqual(result);
        const original = createRunSeed(41001,"replay");
        new HellRootsPlacement(original.root).resolve(input);
        expect(createRunSeed(41001,"replay")).toEqual(original);
    });
    it("wyklucza przeszkody i znaczniki, po braku miejsca nie ponawia próby", () => {
        const first = new HellRootsPlacement(12).resolve(input);
        if (first.state !== "placed") throw new Error("missing point");
        const alternative = new HellRootsPlacement(12).resolve({...input,markers:[{...first.organ,radius:160}]});
        expect(alternative.state).toBe("placed"); expect(alternative).not.toEqual(first);
        const placement = new HellRootsPlacement(12);
        expect(placement.resolve({...input,obstacles:[{x:1200,y:800,width:2400,height:1600}]}).state).toBe("placement_failed");
        expect(placement.resolve(input).state).toBe("placement_failed");
    });
    it("ma legalny odstęp od pełnych Wrót i kontrolowany fallback dla błędnej geometrii", () => {
        const distances = new Set<number>();
        const quadrants = new Set<string>();
        for (let seed=1;seed<=40;seed++) {
            const result = new HellRootsPlacement(seed).resolve(input);
            if (result.state !== "placed") throw new Error("missing point");
            const dx = Math.max(0,Math.abs(result.organ.x-input.gate.x)-input.gate.width/2);
            const dy = Math.max(0,Math.abs(result.organ.y-input.gate.y)-input.gate.height/2);
            const distance = Math.hypot(dx,dy);
            expect(distance).toBeGreaterThanOrEqual(250);
            expect(distance).toBeLessThanOrEqual(450.000001);
            distances.add(Math.round(distance));
            quadrants.add(`${Math.sign(result.organ.x-input.gate.x)}:${Math.sign(result.organ.y-input.gate.y)}`);
        }
        expect(distances.size).toBeGreaterThan(10);
        expect(quadrants.size).toBe(4);
        expect(new HellRootsPlacement(NaN).resolve(input).state).toBe("placement_failed");
        expect(new HellRootsPlacement(1).resolve({...input,world:{width:200,height:200}}).state).toBe("placement_failed");
        expect(new HellRootsPlacement(1).resolve({...input,markers:[{x:NaN,y:0,radius:1}]}).state).toBe("placement_failed");
    });
});
