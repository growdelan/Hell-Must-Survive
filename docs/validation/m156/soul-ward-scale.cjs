const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');const fs=require('node:fs');
(async()=>{const browser=await chromium.launch();try{
const page=await browser.newPage({viewport:{width:1280,height:720}});
await page.route('**/src/main.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});});
await page.goto('http://127.0.0.1:5182');await page.getByRole('button',{name:'GRAJ',exact:true}).click();await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
const samples=await page.evaluate(()=>{
const s=window.__game.scene.getScene('RunScene');s.scene.pause();s.physics.world.pause();
s.session.upgradeRanks.set('devouring-maw',1);s.session.applyGateUpgrade('soul_furnace');s.session.synchronizeSynergies();s.session.addBastionWard();
const samples=[];for(const rank of [1,3]){if(rank===3){s.session.applyGateUpgrade('soul_furnace');s.session.applyGateUpgrade('soul_furnace');}
for(const time of [0,Math.PI*110,Math.PI*330,Math.PI*550]){s.session.activeTimeMs=time;s.advanceSoulFurnaceVisuals(0);samples.push({rank,time,width:s.soulWardVisual.displayWidth,height:s.soulWardVisual.displayHeight,visible:s.soulWardVisual.visible});}}
s.cameras.main.stopFollow();s.cameras.main.centerOn(s.gate.x,s.gate.y);return samples;});
for(const sample of samples){assert.ok(sample.visible);assert.ok(Math.abs(sample.width-390)<=11.0,JSON.stringify(sample));assert.ok(Math.abs(sample.height-390)<=11.0,JSON.stringify(sample));}
await page.waitForTimeout(100);await page.screenshot({path:`${__dirname}/soul-ward-scale.png`});fs.writeFileSync(`${__dirname}/soul-ward-scale.json`,JSON.stringify(samples,null,2));console.log('Soul Ward: zakres 390 ± 2,8%, brak narastania skali — PASS');
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exit(1)});
