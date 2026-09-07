const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const [width,height] of [[1280,720],[667,375]]) {
   const page=await browser.newPage({viewport:{width,height}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/src/main.ts*',async route=>{
    const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});
   });
   const start=async()=>{await page.goto('http://127.0.0.1:5190');await page.getByRole('button',{name:'GRAJ',exact:true}).click();await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));};
   const giveGate=async id=>page.evaluate(id=>{const s=window.__game.scene.getScene('RunScene');s.session.applyGateUpgrade(id);s.emitSnapshot();},id);
   const imagesReady=async()=>{await page.waitForFunction(()=>[...document.querySelectorAll('.run-collection img')].every(i=>i.complete&&i.naturalWidth>0));};
   const unknown=()=>page.locator('.run-collection__unknown').count();
   await start();
   await page.getByRole('button',{name:'Synergie',exact:true}).click();
   assert.equal(await unknown(),6);
   assert.equal(await page.getByRole('dialog').innerText().then(t=>t.includes('Rozżarzone Łańcuchy')),false);
   const active=()=>page.evaluate(()=>window.__game.scene.getScene('RunScene').session.getSnapshot().activeTimeMs);
   const before=await active();await page.waitForTimeout(200);assert.equal(await active(),before);
   await giveGate('chains_of_damnation');assert.equal(await unknown(),5);
   await imagesReady();await page.screenshot({path:`${__dirname}/partial-${width}.png`});
   await start();
   await page.getByRole('button',{name:'Synergie',exact:true}).click();
   assert.equal(await unknown(),5,'discovery survives reload');
   await giveGate('hellfire_moat');assert.equal(await unknown(),4);
   assert.ok((await page.getByRole('dialog').innerText()).includes('Rozżarzone Łańcuchy'));
   assert.ok((await page.getByRole('dialog').innerText()).includes('do skompletowania'));
   assert.equal(await page.evaluate(()=>window.__game.scene.getScene('RunScene').session.synergies.has('scorched-chains')),false);
   await imagesReady();await page.screenshot({path:`${__dirname}/discovered-${width}.png`});
   await page.getByRole('button',{name:'Build',exact:true}).click();
   await page.evaluate(()=>{
    const s=window.__game.scene.getScene('RunScene');
    s.session.upgradeRanks.set('devouring-maw',3);
    s.session.gluttonyAwakened=true;s.session.ascendantPath='gluttony';s.emitSnapshot();
   });
   const build=await page.getByRole('dialog').innerText();
   assert.ok(build.includes('Poziom 3/3 • MAX'));
   assert.ok(build.includes('ASCENDANT • The Endless Maw'));
   await imagesReady();await page.screenshot({path:`${__dirname}/build-${width}.png`});
   assert.equal(await page.evaluate(()=>{const r=document.querySelector('.run-collection__panel').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),true);
   await page.keyboard.press('Escape',{delay:60});
   assert.equal(await page.getByRole('dialog').count(),0);
   assert.equal(await page.evaluate(()=>window.__game.scene.getScene('RunScene').pauseReasons.has('collection')),false);
   await page.keyboard.press('p',{delay:60});await page.waitForTimeout(100);
   await page.getByRole('button',{name:'Build',exact:true}).click();
   await page.getByRole('button',{name:'Zamknij ×'}).click();
   assert.equal(await page.evaluate(()=>window.__game.scene.getScene('RunScene').pauseReasons.has('manual')),true,'closing collection preserves manual pause');
   await page.getByRole('button',{name:'Build',exact:true}).click();
   await page.evaluate(()=>window.__game.scene.getScene('RunScene').setPauseReason('levelUp',true));
   assert.equal(await page.getByRole('dialog').count(),0,'choice takes priority');
   assert.equal(await page.evaluate(()=>window.__game.scene.getScene('RunScene').pauseReasons.has('collection')),false);
   assert.equal(await page.getByRole('button',{name:'Build',exact:true}).count(),0);
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('PASS: fresh unknowns, persistent partial/cross-run recipe, current-run activation separate, build MAX/ASCENDANT, pause/Escape, bounds desktop/mobile, no page errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
