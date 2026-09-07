const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const output = __dirname;
(async () => {
 const browser = await chromium.launch();
 const results = [];
 try {
  for (const [renderer,width,reduced] of [['webgl',1280,false],['webgl',844,false],['canvas',1280,false],['canvas',844,false],['canvas',844,true]].filter((_,i)=>!process.env.SHOWCASE_ONLY||i===0)) {
   const viewport={width,height:width===1280?720:390};
   const context=await browser.newContext({viewport,reducedMotion:reduced?"reduce":"no-preference",hasTouch:width===844,recordVideo:{dir:path.join(output,'videos'),size:viewport}});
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
     s.synergyPresentation.update(now,s.session.synergies,s.scorchedChains,s.bastionFeast,s.doomSpores,s.getBroodTargets());
     s.leviathanAnimator.update(now,false);
     s.leviathanPresentation.update(s.session.getSnapshot(),s.facing,now);
     s.syncLeviathanGateOcclusion();
     for(const child of s.children.list)if(child.anims?.isPlaying)child.anims.update(now,dt);
     s.emitSnapshot();
    };
    window.__spawn=(x,y,hp=1000)=>{const e=s.spawnEnemy('penitent',x,y);e.hp=hp;return e;};
    return {active:[...s.session.synergies.counters.keys()],renderer:window.__game.renderer.type,gateAlpha:s.gate.alpha};
   });
   assert.equal(initial.active.length,3);
   await page.evaluate(()=>window.__game.scene.getScene('RunScene').scene.resume());
   await page.waitForTimeout(800);
   await page.evaluate(()=>window.__game.scene.getScene('RunScene').scene.pause());
   assert.equal(initial.gateAlpha,1);
   for(let proc=0;proc<3;proc++) {
    await page.evaluate(()=>{
     const s=window.__game.scene.getScene('RunScene');
     for(const e of s.enemies) e.image.disableBody(true,true); s.enemies=[];
     const e=window.__spawn(s.gate.x+195,s.gate.y+50);
     s.chainsOfDamnationRuntime.reset(); s.updateChainsOfDamnation(16,new Map());
    });
    await page.evaluate(()=>{window.__step(80);window.__step(80);});
    await page.screenshot({path:path.join(output,`${renderer}-${width}${reduced?'-reduced':''}-chains-active.png`)});
    await page.evaluate(async()=>{for(let i=0;i<28;i++){window.__step(80);await new Promise(r=>setTimeout(r,16));}});
   }
   await page.screenshot({path:path.join(output,`${renderer}-${width}${reduced?'-reduced':''}-chains.png`)});
   for(let proc=0;proc<3;proc++) {
    for(let charge=0;charge<4;charge++) {
     await page.evaluate(()=>{
      const s=window.__game.scene.getScene('RunScene');
      for(const e of s.enemies) e.image.disableBody(true,true);s.enemies=[];
      s.leviathan.body.reset(s.gate.x+150,s.gate.y+150);s.facing={x:0,y:1};
      window.__spawn(s.leviathan.x,s.leviathan.y+25,1);
      s.devourCooldownMs=0;s.performDevour();window.__step(16);
     });
     await page.waitForTimeout(70);
    }
    await page.evaluate(()=>{const s=window.__game.scene.getScene('RunScene');window.__spawn(s.gate.x+140,s.gate.y,1000);});
    const paused=await page.evaluate(()=>{
     const s=window.__game.scene.getScene('RunScene');
     const a=s.bastionFeast.preparingAt;const now=s.session.getSnapshot().activeTimeMs;
     s.session.setPaused(true);s.session.advance(1000);s.session.setPaused(false);
     return {preparing:a!==undefined,unchanged:now===s.session.getSnapshot().activeTimeMs};
    });
    assert.ok(paused.preparing);assert.ok(paused.unchanged);
    await page.evaluate(async()=>{for(let i=0;i<9;i++){window.__step(50);await new Promise(r=>setTimeout(r,25));}});
    await page.screenshot({path:path.join(output,`${renderer}-${width}${reduced?'-reduced':''}-feast-active.png`)});
    await page.evaluate(async()=>{for(let i=0;i<6;i++){window.__step(50);await new Promise(r=>setTimeout(r,25));}});
    await page.screenshot({path:path.join(output,`${renderer}-${width}${reduced?'-reduced':''}-feast.png`)});
    await page.evaluate(()=>window.__step(8100));
   }
   for(let proc=0;proc<3;proc++) {
    await page.evaluate(()=>{
     const s=window.__game.scene.getScene('RunScene');
     for(const e of s.enemies)e.image.disableBody(true,true);s.enemies=[];
     s.leviathan.body.reset(s.gate.x-220,s.gate.y+190);
     const point={x:s.gate.x+230,y:s.gate.y+140};
     s.addCorruption(point,100);
     window.__spawn(point.x+95,point.y);
     const born=s.broodSystem.spawn('hellspawn',point,'standard');
     s.broodSystem.slots.find(slot=>slot.id===born.id).remainingMs=1;
     s.updateBrood(1,s.session.getSnapshot().activeTimeMs);
    });
    await page.evaluate(async()=>{for(let i=0;i<19;i++){window.__step(40);await new Promise(r=>setTimeout(r,20));}});
    await page.screenshot({path:path.join(output,`${renderer}-${width}${reduced?'-reduced':''}-spores.png`)});
    await page.evaluate(async()=>{for(let i=0;i<21;i++){window.__step(40);await new Promise(r=>setTimeout(r,20));}});
   }
   const state=await page.evaluate(()=>{
    const s=window.__game.scene.getScene('RunScene');
    return {counters:Object.fromEntries(s.session.synergies.counters),gateAlpha:s.gate.alpha,trailCount:s.scorchedChains.trails.length,spores:s.doomSpores.spores.length,
     images:s.synergyPresentation.trails.filter(i=>i.visible).length,missing:s.textures.list['synergy-spores-larva']===undefined};
   });
   assert.ok(state.counters['scorched-chains'].triggers>=3,JSON.stringify(state));
   assert.equal(state.counters['bastion-feast'].triggers,3);
   assert.ok(state.counters['bastion-feast'].damage>=120);
   assert.equal(state.counters['doom-spores'].damage,72);
   assert.ok(state.counters['doom-spores'].hatched>=3,JSON.stringify(state));
   assert.equal(state.gateAlpha,1);assert.equal(state.missing,false);assert.ok(state.trailCount<=12);assert.ok(state.spores<=8);
   await page.evaluate(()=>window.__game.scene.getScene('RunScene').scene.restart());
   await page.waitForTimeout(600);
   const reset=await page.evaluate(()=>{const s=window.__game.scene.getScene('RunScene');return {burns:s.scorchedChains.burns.size,spores:s.doomSpores.spores.length,charges:s.bastionFeast.charges,active:s.session.synergies.counters.size};});
   assert.deepEqual(reset,{burns:0,spores:0,charges:0,active:0});
   assert.deepEqual(errors,[]);
   results.push({renderer,viewport,reducedMotion:reduced,muted:reduced,initial,state,reset,errors});
   const videoPath=await page.video().path();
   await context.close();
   fs.renameSync(videoPath,path.join(output,"videos",`${renderer}-${width}${reduced?"-reduced-muted":""}${process.env.SHOWCASE_ONLY?"-showcase":""}.webm`));
   console.log(`${renderer} ${width}: PASS`);
  }
 } finally {await browser.close();fs.writeFileSync(path.join(output,process.env.SHOWCASE_ONLY?'showcase.json':'smoke.json'),JSON.stringify(results,null,2)+'\n');}
})().catch(e=>{console.error(e);process.exitCode=1;});
