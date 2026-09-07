const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch();
    try {
        for (const viewport of [{ width: 1280, height: 720 }, { width: 667, height: 375 }]) {
            const renderer = 'auto';
            const page = await browser.newPage({ viewport, isMobile: viewport.width < 700, hasTouch: viewport.width < 700 });
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.route('**/src/main.ts*', async route => {
                const response = await route.fetch();
                await route.fulfill({ response, body: (await response.text()).replace(
                    'const game = new Phaser.Game(gameConfig);',
                    'const game = new Phaser.Game(gameConfig); window.__game = game;',
                ) });
            });
            await page.goto(`${process.env.GAME_URL || 'http://127.0.0.1:5180'}/?renderer=${renderer}`);
            await page.getByRole('button', { name: 'GRAJ', exact: true }).click();
            await page.waitForFunction(() => window.__game.scene.isActive('RunScene'));
            await page.waitForTimeout(500);
            for (const [name, x, y, behind] of [
                ['front', 0, 250, false],
            ]) {
                const state = await page.evaluate(({ x, y }) => {
                    const scene = window.__game.scene.getScene('RunScene');
                    scene.physics.world.pause();
                    scene.leviathan.body.reset(scene.gate.x + x, scene.gate.y + y);
                    scene.syncLeviathanGateOcclusion();
                    scene.hellfireMoatVisual.update(3, true, 2000);
                    scene.corruptionActionVfx.beginFrame(2000);
                    scene.corruptionActionVfx.renderUnder('abyssal-range', scene.leviathan, 165, 0.48);
                    scene.cameras.main.stopFollow();
                    scene.cameras.main.centerOn(scene.gate.x, scene.gate.y);
                    scene.scene.pause();
                    return { depth: scene.leviathan.depth, alpha: scene.gate.alpha,
                        auraDepth: scene.groundAuraGraphics.depth,
                        groundDepths: [scene.hellfireMoatVisual.ground.depth,
                            ...scene.hellfireMoatVisual.flames.map(flame => flame.depth),
                            ...scene.corruptionActionVfx.persistentEffects.filter(effect => effect.visible).map(effect => effect.depth)] };
                }, { x, y });
                assert.equal(state.alpha, 1, `${name}: gate must remain opaque`);
                assert.equal(state.depth, behind ? 0.72 : 3, name);
                assert.ok(state.auraDepth < state.depth, `${name}: aura covers player`);
                assert.ok(state.groundDepths.every(depth => depth < state.depth), `${name}: ground effect covers player`);
                await page.screenshot({ path: require('node:path').join(__dirname, viewport.width < 700 ? 'arena-mobile.png' : 'arena-desktop.png') });
            }
            assert.deepEqual(errors, []);
            console.log(`${viewport.width}×${viewport.height}: arena capture PASS`);
            await page.close();
        }
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
