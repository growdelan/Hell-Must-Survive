import { describe, expect, it } from "vitest";
import { HungerOfRuinRuntime } from "./HungerOfRuin";
import { BrandDamageSource, BrandOfRuinRuntime, resolveBrandOfRuinDamage } from "../combat/BrandOfRuin";
import { DamageSource, GateDamagePipeline } from "../combat/GateDamage";
import { SynergyState } from "./Synergies";
const gate={x:0,y:0,width:100,height:100};
const counter=(): import("./Synergies").SynergyCounter=>({triggers:0,rejected:0,damage:0,wardAdded:0,hatched:0});
describe("Głód Ruiny",()=>{
    it("przenosi raz na batch, ogranicza odbiorców i wygasza bez kumulacji",()=>{
        const runtime=new HungerOfRuinRuntime(),c=counter();const victims=[{x:300,y:0}];
        const targets=Array.from({length:8},(_,id)=>({id,x:310+id,y:0,hp:100}));
        expect(runtime.transfer(1,victims,[{x:300,y:0,radius:100}],0,targets,c)).toHaveLength(6);
        expect(runtime.transfer(1,victims,[{x:300,y:0,radius:100}],1,targets,c)).toHaveLength(0);
        runtime.transfer(2,victims,[{x:300,y:0,radius:100}],1000,targets,c);
        expect(runtime.has(0,3999)).toBe(true);expect(runtime.has(0,4000)).toBe(false);
        expect(c.triggers).toBe(2);
        expect(c.conditionsMet).toBe(2);
    });
    it("używa rzeczywistego obszaru Ruptured Belly, pomija martwych i zachowuje limit 16",()=>{
        const runtime=new HungerOfRuinRuntime(),c=counter();const all=Array.from({length:24},(_,id)=>({id,x:300+Math.floor(id/6)*200,y:0,hp:100}));
        for(let batch=0;batch<4;batch++)runtime.transfer(batch,[{x:300,y:0}],[{x:300+batch*200,y:0,radius:10}],batch,all,c);
        expect(runtime.marks.size).toBe(16);expect(c.rejected).toBe(8);
        runtime.prune(10,all.filter(t=>t.id!==0));expect(runtime.has(0,10)).toBe(false);
        const rupture=new HungerOfRuinRuntime();
        const selected=rupture.transfer(1,[{x:400,y:0}],[{x:250,y:0,radius:60}],0,[{id:1,x:250,y:0,hp:100},{id:2,x:400,y:0,hp:100},{id:3,x:260,y:0,hp:0}],counter());
        expect(selected.map(t=>t.id)).toEqual([1]);
    });
    it("aura i piętno dają jedną premię i nie rozszerzają eksplozji Ascended",()=>{
        const hit={damage:10,source:BrandDamageSource.LeviathanDirect};
        const inAura={x:60,y:0},outside={id:1,x:1000,y:0,hp:0};
        const aura=resolveBrandOfRuinDamage(1,gate,inAura,hit);
        expect(resolveBrandOfRuinDamage(1,gate,inAura,{...hit,transferredMark:true})).toBe(aura);
        expect(resolveBrandOfRuinDamage(1,gate,outside,{...hit,transferredMark:true})).toBe(aura);
        expect(resolveBrandOfRuinDamage(1,gate,outside,{...hit,transferredMark:true,source:BrandDamageSource.CorruptionEnvironment})).toBe(10);
        expect(new BrandOfRuinRuntime().tryExplode(100,1,true,gate,outside,undefined,[])).toBeUndefined();
        const pipeline=new GateDamagePipeline();pipeline.apply(100,{targetId:1,damage:12,source:DamageSource.GateUpgrade,sourceId:"gate_artillery",externalBonusDamage:2},(hp,damage)=>hp-damage);
        expect(pipeline.getDamageBySource()).toEqual({gate_artillery:10});
    });
    it("aktywuje całą szóstkę raz, bez gubienia powiadomień",()=>{
        const state=new SynergyState();const build={upgradeRanks:{"devouring-maw":1,"brood-within":1,"drag-them-below":1},gateRanks:{chains_of_damnation:1,hellfire_moat:1,soul_furnace:1,maw_beneath_gate:1,infernal_artillery:1,brand_of_ruin:1},specialization:"infernal-brood"};
        state.synchronize(build);state.synchronize(build);expect(state.notifications).toHaveLength(6);
    });
});
