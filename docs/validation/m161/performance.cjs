const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const output = process.env.OUTPUT_DIR || __dirname;fs.mkdirSync(output,{recursive:true});
(async () => {
 const browser = await chromium.launch();
 const results = [];
 try {
  for (const [renderer,width,reduced] of ['webgl','canvas'].flatMap(renderer=>[1280,844].flatMap(width=>[false,true].map(reduced=>[renderer,width,reduced])))) {
   const viewport={width,height:width===1280?720:390};
   const context=await browser.newContext({viewport,reducedMotion:reduced?"reduce":"no-preference",hasTouch:width===844,});
   const page=await context.newPage();
   if(reduced)await page.addInitScript(()=>localStorage.setItem("hell-must-survive:sfx-enabled","false"));
   const errors=[];
   page.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
   await page.route('**/src/main.ts*',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});
   });
   await page.goto(`${process.env.GAME_URL || 'http://127.0.0.1:5182'}/?renderer=${renderer}`);
   await page.getByRole('button',{name:'GRAJ',exact:true}).click();
   await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
   await page.waitForTimeout(500);
   const initial=await page.evaluate(()=>{
    const s=window.__game.scene.getScene('RunScene');
    s.scene.pause(); s.physics.world.pause();
    for(const e of s.enemies) e.image.disableBody(true,true);
    s.enemies=[];
    s.session.upgradeRanks.set('devouring-maw',1);
    s.session.upgradeRanks.set('brood-within',1);
    for(const id of ['chains_of_damnation','hellfire_moat','soul_furnace']) s.session.applyGateUpgrade(id);
    s.addCorruption(s.gate,1500);
    s.session.chooseCorruptionSpecialization('infernal-brood');
    s.session.synchronizeSynergies();
    s.leviathan.body.reset(s.gate.x+180,s.gate.y+190);
    s.cameras.main.stopFollow(); s.cameras.main.centerOn(s.gate.x,s.gate.y);
    s.hellfireMoatVisual.update(1,false,s.session.getSnapshot().activeTimeMs);
    window.__step=(dt)=>{
     s.session.advance(dt);
     const now=s.session.getSnapshot().activeTimeMs;
     s.updateSynergies(dt,now);
     if(s.pendingBastionPulse) {
      s.pendingBastionPulse=false;
      const added=s.session.addBastionWard();
      s.session.synergies.counters.get('bastion-feast').wardAdded+=added;
      s.synergyPresentation.feastPulse(now,added);
     }
     s.chainsPresentation?.update(dt);
     s.synergyPresentation.update(now,s.session.synergies,s.scorchedChains,s.bastionFeast,s.doomSpores,s.getBroodTargets(),true,s.livingArtillery,s.hungerOfRuin);
     s.leviathanAnimator.update(now,false);
     s.leviathanPresentation.update(s.session.getSnapshot(),s.facing,now);
     s.syncLeviathanGateOcclusion();
     s.emitSnapshot();
    };
    window.__spawn=(x,y,hp=1000)=>{const e=s.spawnEnemy('penitent',x,y);e.hp=hp;return e;};
    return {active:[...s.session.synergies.counters.keys()],renderer:window.__game.renderer.type,gateAlpha:s.gate.alpha};
   });
   const saturation=await page.evaluate(()=>{
    const s=window.__game.scene.getScene('RunScene');
    const now=s.session.getSnapshot().activeTimeMs;
    if(s.livingArtillery) {
     const c={triggers:0,rejected:0,damage:0,wardAdded:0,hatched:0};
     for(let i=0;i<6;i++) {s.livingArtillery.accept({instanceId:8000+i,x:s.gate.x-180+i*65,y:s.gate.y+280},now+i*601,()=>true,c);}
     for(const unit of s.livingArtillery.units){unit.state='defender';unit.bornAt=now;}
    }
    const gate=s.synergyPresentation.gate;
    const counter=s.session.synergies.counters.get('scorched-chains');
    for(let i=0;i<16;i++){
     const angle=i/16*Math.PI*2;
     const e=window.__spawn(gate.x+Math.cos(angle)*260,gate.y+Math.sin(angle)*240);
     s.scorchedChains.ignite({id:e.id,hp:e.hp,x:e.image.x,y:e.image.y},{x:e.image.x+60,y:e.image.y},now,gate,1000,counter);
     s.synergyPresentation.ignite(e.id,now-400);
    }
    const spores=s.session.synergies.counters.get('doom-spores');
    for(let i=0;i<8;i++)s.doomSpores.accept({instanceId:1000+i,kind:'hellspawn',spawnSource:'standard',cause:'timeout',x:gate.x-210+i*60,y:gate.y+220},now+i*601,()=>true,spores);
    for(const spore of s.doomSpores.spores)spore.bornAt=now-450;
    if(s.hungerOfRuin) for(const e of s.enemies.slice(0,16)) s.hungerOfRuin.marks.set(e.id,now+3000);
    s.bastionFeast.preparingAt=now;
    s.synergyPresentation.update(now,s.session.synergies,s.scorchedChains,s.bastionFeast,s.doomSpores,s.getBroodTargets(),true,s.livingArtillery,s.hungerOfRuin);
    return {burns:s.scorchedChains.burns.size,trails:s.scorchedChains.trails.length,spores:s.doomSpores.spores.length,
      visibleTrails:s.synergyPresentation.trails.filter(i=>i.visible).length,visibleSpores:s.synergyPresentation.spores.filter(i=>i.visible).length};
   });
   assert.deepEqual(saturation,{burns:16,trails:12,spores:8,visibleTrails:12,visibleSpores:8});
   const layers=[];
   for(const behind of [false,true]) {
    const state=await page.evaluate((behind)=>{
     const s=window.__game.scene.getScene('RunScene');
     s.leviathan.body.reset(s.gate.x,s.gate.y+(behind?-80:250));
     s.leviathanAnimator.update(s.session.getSnapshot().activeTimeMs,false);
     s.leviathanPresentation.update(s.session.getSnapshot(),s.facing,s.session.getSnapshot().activeTimeMs);
     s.syncLeviathanGateOcclusion();
     return {gateAlpha:s.gate.alpha,playerDepth:s.leviathan.depth,groundDepth:Math.max(s.synergyPresentation.pulse.depth,...s.synergyPresentation.trails.map(i=>i.depth))};
    },behind);
    assert.equal(state.gateAlpha,1);assert.ok(state.groundDepth<state.playerDepth);
    layers.push({behind,...state});
    await page.screenshot({path:path.join(output,`${renderer}-${width}${reduced?'-reduced':''}-saturated-${behind?'behind':'front'}.png`)});
   }
   const measurements=await page.evaluate(async()=>{
    const game=window.__game;
    game.loop.stop();
    const gl=game.renderer.gl;
    const debug=gl?.getExtension('WEBGL_debug_renderer_info');
    const hardware=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null;
    const series=[];
    const quantile=(values,q)=>[...values].sort((a,b)=>a-b)[Math.floor((values.length-1)*q)];
    for(let repetition=1;repetition<=3;repetition++){
     const costs=[],intervals=[];
     let previous;
     for(let frame=0;frame<120;frame++){
      await new Promise(requestAnimationFrame);
      const start=performance.now();
      game.step(start,1000/60);
      if(gl)gl.finish();
      const end=performance.now();
      if(frame>=40){costs.push(end-start);intervals.push(end-previous);}
      previous=end;
     }
     series.push({repetition,samples:costs.length,costMedian:quantile(costs,.5),costP95:quantile(costs,.95),intervalMedian:quantile(intervals,.5),intervalP95:quantile(intervals,.95),costs,intervals});
    }
    return {hardware,userAgent:navigator.userAgent,scope:'paused saturated scene render only; not full simulation or physical mobile FPS',series};
   });
   assert.deepEqual(errors,[]);
   results.push({renderer,viewport,reduced,saturation,layers,measurements,errors});
   await context.close();
   console.log(`${renderer} ${width} reduced=${reduced}: saturation PASS`);
  }
 } finally {await browser.close();fs.writeFileSync(path.join(output,'performance.json'),JSON.stringify(results,null,2)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
