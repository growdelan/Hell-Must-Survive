const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        await page.route('**/src/main.ts*', async route => {
            const response = await route.fetch();
            await route.fulfill({ response, body: (await response.text()).replace(
                'const game = new Phaser.Game(gameConfig);',
                'const game = new Phaser.Game(gameConfig); window.__game = game;',
            ) });
        });
        await page.goto('http://127.0.0.1:5182');
        await page.getByRole('button', { name: 'GRAJ', exact: true }).click();
        await page.waitForFunction(() => window.__game.scene.isActive('RunScene'));
        const paused = () => page.evaluate(() => window.__game.scene.getScene('RunScene').pauseReasons.has('manual'));
        const enter = async () => {
            await page.evaluate(() => document.documentElement.requestFullscreen());
            await page.waitForFunction(() => !!document.fullscreenElement);
            await page.waitForTimeout(100);
        };
        const exit = async () => {
            await page.evaluate(() => document.exitFullscreen());
            await page.waitForFunction(() => window.__game.scene.getScene('RunScene').pauseReasons.has('manual'));
        };
        await enter();
        assert.equal(await paused(), false, 'enter must not pause');
        await page.keyboard.press('p', { delay: 60 });
        await page.waitForTimeout(100);
        assert.equal(await paused(), true);
        assert.equal(await page.evaluate(() => !!document.fullscreenElement), true);
        await page.keyboard.press('p', { delay: 60 });
        await page.waitForTimeout(100);
        assert.equal(await paused(), false);
        await exit();
        const before = await page.evaluate(() => window.__game.scene.getScene('RunScene').session.getSnapshot().activeTimeMs);
        // Exercise a browser that also delivers Escape after fullscreenchange.
        await page.keyboard.press('Escape', { delay: 60 });
        await page.waitForTimeout(350);
        assert.equal(await paused(), true, 'exit Escape must not resume');
        assert.equal(await page.evaluate(() => window.__game.scene.getScene('RunScene').session.getSnapshot().activeTimeMs), before);
        await enter();
        await exit();
        await page.evaluate(() => document.dispatchEvent(new Event('webkitfullscreenchange')));
        await page.waitForTimeout(350);
        assert.equal(await paused(), true, 'already paused and duplicate event must stay paused');
        await page.keyboard.press('Escape', { delay: 60 });
        await page.waitForTimeout(100);
        assert.equal(await paused(), false, 'ordinary windowed Escape must resume');
        await page.keyboard.press('Escape', { delay: 60 });
        await page.waitForTimeout(100);
        assert.equal(await paused(), true, 'ordinary windowed Escape must pause');
        console.log('PASS: fullscreen enter/exit, P, duplicate event, Escape race, frozen active time, windowed Escape.');
        console.log('Real Fullscreen API in headless Chromium; physical browser Escape exit requires manual confirmation.');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exit(1); });
