const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch();
    try {
        for (const width of [1440, 390]) {
            const page = await browser.newPage({ viewport: { width, height: 900 } });
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.goto('http://127.0.0.1:5181/docs/validation/m151/index.html');
            await page.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
            const state = await page.evaluate(async () => {
                const audio = [...document.querySelectorAll('audio')];
                await Promise.all(audio.map(element => new Promise((resolve, reject) => {
                    if (element.readyState >= 1) return resolve();
                    element.onloadedmetadata = resolve;
                    element.onerror = reject;
                })));
                return { overflow: document.documentElement.scrollWidth > innerWidth,
                    durations: audio.map(element => element.duration) };
            });
            assert.equal(state.overflow, false);
            assert.equal(state.durations.length, 3);
            assert.ok(state.durations.every(duration => duration > 0 && duration < 0.81));
            assert.deepEqual(errors, []);
            await page.screenshot({ path: `/tmp/m151-presentation-${width}.png`, fullPage: true });
            console.log(`${width}px: images, audio metadata, overflow, pageerror PASS`, state.durations);
            await page.close();
        }
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
