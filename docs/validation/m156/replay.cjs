const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');const {createHash}=require('node:crypto');
const sourceRevision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const sourceFiles=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','--','src','package.json','package-lock.json','vite.config.ts'],{encoding:'utf8'}).trim().split('\n').sort();
const hash=createHash('sha256');for(const file of sourceFiles)hash.update(file+'\0').update(fs.readFileSync(file));const sourceFingerprint=hash.digest('hex');
(async()=>{const browser=await chromium.launch();const results=[];
try{for(const preset of (process.env.PRESET?[process.env.PRESET]:['chains','feast','spores','all'])){
for(const mode of ['on','repeat','off']){
const page=await browser.newPage({viewport:{width:1280,height:720}});
await page.route('**/src/main.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});});
await page.goto(`http://127.0.0.1:5182/?seed=156&synergies=${mode==='off'?'off':'on'}`);await page.getByRole('button',{name:'GRAJ',exact:true}).click();await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
const result=await page.evaluate(async({preset,mode,sourceRevision,sourceFingerprint})=>{
const s=window.__game.scene.getScene('RunScene');s.scene.pause();s.physics.world.pause();
await s.balanceTelemetry?.whenIdle();
const {synergyPresets}=await import('/src/playtest/SynergyPresets.ts');const {getGateBounds}=await import('/src/combat/GateGeometry.ts');
const {OutgoingDamageLedger}=await import('/src/telemetry/SynergyDiagnostics.ts');const {BalanceTelemetryRecorder}=await import('/src/telemetry/BalanceTelemetryRecorder.ts');const {analyzeBalanceRun}=await import('/src/telemetry/BalanceRunAnalyzer.ts');
const {balanceRevision}=await import('/src/telemetry/BalanceRunTrace.ts');
const config=synergyPresets[preset];const gate=getGateBounds(s.gate);
for(const e of s.enemies)e.image.disableBody(true,true);s.enemies=[];
s.session.activeTimeMs=0;s.session.setPaused(false);s.session.upgradeRanks.clear();s.session.synergies.counters.clear();s.session.synergies.notifications.length=0;s.outgoingDamage=new OutgoingDamageLedger();
for(const [id,rank] of Object.entries(config.upgradeRanks))s.session.upgradeRanks.set(id,rank);
for(const [id,rank] of Object.entries(config.gateRanks))for(let i=0;i<rank;i++)s.session.applyGateUpgrade(id);
if(config.specialization){s.addCorruption(s.gate,1500);s.session.chooseCorruptionSpecialization(config.specialization);}
s.session.synchronizeSynergies();
const events=[];const metadata={schemaVersion:1,runKey:`m156-${preset}-${mode}`,runId:1,seed:156,seedSource:'replay',profile:'desktop',viewport:{width:1280,height:720},deviceClass:'desktop',appVersion:'0.11.2',sourceRevision,sourceDirty:true,sourceFingerprint,balanceRevision,startedAt:'2026-09-07T00:00:00Z',status:'incomplete',checkpointSequence:0,checkpointActiveTimeMs:0};
s.balanceTelemetry=new BalanceTelemetryRecorder(metadata,{async start(){},async append(batch){events.push(...structuredClone(batch.events));},async checkpoint(){},async finish(){} });s.balanceTelemetry.start();s.balanceTelemetry.record('snapshot',0,s.createBalanceSnapshot());
const spawn=(x,y,hp=1000)=>{const e=s.spawnEnemy('penitent',x,y);e.hp=hp;return e;};
const targets=Array.from({length:17},(_,i)=>spawn(gate.x+140,gate.y+i));
const rng=()=>({offers:s.session.random.state,gate:s.session.gateRandom.state,crusade:s.crusadeDirector.random?.state,abilities:s.abilityRandom.state,corruption:s.corruptionProcRandom.state,streams:s.runSeed.streams});const rngBefore=rng();
const e=targets[0];e.hp=s.applyLeviathanDamage(e,2,false,'leviathan-direct');e.hp=s.applyLeviathanDamage(e,2,false,'leviathan-autonomous');e.hp=s.applyLeviathanDamage(e,2,true,'leviathan-autonomous','corruption-environment');s.applyGateDamage({targetId:e.id,damage:2,source:'gate-upgrade',sourceId:'gate_moat'});
if(s.session.synergies.has('scorched-chains'))for(const enemy of targets)s.scorchedChains.ignite({id:enemy.id,x:enemy.image.x,y:enemy.image.y,hp:enemy.hp},{x:gate.x+250,y:enemy.image.y},0,gate,90,s.session.synergies.counters.get('scorched-chains'));
if(s.session.synergies.has('bastion-feast'))for(let batch=1;batch<=4;batch++)s.bastionFeast.charge(batch,[{x:gate.x+140,y:gate.y}],0,gate,220);
const point={x:gate.x+235,y:gate.y+140};s.addCorruption(point,100);spawn(point.x+95,point.y);
if(s.session.synergies.has('doom-spores'))for(let i=1;i<=9;i++)s.doomSpores.accept({instanceId:i,kind:'hellspawn',spawnSource:'standard',cause:'timeout',...point},0,()=>true,s.session.synergies.counters.get('doom-spores'));
s.captureSynergyPoolPeaks();
for(let time=50;time<=8000;time+=50){s.session.advance(50);s.updateSynergies(50,time);if(s.pendingBastionPulse){s.pendingBastionPulse=false;const added=s.session.addBastionWard();s.session.synergies.counters.get('bastion-feast').wardAdded+=added;}s.captureSynergyPoolPeaks();if(time%1000===0)s.balanceTelemetry.record('snapshot',time,s.createBalanceSnapshot());}
s.balanceTelemetry.checkpoint(8000);await s.balanceTelemetry.whenIdle();metadata.checkpointSequence=events.length;metadata.checkpointActiveTimeMs=8000;
const analysis=analyzeBalanceRun({metadata,eventsJsonl:events.map(e=>JSON.stringify(e)).join('\n')});
return {preset,mode,config,metadata,events,analysis,rngBefore,rngAfter:rng(),hp:s.enemies.map(e=>e.hp)};
},{preset,mode,sourceRevision,sourceFingerprint});
assert.deepEqual(result.analysis.validation.errors,[]);assert.deepEqual(result.rngBefore,result.rngAfter);
fs.mkdirSync(`${__dirname}/${preset}-${mode}`,{recursive:true});fs.writeFileSync(`${__dirname}/${preset}-${mode}/metadata.json`,JSON.stringify(result.metadata,null,2));fs.writeFileSync(`${__dirname}/${preset}-${mode}/events.jsonl`,result.events.map(e=>JSON.stringify(e)).join('\n')+'\n');fs.writeFileSync(`${__dirname}/${preset}-${mode}/summary.json`,JSON.stringify(result.analysis,null,2));
results.push({preset,mode,config:result.config,diagnostics:result.analysis.synergies,rng:result.rngAfter,hp:result.hp});await page.close();console.log(`${preset} ${mode}: PASS`);
}
const [on,repeat,off]=results.slice(-3);assert.deepEqual(on.diagnostics,repeat.diagnostics);assert.deepEqual(on.hp,repeat.hp);assert.deepEqual(on.rng,off.rng);
for(const id of on.config.synergyIds){assert.ok(on.diagnostics.counters[id].triggers>0);assert.equal(off.diagnostics.counters[id].triggers,0);assert.ok(on.diagnostics.counters[id].damage>0);}
}
fs.writeFileSync(`${__dirname}/replay.json`,JSON.stringify(results,null,2));}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
