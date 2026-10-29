const assert = require('assert');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

const jsCodeMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!jsCodeMatch) {
  throw new Error("Could not extract JS code");
}
const jsCode = jsCodeMatch[1];

const shuffleMatch = jsCode.match(/function shuffle\(arr\)\{[\s\S]*?return a;\s*\}/);
if (!shuffleMatch) {
  throw new Error("Could not extract shuffle function");
}

const shuffle = eval("(" + shuffleMatch[0] + ")");

describe('shuffle', () => {
  it('should return a new array', () => {
    const arr = [1, 2, 3];
    const result = shuffle(arr);
    assert.notStrictEqual(result, arr);
  });

  it('should contain the same elements', () => {
    const arr = [1, 2, 3, 4, 5];
    const result = shuffle(arr);
    assert.strictEqual(result.length, arr.length);
    assert.deepStrictEqual(result.sort(), arr.sort());
  });

  it('should handle empty arrays', () => {
    assert.deepStrictEqual(shuffle([]), []);
  });

  it('should handle single element arrays', () => {
    assert.deepStrictEqual(shuffle([1]), [1]);
  });

  it('should actually shuffle elements (probabilistic test)', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let isDifferent = false;
    for (let i = 0; i < 5; i++) {
        const result = shuffle(original);
        if (result.join(',') !== original.join(',')) {
            isDifferent = true;
            break;
        }
    }
    assert.strictEqual(isDifferent, true, "Array was never shuffled differently than original in 5 attempts");
  });
});
