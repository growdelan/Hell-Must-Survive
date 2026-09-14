import { describe, expect, it } from "vitest";
import { LivingArtilleryRuntime } from "./LivingArtillery";
import { InfernalArtilleryRuntime } from "../combat/InfernalArtillery";
import type { SynergyCounter } from "./Synergies";
const gate={x:0,y:0,width:100,height:100};const world={left:-500,right:500,top:-500,bottom:500};
const counter=(): SynergyCounter=>({triggers:0,rejected:0,damage:0,wardAdded:0,hatched:0});
const yes=()=>true,no=()=>false;
describe("Żywa Artyleria",()=>{
    it("rozróżnia impacty po recyklingu slotu i odrzuca duplikat, także przy odwróconej kolejności dotarcia",()=>{
        const artillery=new InfernalArtilleryRuntime(1);const targets=[{id:1,x:100,y:0,hp:100,isGateAttacker:true,isElite:false}];
        artillery.advance(0,true,1,false,gate,targets);
        const first=artillery.advance(1000,true,1,false,gate,targets).impacts[0]!;
        artillery.advance(10000,true,1,false,gate,targets);
        const second=artillery.advance(1000,true,1,false,gate,targets).impacts[0]!;
        expect(second.instanceId).toBeGreaterThan(first.instanceId);
        const runtime=new LivingArtilleryRuntime(),c=counter();
        expect(runtime.accept(second,0,yes,c)).toBe(true);
        expect(runtime.accept(first,601,yes,c)).toBe(true);
        expect(runtime.accept(first,1202,yes,c)).toBe(false);
        expect(c.triggers).toBe(2);
        expect(c.conditionsMet).toBe(2);
        expect(c.firstConditionAtMs).toBe(0);
    });
    it("oczyszczenie niszczy jajo, pełna pula nie wypiera jednostek, a obrońca wygasa bez potomstwa",()=>{
        const runtime=new LivingArtilleryRuntime(),c=counter();
        runtime.accept({instanceId:1,x:100,y:0},0,yes,c);
        runtime.advance(799,799,[],no,no,gate,world,c);expect(runtime.units).toHaveLength(0);
        for(let i=0;i<7;i++) runtime.accept({instanceId:10+i,x:100,y:0},i*601,yes,c);
        expect(runtime.units).toHaveLength(6);expect(c.rejected).toBe(1);
        expect(c.conditionsMet).toBe(8);
        const result=runtime.advance(10000,10000,[],yes,no,gate,world,c);
        expect(runtime.units).toHaveLength(0);expect(result.hits).toHaveLength(0);
    });
    it("atak ma cooldown jednostki i znika w Exorcism bez wybuchu",()=>{
        const runtime=new LivingArtilleryRuntime(),c=counter();runtime.accept({instanceId:1,x:100,y:0},0,yes,c);
        const target={id:1,x:110,y:0,hp:100};
        expect(runtime.advance(816,816,[target],yes,no,gate,world,c).hits).toHaveLength(1);
        expect(runtime.advance(1000,184,[{...target,id:2}],yes,no,gate,world,c).hits).toHaveLength(0);
        expect(runtime.advance(1100,100,[target],yes,yes,gate,world,c).hits).toHaveLength(0);
        expect(runtime.units).toHaveLength(0);
    });
});
