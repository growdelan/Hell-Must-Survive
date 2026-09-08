const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'); const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch(); const results=[];
try {for(const renderer of ['webgl','canvas']) for(const width of [1280,844]) {
const page=await browser.newPage({viewport:{width,height:width===1280?720:390},hasTouch:width===844,reducedMotion:width===844?'reduce':'no-preference'});
const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
await page.route('**/src/main.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});});
await page.goto(`http://127.0.0.1:5182/?renderer=${renderer}&synergyPreset=artillery`);
await page.getByRole('button',{name:'GRAJ',exact:true}).click();await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
const result=await page.evaluate(async()=>{
const s=window.__game.scene.getScene('RunScene');s.scene.pause();s.physics.world.pause();for(const e of s.enemies)e.image.disableBody(true,true);s.enemies=[];
s.infernalArtilleryRuntime.reset();s.session.setPaused(false);s.session.synchronizeSynergies();s.leviathan.body.reset(s.gate.x+180,s.gate.y+210);
const e=s.spawnEnemy('penitent',s.gate.x+170,s.gate.y+150);e.hp=1000;
s.addCorruption(e.image,100);s.updateInfernalArtillery(0,new Map([[e.id,e.image]]));s.updateInfernalArtillery(1000,new Map([[e.id,e.image]]));
const counter=s.session.synergies.counters.get('living-artillery');const eggs=s.livingArtillery.units.length;
s.session.advance(816);s.updateSynergies(816,s.session.getSnapshot().activeTimeMs);s.captureSynergyPoolPeaks();s.emitSnapshot();
s.synergyPresentation.update(s.session.getSnapshot().activeTimeMs,s.session.synergies,s.scorchedChains,s.bastionFeast,s.doomSpores,s.getBroodTargets(),true,s.livingArtillery);
const on={counter:{...counter},eggs,units:s.livingArtillery.units.length,ledger:s.outgoingDamageLedger?.snapshot()};
s.session.synergies.enabled=false;const before=e.hp;s.session.advance(1000);s.updateSynergies(1000,s.session.getSnapshot().activeTimeMs);
return {...on,disabledDamage:before-e.hp};});
console.log(JSON.stringify(result));assert.equal(result.eggs,1);assert.equal(result.counter.hatched,1);assert.ok(result.counter.damage>0);assert.equal(result.disabledDamage,0);assert.equal(result.units,1);
await page.screenshot({path:`${__dirname}/${renderer}-${width}.png`});
await page.getByRole('button',{name:'Synergie',exact:true}).click();await page.screenshot({path:`${__dirname}/${renderer}-${width}-collection.png`});
assert.equal(await page.getByText(/Żywa Artyleria —/).count(),1);assert.deepEqual(errors,[]);results.push({renderer,width,...result,errors});await page.close();
}}finally{await browser.close();fs.writeFileSync(`${__dirname}/smoke.json`,JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exit(1)});
