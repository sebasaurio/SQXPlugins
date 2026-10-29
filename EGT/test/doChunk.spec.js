const fs = require('fs');
const path = require('path');
const assert = require('assert');

// Read the script block from index.html
const htmlPath = path.join(__dirname, '../index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) {
  throw new Error("Could not find script block");
}
let scriptContent = match[1];

global.Vue = {
  createApp: (options) => ({
    mount: () => {
       if (options.setup) {
           options.setup();
       }
    }
  }),
  ref: () => ({ value: null }),
  computed: () => ({ value: null }),
  onMounted: () => {},
  watch: () => {}
};

global.window = {
  matchMedia: () => ({ matches: false }),
  addEventListener: () => {}
};
global.document = {
  documentElement: {
    setAttribute: () => {}
  }
};
global.URL = {
  createObjectURL: () => {},
  revokeObjectURL: () => {}
};
global.Blob = class Blob {};

scriptContent = scriptContent.replace(
  /function processChunk\(/,
  'global.processChunk = function processChunk('
).replace(
  /function shuffle\(/,
  'global.shuffle = function shuffle('
).replace(
  /function maxStreaks\(/,
  'global.maxStreaks = function maxStreaks('
).replace(
  /function computeMetrics\(/,
  'global.computeMetrics = function computeMetrics('
).replace(
  /function equitySharpe\(/,
  'global.equitySharpe = function equitySharpe('
);

try {
  eval(scriptContent);
} catch (e) {
  console.error("Error evaluating script:", e);
}

// Now write tests for processChunk
function testProcessChunk() {
  const realPnls = [10, -5, 20, -10, 15]; // A dummy PnL array
  const N = 10;
  let done = 0;
  const CHUNK = 3;

  const distWS = [];
  const distLS = [];
  const distMaxDD = [];
  const distEqSh = [];

  // First chunk
  done = global.processChunk(realPnls, N, done, distWS, distLS, distMaxDD, distEqSh, CHUNK);

  assert.strictEqual(done, 3, 'First chunk should process exactly 3 items and return new done=3');
  assert.strictEqual(distWS.length, 3, 'Distributions should have length 3');
  assert.strictEqual(distLS.length, 3, 'Distributions should have length 3');
  assert.strictEqual(distMaxDD.length, 3, 'Distributions should have length 3');
  assert.strictEqual(distEqSh.length, 3, 'Distributions should have length 3');

  // Second chunk
  done = global.processChunk(realPnls, N, done, distWS, distLS, distMaxDD, distEqSh, CHUNK);

  assert.strictEqual(done, 6, 'Second chunk should process 3 more items and return new done=6');
  assert.strictEqual(distWS.length, 6, 'Distributions should have length 6');

  // Third chunk
  done = global.processChunk(realPnls, N, done, distWS, distLS, distMaxDD, distEqSh, CHUNK);

  assert.strictEqual(done, 9, 'Third chunk should process 3 more items and return new done=9');
  assert.strictEqual(distWS.length, 9, 'Distributions should have length 9');

  // Fourth chunk (edge case where done + CHUNK > N)
  done = global.processChunk(realPnls, N, done, distWS, distLS, distMaxDD, distEqSh, CHUNK);

  assert.strictEqual(done, 10, 'Fourth chunk should process remaining 1 item and return new done=10');
  assert.strictEqual(distWS.length, 10, 'Distributions should have exactly length N (10)');
  assert.strictEqual(distLS.length, 10, 'Distributions should have exactly length N (10)');
  assert.strictEqual(distMaxDD.length, 10, 'Distributions should have exactly length N (10)');
  assert.strictEqual(distEqSh.length, 10, 'Distributions should have exactly length N (10)');

  console.log("processChunk tests passed!");
}

testProcessChunk();
