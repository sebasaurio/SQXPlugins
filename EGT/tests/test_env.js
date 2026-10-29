const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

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

const dom = new JSDOM(modifiedHtml, { runScripts: "dangerously" });

setTimeout(() => {
    const app = dom.window.appInstance;
    console.log("App ready:", !!app);
    if(app) {
        console.log("runTest exists:", !!app.runTest);

        // Wait for next tick so analysis computes?
        dom.window.postMessage({
            type: 'ORDERS_RESPONSE',
            data: {
                orders: [
                    { Type: '1', ProfitLoss: 100 },
                    { Type: '1', ProfitLoss: -50 },
                    { Type: '1', ProfitLoss: 200 },
                    { Type: '1', ProfitLoss: -100 },
                    { Type: '1', ProfitLoss: 150 },
                    { Type: '1', ProfitLoss: 50 },
                    { Type: '1', ProfitLoss: -20 },
                    { Type: '1', ProfitLoss: 30 },
                    { Type: '1', ProfitLoss: -10 },
                    { Type: '1', ProfitLoss: 10 }
                ]
            }
        }, '*');

        setTimeout(() => {
            console.log("Analysis ready?", !!app.analysis);
            if(app.analysis) {
                app.nSims = 1000;
                app.runTest();
                console.log("Running:", app.running);
                let checkInt = setInterval(() => {
                    if (!app.running) {
                        clearInterval(checkInt);
                        console.log("Test finished! Result:", !!app.result);
                        console.log("Progress:", app.progress);
                    }
                }, 10);
            }
        }, 100);
    }
}, 500);
