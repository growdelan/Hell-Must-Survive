const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch();
    try {
        for (const preset of [true, false]) {
            const page = await browser.newPage();
            await page.route('**/src/main.ts*', async route => {
                const response = await route.fetch();
                await route.fulfill({response, body: (await response.text()).replace(
                    'const game = new Phaser.Game(gameConfig);',
                    'const game = new Phaser.Game(gameConfig); window.__game = game;')});
            });
            await page.goto('http://127.0.0.1:5182/' + (preset ? '?synergyPreset=chains' : ''));
            await page.getByRole('button', {name: 'GRAJ', exact: true}).click();
            await page.waitForFunction(() => window.__game.scene.isActive('RunScene'));
            await page.waitForTimeout(200);
            assert.equal(await page.evaluate(() => window.__game.scene.getScene('RunScene').session.synergies.has('scorched-chains')), preset);
            await page.close();
        }
        console.log('PASS: preset activates Scorched Chains on start; ordinary run does not receive synergy.');
    } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exit(1);});
