const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

let dom;
let app;

describe('EGT runTest function', () => {
    beforeEach((done) => {
        const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
        const vueSrc = fs.readFileSync(path.join(__dirname, '../vue.global.prod.js'), 'utf8');

        const modifiedHtml = html.replace(
            '<script src="vue.global.prod.js"></script>',
            `<script>${vueSrc}</script>
             <script>window.matchMedia = window.matchMedia || function() { return { matches: false }; };</script>`
        ).replace(
            `createApp({setup(){`,
            `window.appMount = createApp({setup(){`
        ).replace(
            `}}).mount('#app');`,
            `}}); window.appInstance = window.appMount.mount('#app');`
        );

        dom = new JSDOM(modifiedHtml, { runScripts: "dangerously" });

        setTimeout(() => {
            app = dom.window.appInstance;
            done();
        }, 100);
    });

    test('should not run if analysis is missing', () => {
        app.runTest();
        expect(app.running).toBe(false);
    });

    test('should set running to true when started', (done) => {
        dom.window.postMessage({
            type: 'ORDERS_RESPONSE',
            data: {
                orders: Array.from({length: 10}, (_, i) => ({ Type: '1', ProfitLoss: (i%2===0 ? 10 : -10) }))
            }
        }, '*');

        setTimeout(() => {
            expect(app.analysis).toBeTruthy();

            app.runTest();
            expect(app.running).toBe(true);

            done();
        }, 100);
    });

    test('should process permutations in chunks and update progress', (done) => {
        dom.window.postMessage({
            type: 'ORDERS_RESPONSE',
            data: {
                orders: Array.from({length: 10}, (_, i) => ({ Type: '1', ProfitLoss: (i%2===0 ? 10 : -10) }))
            }
        }, '*');

        setTimeout(() => {
            app.nSims = 400; // CHUNK size is 200, so this needs multiple ticks
            app.runTest();

            // Check immediately after first chunk (synchronously executed in runTest)
            expect(app.progress).toBe(50); // 200/400 * 100

            done();
        }, 100);
    });

    test('should compute correct permutation results after simulation finishes', (done) => {
        dom.window.postMessage({
            type: 'ORDERS_RESPONSE',
            data: {
                // Alternating sequence, has very specific drawdown and streaks
                orders: Array.from({length: 10}, (_, i) => ({ Type: '1', ProfitLoss: (i%2===0 ? 100 : -50) }))
            }
        }, '*');

        setTimeout(() => {
            app.nSims = 100; // Small number for fast test
            app.runTest();

            const checkInt = setInterval(() => {
                if (!app.running) {
                    clearInterval(checkInt);
                    expect(app.result).toBeTruthy();
                    expect(app.result.metrics.length).toBe(4);

                    expect(app.result.metrics[0].key).toBe('ws');
                    expect(app.result.metrics[1].key).toBe('ls');
                    expect(app.result.metrics[2].key).toBe('dd');
                    expect(app.result.metrics[3].key).toBe('eq');

                    expect(app.progress).toBe(100);
                    expect(app.result.overallPass).toBeDefined();
                    expect(app.result.histWS.bins.length).toBe(30);
                    expect(app.result.histLS.bins.length).toBe(30);
                    expect(app.result.histDD.bins.length).toBe(30);
                    expect(app.result.histEq.bins.length).toBe(30);
                    done();
                }
            }, 10);
        }, 100);
    });
});
