const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [reducedMotion, width, height] of [['no-preference',1280,720], ['reduce',1280,720], ['no-preference',667,375]]) {
            const page = await browser.newPage({viewport:{width,height}, reducedMotion});
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.route('**/src/main.ts*', async route => {
                const response = await route.fetch();
                await route.fulfill({response, body:(await response.text()).replace(
                    'const game = new Phaser.Game(gameConfig);',
                    'const game = new Phaser.Game(gameConfig); window.__game = game;')});
            });
            await page.goto('http://127.0.0.1:5182/?synergyPreset=chains');
            await page.getByRole('button', {name:'GRAJ',exact:true}).click();
            await page.waitForFunction(() => window.__game.scene.isActive('RunScene'));
            await page.evaluate(() => {
                const s = window.__game.scene.getScene('RunScene');
                s.scene.pause(); s.physics.world.pause();
                s.cameras.main.stopFollow(); s.cameras.main.centerOn(s.gate.x, s.gate.y);
                const e = s.spawnEnemy('penitent', s.gate.x + 240, s.gate.y + 20);
                e.hp = 1000;
                window.__victim = e;
                s.chainsOfDamnationRuntime.reset();
                s.updateChainsOfDamnation(0, new Map());
            });
            const inspect = () => page.evaluate(() => {
                const s = window.__game.scene.getScene('RunScene');
                const e = window.__victim;
                const v = s.chainsPresentation.visuals.find(v => v.effect?.targetId === e.id);
                return {hp:e.hp, bodyX:e.image.x, alpha:e.image.alpha, elapsed:v.elapsed,
                    proxy:v.victim.visible, proxyX:v.victim.x, hookX:v.hook.x,
                    links:v.links.filter(l => l.visible).length, hot:v.ignited};
            });
            const start = await inspect();
            assert.equal(start.hot, true);
            assert.ok(start.hp < 1000);
            if (reducedMotion === 'no-preference') {
                assert.equal(start.proxy, true);
                assert.ok(start.proxyX > start.bodyX + 10);
                assert.equal(start.alpha, 0);
            } else {
                assert.equal(start.proxy, false);
                assert.equal(start.alpha, 1);
            }
            for (const [delta, label] of [[90,'catch'],[100,'pull'],[110,'settle'],[160,'end']]) {
                await page.evaluate(delta => window.__game.scene.getScene('RunScene').chainsPresentation.update(delta), delta);
                const state = await inspect();
                assert.equal(state.hp, start.hp, 'presentation must not deal damage');
                assert.equal(state.bodyX, start.bodyX, 'presentation must not move physics body');
                await page.screenshot({path:`${__dirname}/chains-vfx-${reducedMotion}-${width}-${label}.png`});
                if (label === 'catch') {
                    assert.ok(state.links >= (reducedMotion === 'reduce' ? 1 : 2));
                    if (reducedMotion === 'no-preference') assert.equal(state.proxyX, start.proxyX);
                }
                if (label === 'pull' && reducedMotion === 'no-preference') {
                    assert.ok(state.proxyX < start.proxyX && state.proxyX > state.bodyX);
                }
                if (label === 'end') {
                    assert.equal(state.alpha, 1);
                    assert.equal(state.proxy, false);
                    assert.equal(state.links, 0);
                }
            }
            await page.evaluate(() => {
                const s = window.__game.scene.getScene('RunScene'), e = window.__victim;
                e.image.x += 90;
                s.chainsOfDamnationRuntime.reset();
                s.updateChainsOfDamnation(0,new Map());
            });
            const paused = await inspect();
            await page.waitForTimeout(150);
            assert.deepEqual(await inspect(), paused, 'scene pause freezes chain animation');
            await page.evaluate(() => {
                const s = window.__game.scene.getScene('RunScene');
                window.__victim.hp = 0;
                s.chainsPresentation.update(16);
            });
            assert.equal((await inspect()).proxy,false,'dead target must not leave a visible proxy');
            assert.equal((await inspect()).alpha,1,'dead sprite must be restored before pool reuse');
            assert.ok(await page.evaluate(() => window.__game.scene.getScene('RunScene').chainsPresentation.visuals.some(v => v.hook.visible)), 'mid-animation death preserves the hit effect');
            await page.evaluate(() => window.__game.scene.getScene('RunScene').chainsPresentation.update(500));
            assert.equal(await page.evaluate(() => window.__game.scene.getScene('RunScene').chainsPresentation.visuals.some(v => v.hook.visible)), false);
            assert.deepEqual(errors, []);
            await page.close();
        }
        console.log('PASS: catch/pull/settle, preserved body and HP, pause, death cleanup, reduced motion, no page errors.');
    } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exit(1);});
