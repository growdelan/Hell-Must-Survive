const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'); const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch(); const results=[];
try{for(const [width,height] of [[1280,720],[1920,1080],[667,375],[360,640]]){
const page=await browser.newPage({viewport:{width,height},hasTouch:width<800});
await page.route('**/src/main.ts*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('const game = new Phaser.Game(gameConfig);','const game = new Phaser.Game(gameConfig); window.__game = game;')});});
await page.goto('http://127.0.0.1:5182');await page.getByRole('button',{name:'GRAJ',exact:true}).click();await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
await page.waitForTimeout(300);
await page.evaluate(async()=>{const s=window.__game.scene.getScene('RunScene');s.scene.pause();const hud=window.__game.scene.getScene('HudScene');
const {createGateDraftOffer}=await import('/src/progression/GateDraft.ts');const {SeededRandom}=await import('/src/progression/SeededRandom.ts');
s.session.upgradeRanks.set('devouring-maw',1);s.session.applyGateUpgrade('chains_of_damnation');s.emitSnapshot();
const snapshot=s.session.getSnapshot().gateFortifications;
const cards=new Map();for(let i=1;i<40;i++)for(const c of createGateDraftOffer(snapshot,new SeededRandom(i)))cards.set(c.id,c);
window.__cards=['soul_furnace','hellfire_moat','flames_of_retaliation'].map(id=>cards.get(id));
s.session.currentGateOffer=window.__cards;s.phaseModalQueue.enqueue('gateDraft');
hud.handleGateDraftOfferChanged({cards:window.__cards,phaseName:'Krucjata'});hud.handlePauseChanged({paused:true,reasons:['gateDraft']});});
await page.waitForTimeout(400);await page.screenshot({path:`${__dirname}/gate-${width}.png`});
const layout=await page.evaluate(()=>{const c=document.querySelector('.gate-draft__cards');return {root:document.querySelector(".gate-draft").outerHTML.slice(0,180),styles:[...document.querySelectorAll(".gate-draft, #game")].map(x=>({opacity:getComputedStyle(x).opacity,visibility:getComputedStyle(x).visibility,rect:x.getBoundingClientRect().toJSON()})),scroll:c.scrollHeight,cardsHeight:c.clientHeight,previews:[...document.querySelectorAll('.gate-draft-card__synergy')].map(x=>x.textContent),overflow:[...document.querySelectorAll('.gate-draft-card')].map(x=>x.scrollHeight>x.clientHeight+2)};});
results.push({width,height,...layout});
assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.gate-draft-card')].every(x=>x.getBoundingClientRect().bottom<=innerHeight)), 'Karta poza viewportem');
await page.evaluate(()=>{const h=window.__game.scene.getScene('HudScene');h.gateDraftOverlay.show({cards:window.__cards,phaseName:'Próba dwóch wierszy'}, {soul_furnace:['↔ Uruchomi: Uczta Bastionu — impuls i osłona.','↔ Uruchomi: Rozżarzone Łańcuchy — ognisty ślad.']});});
await page.waitForTimeout(300);await page.screenshot({path:`${__dirname}/two-lines-${width}.png`});
assert.ok(await page.evaluate(()=>{const c=document.querySelector('.gate-draft__cards');return c.scrollHeight<=c.clientHeight+2&&[...document.querySelectorAll('.gate-draft-card')].every(x=>x.getBoundingClientRect().bottom<=innerHeight)}));
if(width===360)assert.ok(layout.scroll<=layout.cardsHeight+2,JSON.stringify(layout));assert.equal(layout.previews.length,2);
if(width===360)await page.locator('.gate-draft-card').nth(1).tap();else{await page.keyboard.press('2',{delay:80});}
await page.waitForTimeout(650);
assert.equal(await page.evaluate(()=>window.__game.scene.getScene('RunScene').session.getSnapshot().gateFortifications.upgrades.hellfire_moat),1);
await page.evaluate(()=>{const hud=window.__game.scene.getScene('HudScene');hud.handleGateDraftOfferChanged({cards:[],phaseName:''});hud.handlePauseChanged({paused:true,reasons:['manual']});});
await page.waitForTimeout(400);await page.screenshot({path:`${__dirname}/pause-${width}.png`});
if(width!==360){
const checks=await page.evaluate(async()=>{
const s=window.__game.scene.getScene('RunScene');const hud=window.__game.scene.getScene('HudScene');
const {availableUpgrades}=await import('/src/progression/Upgrades.ts');
s.session.applyGateUpgrade('soul_furnace');s.session.upgradeRanks.delete('devouring-maw');s.emitSnapshot();
hud.handlePauseChanged({paused:true,reasons:['levelUp']});
hud.handleUpgradeOfferChanged({cards:['devouring-maw','brood-within','second-mouth'].map(id=>({...availableUpgrades.find(x=>x.id===id),description:availableUpgrades.find(x=>x.id===id).descriptions[0],currentRank:0,nextRank:1}))});
return {texts:hud.upgradeObjects.filter(x=>x.type==='Text').map(x=>({text:x.text,bottom:x.y+x.height})),focus:document.activeElement.tagName};});
await page.waitForTimeout(400);await page.screenshot({path:`${__dirname}/upgrade-${width}.png`});
assert.ok(checks.texts.every(x=>x.bottom<=640));
await page.evaluate(()=>{const h=window.__game.scene.getScene('HudScene');h.moveCardSelection(1);});
assert.equal(await page.evaluate(()=>window.__game.scene.getScene('HudScene').selectedCardIndex),1);
await page.evaluate(async()=>{const s=window.__game.scene.getScene('RunScene');const h=window.__game.scene.getScene('HudScene');const {corruptionChoicePayload}=await import('/src/corruption/CorruptionChoices.ts');
s.session.upgradeRanks.set('brood-within',1);s.emitSnapshot();h.handleUpgradeOfferChanged({cards:[]});h.handleCorruptionChoiceChanged(corruptionChoicePayload);h.handlePauseChanged({paused:true,reasons:['corruptionChoice']});});
await page.waitForTimeout(400);await page.screenshot({path:`${__dirname}/corruption-${width}.png`});
assert.ok(await page.evaluate(()=>window.__game.scene.getScene('HudScene').upgradeObjects.filter(x=>x.type==='Text').some(x=>x.text.includes('Uruchomi: Zarodniki')&&x.y+x.height<=604)));
await page.evaluate(()=>{const s=window.__game.scene.getScene('RunScene');const h=window.__game.scene.getScene('HudScene');
const original=h.input.gamepad.getPad;h.input.gamepad.getPad=()=>({left:false,right:true,A:false,axes:[]});h.rightWasDown=false;h.updateUpgradeInput();h.input.gamepad.getPad=original;
window.__padSelection=h.selectedCardIndex;
h.handleCorruptionChoiceChanged({options:[]});s.session.upgradeRanks.set('devouring-maw',1);s.session.synchronizeSynergies();s.session.synergies.counters.get('bastion-feast').damage=36.5;s.session.synergies.counters.get('bastion-feast').wardAdded=13;
s.session.damageLeviathan(99999);s.finishRunIfNeeded(true);});
assert.equal(await page.evaluate(()=>window.__padSelection),1);
await page.waitForFunction(()=>window.__game.scene.isActive('ResultScene'));await page.waitForTimeout(400);await page.screenshot({path:`${__dirname}/result-${width}.png`});
await page.keyboard.press('r');await page.waitForFunction(()=>window.__game.scene.isActive('RunScene'));
assert.equal(await page.evaluate(()=>window.__game.scene.getScene('RunScene').session.synergies.counters.size),0);
}
await page.close();}
fs.writeFileSync(`${__dirname}/smoke.json`,JSON.stringify(results,null,2));}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
