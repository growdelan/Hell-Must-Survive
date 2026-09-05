const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
    const browser = await chromium.launch();
    const results = [];
    for (const renderer of ['auto', 'canvas']) {
        for (const [series, ports] of [[1, [5176, 5175]], [2, [5175, 5176]]]) {
            for (const port of ports) {
                const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                await page.route('**/src/main.ts*', async route => {
                    const response = await route.fetch();
                    await route.fulfill({ response, body: (await response.text()).replace(
                        'const game = new Phaser.Game(gameConfig);',
                        'const game = new Phaser.Game(gameConfig); window.__game = game;',
                    ) });
                });
                await page.goto(`http://127.0.0.1:${port}/?renderer=${renderer}`);
                await page.getByRole('button', { name: 'GRAJ', exact: true }).click();
                await page.waitForTimeout(800);
                const data = await page.evaluate(() => new Promise((resolve, reject) => {
                    const game = window.__game;
                    game.loop.stop();
                    game.scene.stop('HudScene');
                    game.scene.stop('RunScene');
                    game.scene.start('RunScene', { seed: 42 });
                    game.scene.start('HudScene');
                    const run = game.scene.getScene('RunScene');
                    const delta = 1000 / 60;
                    let frame = 0;
                    let previousWallTime;
                    const intervals = [];
                    const checkpoints = [];
                    const step = () => {
                        try {
                            frame++;
                            game.step(frame * delta, delta);
                            // Include completed GPU work, not only asynchronous command submission.
                            if (game.renderer.gl) game.renderer.gl.finish();
                            const wallTime = performance.now();
                            if (frame > 300) intervals.push(wallTime - previousWallTime);
                            previousWallTime = wallTime;
                            if (frame % 300 === 0) {
                                const snapshot = run.session.getSnapshot();
                                checkpoints.push({ frame, activeTimeMs: snapshot.activeTimeMs,
                                    seed: snapshot.seed, phase: snapshot.phase,
                                    leviathanHp: snapshot.leviathanHp, gateHp: snapshot.gateHp,
                                    enemyCount: run.enemies.length,
                                    enemies: run.enemies.map(e => ({role:e.role,hp:e.hp})),
                                });
                            }
                            if (frame < 900) requestAnimationFrame(step);
                            else {
                                const sorted = [...intervals].sort((a,b) => a-b);
                                resolve({ median: sorted[300], p95: sorted[570], intervals, checkpoints,
                                    renderer: game.renderer.type });
                            }
                        } catch (error) { reject(error); }
                    };
                    requestAnimationFrame(step);
                }));
                assert.deepEqual(errors, []);
                assert.equal(data.intervals.length, 600);
                assert(Math.abs(data.checkpoints[0].activeTimeMs - 5000) < 0.01);
                assert(Math.abs(data.checkpoints[2].activeTimeMs - 15000) < 0.01);
                results.push({ series, version: port === 5176 ? 'before' : 'after', ...data });
                fs.writeFileSync(process.argv[2] || 'm146-performance.json', JSON.stringify(results, null, 2));
                console.log(JSON.stringify({ series, port, renderer: data.renderer,
                    median: data.median, p95: data.p95, checkpoints: data.checkpoints.map(({enemies,...c})=>c) }));
                await page.close();
            }
        }
    }
    for (const renderer of [1, 2]) {
        const runs = results.filter(r => r.renderer === renderer);
        for (const run of runs) assert.deepEqual(run.checkpoints, runs[0].checkpoints);
    }
    console.log('PASS: identical simulation checkpoints across versions and repetitions');
    await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
