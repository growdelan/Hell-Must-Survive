const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5182/?synergyPreset=all');
        await page.getByRole('button', { name: 'GRAJ', exact: true }).click();
        const panel = page.locator('.run-collection__panel');
        const content = panel.locator('.run-collection__content');
        const close = page.getByRole('button', { name: 'Zamknij ×', exact: true });
        const title = panel.locator('h2');
        await page.getByRole('button', { name: 'Synergie', exact: true }).click();
        await page.keyboard.press('Tab');
        assert.equal(await content.evaluate(node => node === document.activeElement), true);
        await page.keyboard.press('Shift+Tab');
        assert.equal(await close.evaluate(node => node === document.activeElement), true);
        assert.equal(await title.textContent(), 'Odkryte synergie');
        await page.keyboard.press('Enter');
        assert.equal(await panel.isVisible(), false);

        await page.keyboard.down('Tab');
        assert.equal(await title.textContent(), 'Twój build');
        await page.keyboard.down('ShiftLeft');
        assert.equal(await title.textContent(), 'Odkryte synergie');
        await page.keyboard.up('ShiftLeft');
        assert.equal(await title.textContent(), 'Twój build');
        await page.keyboard.up('Tab');
        assert.equal(await panel.isVisible(), false);
        await page.keyboard.down('ShiftLeft');
        assert.equal(await panel.isVisible(), true);
        await page.keyboard.up('ShiftLeft');
        assert.equal(await panel.isVisible(), false);
        for (const [width, height] of [[1000, 1000], [1600, 600], [667, 375], [1280, 720]]) {
            await page.setViewportSize({ width, height });
            await page.getByRole('button', { name: 'Build', exact: true }).click();
            await page.waitForTimeout(250);
            const bounds = await page.evaluate(() => {
                const rect = selector => {
                    const r = document.querySelector(selector).getBoundingClientRect();
                    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, height: r.height };
                };
                return { canvas: rect('#game canvas'), dock: rect('.run-collection__dock'), panel: rect('.run-collection__panel') };
            });
            for (const r of [bounds.dock, bounds.panel]) {
                assert.ok(r.left >= bounds.canvas.left - 1 && r.right <= bounds.canvas.right + 1);
                assert.ok(r.top >= bounds.canvas.top - 1 && r.bottom <= bounds.canvas.bottom + 1);
            }
            assert.ok(bounds.dock.top >= bounds.canvas.top + bounds.canvas.height * 0.17);
            await close.click();
        }
        assert.deepEqual(errors, []);
        console.log('PASS: panel focus navigation, keyboard close, held previews and overlapping keys');
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
