const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');const {createHash}=require('node:crypto');
const sourceRevision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const sourceFiles=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','--','src','package.json','package-lock.json','vite.config.ts'],{encoding:'utf8'}).trim().split('\n').sort();
const hash=createHash('sha256');for(const file of sourceFiles)hash.update(file+'\0').update(fs.readFileSync(file));
const sourceFingerprint=hash.digest('hex');
(async()=>{
 const browser=await chromium.launch();
 const results=[];
 const cases=[];
 for(const preset of ['chains','feast','spores'])for(const seed of [15701,15702,15703])for(const mode of ['on','off','alternative'])cases.push({preset,seed,mode});
 for(const seed of [15701,15702])for(const mode of ['on','off'])cases.push({preset:'all',seed,mode});
 if(process.env.PROBE)cases.splice(1);
 if(process.env.REPEAT)cases.splice(0,cases.length,{preset:"chains",seed:15701,mode:"on"},{preset:"chains",seed:15701,mode:"on"});
 try{for(const config of cases){
  const key=`${config.preset}-${config.seed}-${config.mode}`;
  const output=path.join(__dirname,'runs',key);fs.mkdirSync(output,{recursive:true});
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/src/main.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});});
  await page.route('**/src/scenes/RunScene.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('this.installDevelopmentSmokeControls();','this.installDevelopmentSmokeControls(); this.game.loop.stop(); this.scene.pause();')});});
  await page.goto(`http://127.0.0.1:5190/?seed=${config.seed}&normalValidation=1&synergies=${config.mode==='off'?'off':'on'}`);
  await page.getByRole('button',{name:'GRAJ',exact:true}).click();
  await page.waitForFunction(()=>window.__game.scene.isPaused('RunScene'));
  const result=await page.evaluate(async({config,key,sourceRevision,sourceFingerprint})=>{
   const game=window.__game,s=game.scene.getScene('RunScene');game.loop.stop();
   await s.balanceTelemetry?.whenIdle();
   const {availableUpgrades}=await import('/src/progression/Upgrades.ts');
   const {BalanceTelemetryRecorder}=await import('/src/telemetry/BalanceTelemetryRecorder.ts');
   const {analyzeBalanceRun}=await import('/src/telemetry/BalanceRunAnalyzer.ts');
   const {balanceRevision}=await import('/src/telemetry/BalanceRunTrace.ts');
   const paths=config.preset==='spores'?['hellspawn']:config.preset==='all'?['gluttony','hellspawn']:['gluttony'];
   const definitions=availableUpgrades.filter(u=>paths.includes(u.path)&&u.maxRank===3);
   s.session.upgradeRanks.clear();
   for(const u of definitions)s.session.upgradeRanks.set(u.id,u.maxRank);
   s.session.upgradeDefinitions=definitions;
   s.session.refreshTransformations();
   s.session.leviathanHp=s.session.getSnapshot().leviathanMaxHp;
   const gates=config.mode==='alternative'?{infernal_artillery:2,demonic_battlements:2}
    :config.preset==='chains'?{chains_of_damnation:2,hellfire_moat:2}
    :config.preset==='feast'?{soul_furnace:2,infernal_artillery:2}
    :config.preset==='spores'?{infernal_artillery:2,demonic_battlements:2}
    :{chains_of_damnation:1,hellfire_moat:1,soul_furnace:1,infernal_artillery:1};
   if(config.preset==='spores'&&config.mode==='alternative'){delete gates.demonic_battlements;gates.soul_furnace=2;}
   s.session.gateFortifications.reset();
   for(const [id,rank] of Object.entries(gates))for(let i=0;i<rank;i++)s.session.applyGateUpgrade(id);
   if(paths.includes('hellspawn')){s.addCorruption(s.gate,1500);s.session.chooseCorruptionSpecialization('infernal-brood');}
   s.session.activeTimeMs=0;s.session.synchronizeSynergies();
   s.developmentAutoChoose=true;
   s.leviathan.setPosition(s.gate.x+230,s.gate.y);
   s.leviathan.body.updateFromGameObject();
   s.inputController.read=()=>{
    const t=s.session.getSnapshot().activeTimeMs/1000;
    return {x:-Math.sin(t*182/230)*0.7,y:Math.cos(t*182/230)*0.7};
   };
   // Keep the same fixed four-investment loadout throughout each controlled pair.
   s.session.prepareGateDraft=()=>false;
   s.finishRunIfNeeded=()=>!!s.session.getResult();
   const events=[];let finishedMetadata;
   const metadata={schemaVersion:1,runKey:key,runId:1,seed:config.seed,seedSource:'replay',
    profile:'desktop',viewport:{width:1280,height:720},deviceClass:'desktop',appVersion:'0.11.2',
    sourceRevision,sourceDirty:true,sourceFingerprint,balanceRevision,startedAt:new Date().toISOString(),
    status:'incomplete',checkpointSequence:0,checkpointActiveTimeMs:0};
   s.balanceTelemetry=new BalanceTelemetryRecorder(metadata,{
    async start(){},async append(batch){events.push(...structuredClone(batch.events));},
    async checkpoint(){},async finish(meta){finishedMetadata=structuredClone(meta);}
   });
   s.balanceTelemetry.start();s.balanceTelemetry.record('snapshot',0,s.createBalanceSnapshot());
   const initial=s.session.getSnapshot();let steps=0;
   game.scene.resume('RunScene');
   const wallStart=performance.now();
   while(!s.session.getResult()&&steps<72000){
    game.headlessStep(steps*1000/60,1000/60);steps++;
    if(steps%600===0)await new Promise(resolve=>setTimeout(resolve,0));
   }
   const final=s.session.getSnapshot(),outcome=s.session.getResult();
   s.balanceTelemetry.record('snapshot',final.activeTimeMs,s.createBalanceSnapshot());
   if(outcome)s.balanceTelemetry.finish(outcome.outcome,outcome.reason,final.activeTimeMs,outcome);
   else s.balanceTelemetry.checkpoint(final.activeTimeMs);
   await s.balanceTelemetry.whenIdle();
   const finalMeta={...s.balanceTelemetry.metadata,status:outcome?.outcome??"incomplete",endReason:outcome?.reason};
   const diagnostics=analyzeBalanceRun({metadata:finalMeta,eventsJsonl:events.map(e=>JSON.stringify(e)).join("\n")}).synergies;
   return {config,initial,final,outcome,steps,wallMs:performance.now()-wallStart,metadata:finalMeta,events,diagnostics};
  },{config,key,sourceRevision,sourceFingerprint});
  fs.writeFileSync(path.join(output,'metadata.json'),JSON.stringify(result.metadata,null,2));
  fs.writeFileSync(path.join(output,'events.ndjson'),result.events.map(e=>JSON.stringify(e)).join('\n')+'\n');
  delete result.events;
  fs.writeFileSync(path.join(output,'result.json'),JSON.stringify({...result,errors},null,2));
  results.push({...result,errors});
  console.log(key,result.outcome?.outcome,result.final.activeTimeMs,JSON.stringify(result.diagnostics));
  assert.deepEqual(errors,[]);
  assert.ok(result.outcome,'must reach a natural terminal outcome');
  assert.deepEqual(result.diagnostics.errors,[]);
  await page.close();
 }}
 finally{fs.writeFileSync(path.join(__dirname,'controlled-runs.json'),JSON.stringify(results,null,2));await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
