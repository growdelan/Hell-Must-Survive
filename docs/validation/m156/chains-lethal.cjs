const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
    const browser = await chromium.launch();
    const results = [];
    try {
        for (const wounded of [false, true]) {
            const page = await browser.newPage({viewport:{width:1280,height:720}});
            await page.route('**/src/main.ts*', async route => {
                const response = await route.fetch();
                await route.fulfill({response,body:(await response.text()).replace(
                    'const game = new Phaser.Game(gameConfig);',
                    'const game = new Phaser.Game(gameConfig); window.__game = game;')});
            });
            await page.goto('http://127.0.0.1:5182/?synergyPreset=chains');
            await page.getByRole('button',{name:'GRAJ',exact:true}).click();
            await page.waitForFunction(() => window.__game.scene.isActive('RunScene'));
            const initialHp = await page.evaluate(wounded => {
                const s = window.__game.scene.getScene('RunScene');
                s.cameras.main.stopFollow(); s.cameras.main.centerOn(s.gate.x,s.gate.y);
                const e = s.spawnEnemy('penitent',s.gate.x+240,s.gate.y+20);
                const initialHp = e.hp;
                if(wounded) e.hp = 12;
                s.chainsOfDamnationRuntime.reset();
                window.__samples=[];
                s.events.on('postupdate',()=>{
                    const v=s.chainsPresentation.visuals.find(v=>v.effect?.targetId===e.id);
                    if(v) window.__samples.push({elapsed:v.elapsed,alive:e.hp>0,
                        hook:v.hook.visible,proxy:v.victim.visible,links:v.links.filter(l=>l.visible).length});
                });
                return initialHp;
            }, wounded);
            assert.equal(initialHp,45,'normal penitent HP');
            await page.waitForTimeout(130);
            await page.screenshot({path:`${__dirname}/chains-lethal-${wounded?'wounded':'normal'}.png`});
            await page.waitForFunction(() => window.__samples.some(s=>s.elapsed===460), undefined, {timeout:5000});
            const samples=await page.evaluate(()=>window.__samples);
            assert.ok(samples.some(s=>s.hook && s.links>1),'readable chain in live run');
            if(wounded) {
                assert.ok(samples.some(s=>!s.alive && s.hook && s.elapsed>=90),'lethal hit keeps VFX');
                assert.ok(samples.every(s=>!s.proxy),'no living proxy after lethal hit');
            }
            assert.ok(samples.some(s=>s.elapsed===460 && !s.hook && s.links===0),'VFX expires');
            results.push({wounded,initialHp,samples});
            await page.close();
        }
        fs.writeFileSync(`${__dirname}/chains-lethal.json`,JSON.stringify(results,null,2));
        console.log('PASS: real-time normal-HP run with moat, lethal hit VFX, no resurrection, bounded expiry.');
    } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
