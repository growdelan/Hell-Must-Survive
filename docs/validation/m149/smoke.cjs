const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

async function assertStartControls(page) {
    const fullscreen = await page.locator('.fullscreen-control:visible button').boundingBox();
    const audio = await page.locator('.music-control__button').boundingBox();
    assert.ok(Math.abs(fullscreen.y - audio.y) <= 1, 'Fullscreen must align with audio');
    assert.ok(Math.abs(audio.x - fullscreen.x - fullscreen.width - 8) <= 1, 'Controls must have an 8px gap');
    assert.equal(fullscreen.width, 44);
}


(async () => {
    const browser = await chromium.launch();
    try {
        for (const renderer of (process.env.RENDERER ? [process.env.RENDERER] : ['auto', 'canvas'])) {
            for (const mobile of (process.env.MOBILE_ONLY ? [true] : [false, true])) {
                const page = await browser.newPage({
                    viewport: mobile ? { width: 844, height: 390 } : { width: 1280, height: 720 },
                    isMobile: mobile,
                    hasTouch: mobile,
                    ...(mobile ? { userAgent: "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36" } : {}),
                });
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
                const control = page.locator('.fullscreen-control:visible button');
                await control.waitFor();
                await page.waitForTimeout(800);
                await assertStartControls(page);
                await page.screenshot({ path: `/tmp/m149-${renderer}-${mobile}-menu.png` });
                if (mobile) {
                    await page.setViewportSize({ width: 390, height: 844 });
                    await page.waitForFunction(() => innerWidth === 390 && document.querySelector('.start-screen').getBoundingClientRect().width === 390);
                    await assertStartControls(page);
                    await page.screenshot({ path: `/tmp/m149-${renderer}-mobile-menu-portrait.png` });
                    await page.setViewportSize({ width: 667, height: 375 });
                    await page.waitForFunction(() => innerWidth === 667);
                }
                await control.focus();
                await page.keyboard.press('Enter');
                await page.waitForFunction(() => document.fullscreenElement === document.documentElement);
                assert.equal(await page.locator('.start-screen').count(), 1, 'Enter on fullscreen must not start a run');
                assert.equal(await control.getAttribute('aria-pressed'), 'true');
                await page.waitForFunction(() => document.querySelector('.fullscreen-control button').getAttribute('aria-disabled') === 'false');
                assert.equal(await control.evaluate(button => button === document.activeElement), true);
                if (mobile) {
                    await assertStartControls(page);
                    await page.screenshot({ path: `/tmp/m149-${renderer}-mobile-menu-landscape.png` });
                }
                await page.keyboard.press('Enter');
                await page.waitForFunction(() => document.fullscreenElement === null);
                assert.equal(await page.locator('.start-screen').count(), 1, 'Second Enter must exit fullscreen, not start a run');
                assert.equal(await control.evaluate(button => button === document.activeElement), true);
                await page.keyboard.press('Enter');
                await page.waitForFunction(() => document.fullscreenElement !== null);
                await page.getByRole('button', { name: 'JAK GRAĆ', exact: true }).click();
                assert.equal(await page.locator('.fullscreen-control:visible').count(), 1);
                await assertStartControls(page);
                assert.equal(await page.locator('.start-screen__credits:visible').count(), 1);
                await page.getByRole('button', { name: 'POWRÓT', exact: true }).click();
                await page.evaluate(() => document.exitFullscreen());
                await page.waitForFunction(() => document.querySelector('.fullscreen-control button').getAttribute('aria-pressed') === 'false');
                await control.click();
                await page.waitForFunction(() => document.fullscreenElement !== null);
                await page.getByRole('button', { name: 'GRAJ', exact: true }).click();
                await page.waitForFunction(() => window.__game.scene.isActive('RunScene'));
                await page.keyboard.press('Escape', { delay: 100 });
                await control.waitFor();
                const pausedTime = await page.evaluate(() => window.__game.registry.get('run-snapshot').activeTimeMs);
                await control.click();
                await page.waitForFunction(() => document.fullscreenElement === null);
                await page.waitForTimeout(150);
                assert.equal(await page.evaluate(() => window.__game.registry.get('pause-state').reasons.includes('manual')), true);
                assert.equal(await page.evaluate(() => window.__game.registry.get('run-snapshot').activeTimeMs), pausedTime);
                await control.click();
                await page.waitForFunction(() => document.fullscreenElement !== null);
                await control.click();
                await page.waitForFunction(() => document.fullscreenElement === null);
                await page.setViewportSize({ width: 390, height: 844 });
                await page.waitForTimeout(300);
                await page.waitForFunction(() => innerWidth === 390, null, { timeout: 3000 }).catch(async error => {
                    console.error(await page.evaluate(() => ({ width: innerWidth, height: innerHeight, canvas: document.querySelector('canvas').getBoundingClientRect().toJSON(), overflow: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > 390).map(e => [e.tagName, e.className, e.getBoundingClientRect().width]) })));
                    throw error;
                });
                if (mobile) assert.ok(await page.evaluate(() => window.__game.registry.get('pause-state').reasons.includes('portrait')));
                await page.screenshot({ path: `/tmp/m149-${renderer}-${mobile}-portrait.png` });
                await page.setViewportSize(mobile ? { width: 844, height: 390 } : { width: 1920, height: 1080 });
                await page.waitForTimeout(300);
                await control.click();
                await page.waitForFunction(() => document.fullscreenElement !== null);
                await page.waitForTimeout(150);
                const bounds = await page.locator('canvas').boundingBox();
                const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
                assert.ok(bounds.width <= viewport.width + 1 && bounds.height <= viewport.height + 1);
                assert.ok(Math.abs(bounds.width / bounds.height - 16 / 9) < 0.01);
                await page.screenshot({ path: `/tmp/m149-${renderer}-${mobile}-pause.png` });
                await control.click();
                await page.waitForFunction(() => document.fullscreenElement === null);
                await page.keyboard.press('Escape', { delay: 100 });
                await page.waitForFunction(() => !window.__game.registry.get('pause-state').paused, null, { timeout: 5000 }).catch(async error => {
                    console.error(await page.evaluate(() => ({ pause: window.__game.registry.get('pause-state'), focused: document.hasFocus(), hidden: document.hidden })));
                    throw error;
                });
                assert.equal(await page.locator('.fullscreen-control:visible').count(), 1);
                await assertStartControls(page);
                await page.evaluate(() => {
                    window.__game.scene.stop('HudScene');
                    window.__game.scene.stop('RunScene');
                    window.__game.scene.start('StartScene');
                });
                await control.waitFor();
                assert.equal(await page.locator('.fullscreen-control').count(), 1, 'Scene changes must retain one global control');
                await page.evaluate(() => {
                    document.documentElement.requestFullscreen = () => Promise.reject(new Error('Denied'));
                });
                await control.focus();
                await page.keyboard.press('Enter');
                await page.locator('.fullscreen-control p:not([hidden])').waitFor();
                assert.equal(await control.evaluate(button => button === document.activeElement), true, 'Denied request must retain focus');
                assert.equal(await control.isEnabled(), true, 'Denied request must allow retry');
                await page.evaluate(() => {
                    Object.defineProperty(document, 'fullscreenEnabled', { value: false, configurable: true });
                    Object.defineProperty(document, 'webkitFullscreenEnabled', { value: false, configurable: true });
                    document.dispatchEvent(new Event('fullscreenchange'));
                });
                assert.equal(await control.isDisabled(), true);
                assert.match(await control.textContent(), /NIEDOSTĘPNY/);
                assert.deepEqual(errors, []);
                console.log(`PASS ${renderer} ${mobile ? 'mobile emulation' : 'desktop'}`);
                await page.close();
            }
        }
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
