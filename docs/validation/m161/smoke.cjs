const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch();const results=[];
try{for(const renderer of ['webgl','canvas'])for(const width of [1280,844]){
const page=await browser.newPage({viewport:{width,height:width===1280?720:390},hasTouch:width===844,reducedMotion:width===844?'reduce':'no-preference'});
const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
await page.route('**/src/main.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});});
await page.goto(`http://127.0.0.1:5182/?renderer=${renderer}&synergyPreset=all&seed=159161`);
await page.getByRole('button',{name:'GRAJ',exact:true}).click();await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
const data=await page.evaluate(async()=>{
const s=window.__game.scene.getScene('RunScene');s.scene.pause();s.physics.world.pause();s.session.setPaused(false);s.session.synchronizeSynergies();
const {getBrandOfRuinProfile,BrandDamageSource}=await import('/src/combat/BrandOfRuin.ts');
const {HungerOfRuinRuntime}=await import('/src/progression/HungerOfRuin.ts');
const {LivingArtilleryRuntime}=await import('/src/progression/LivingArtillery.ts');
const {OutgoingDamageLedger,analyzeSynergyDiagnostics}=await import('/src/telemetry/SynergyDiagnostics.ts');
const {DamageSource}=await import('/src/combat/GateDamage.ts');
const gate=s.synergyPresentation.gate;const pairs=[];
for(const enabled of [false,true]){
for(const e of s.enemies)e.image.disableBody(true,true);s.enemies=[];
s.session.synergies.enabled=enabled;s.hungerOfRuin=new HungerOfRuinRuntime();s.livingArtillery=new LivingArtilleryRuntime();s.devourCooldownMs=0;
for(const c of s.session.synergies.counters.values())Object.assign(c,{triggers:0,rejected:0,damage:0,wardAdded:0,hatched:0,marked:0});
s.outgoingDamage=new OutgoingDamageLedger();s.balanceTelemetry=undefined;const events=[];const record=s.outgoingDamage.record.bind(s.outgoingDamage);
s.outgoingDamage.record=(...args)=>{const hit=record(...args);if(hit)events.push({type:'enemy-damage',sequence:events.length+1,activeTimeMs:s.session.getSnapshot().activeTimeMs,payload:hit});return hit};
const edge=gate.x+gate.width/2+getBrandOfRuinProfile(1).radius;
s.leviathan.body.reset(edge-45,gate.y+10);s.facing={x:1,y:0};
const victim=s.spawnEnemy('penitent',edge-10,gate.y+10);victim.hp=20;
const receiver=s.spawnEnemy('penitent',edge+45,gate.y+10);receiver.hp=1000;
s.performDevour();const transferred=s.hungerOfRuin.has(receiver.id,s.session.getSnapshot().activeTimeMs);
const before=receiver.hp;receiver.hp=s.applyLeviathanDamage(receiver,10,false,BrandDamageSource.LeviathanDirect);
const direct=before-receiver.hp;s.applyGateDamage({targetId:receiver.id,damage:10,source:DamageSource.GateUpgrade,sourceId:'gate_artillery'});
const artillery=s.session.synergies.counters.get('living-artillery');if(!artillery)throw new Error(JSON.stringify(s.session.getSnapshot()));
s.livingArtillery.accept({instanceId:900,x:receiver.image.x,y:receiver.image.y},s.session.getSnapshot().activeTimeMs,()=>true,artillery);
s.session.advance(816);s.updateSynergies(816,s.session.getSnapshot().activeTimeMs);s.captureSynergyPoolPeaks();
const snapshot=s.createBalanceSnapshot();events.push({type:'snapshot',sequence:events.length+1,activeTimeMs:s.session.getSnapshot().activeTimeMs,payload:snapshot});
const analysis=analyzeSynergyDiagnostics(events,'prd-012-m159-m161-v1');
pairs.push({enabled,transferred,direct,hunger:{...s.session.synergies.counters.get('hunger-of-ruin')},artillery:{...artillery},analysis});
}
s.synergyPresentation.update(s.session.getSnapshot().activeTimeMs,s.session.synergies,s.scorchedChains,s.bastionFeast,s.doomSpores,s.getBroodTargets(),true,s.livingArtillery,s.hungerOfRuin);
s.emitSnapshot();s.cameras.main.stopFollow();s.cameras.main.centerOn(s.leviathan.x,s.leviathan.y);
return {active:[...s.session.synergies.counters.keys()],pairs};});
assert.equal(data.active.length,6);const [off,on]=data.pairs;assert.equal(off.transferred,false);assert.equal(on.transferred,true);assert.ok(on.direct>off.direct);assert.ok(on.hunger.damage>0);assert.deepEqual(on.analysis.errors,[]);assert.deepEqual(off.analysis.errors,[]);
await page.screenshot({path:`${__dirname}/${renderer}-${width}.png`});
await page.getByRole('button',{name:'Synergie',exact:true}).click();
const ui=await page.evaluate(()=>{const s=window.__game.scene.getScene('RunScene');const start=s.session.getSnapshot().activeTimeMs;s.session.advance(500);return {before:start,after:s.session.getSnapshot().activeTimeMs,body:document.body.innerText};});
assert.equal(ui.before,ui.after);assert.ok(ui.body.includes('Głód Ruiny'));assert.ok(ui.body.includes('Żywa Artyleria'));assert.ok(ui.body.includes('Paszcza Otchłani'));
await page.screenshot({path:`${__dirname}/${renderer}-${width}-collection.png`});
await page.getByRole('button',{name:'Zamknij ×',exact:true}).click();
const reset=await page.evaluate(()=>{const s=window.__game.scene.getScene('RunScene');s.scene.restart();return true});
await page.waitForTimeout(250);const restarted=await page.evaluate(()=>{const s=window.__game.scene.getScene('RunScene');return {marks:s.hungerOfRuin.marks.size,units:s.livingArtillery.units.length}});assert.equal(restarted.marks,0);assert.deepEqual(errors,[]);
results.push({renderer,width,...data,pause:{before:ui.before,after:ui.after},reset,restarted,errors});await page.close();
}}finally{await browser.close();fs.writeFileSync(`${__dirname}/smoke.json`,JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exit(1)});
