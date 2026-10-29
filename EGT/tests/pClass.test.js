// Extract the function from index.html for testing
const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const pClassMatch = htmlContent.match(/function pClass\(m\)\{([^{}]*)\}/);

if (!pClassMatch) {
  throw new Error('Could not find pClass function in index.html');
}

// Create the function using eval or new Function
const pClassCode = pClassMatch[0];
const pClass = new Function('m', "return (" + pClassCode + ")(m)");

describe('pClass function', () => {
  it('should handle "high" direction correctly', () => {
    expect(pClass({ dir: 'high', p: 0.04 })).toBe('value-good');
    expect(pClass({ dir: 'high', p: 0.15 })).toBe('value-mid');
    expect(pClass({ dir: 'high', p: 0.25 })).toBe('value-bad');
  });

  it('should handle "low" (non-high) direction correctly', () => {
    expect(pClass({ dir: 'low', p: 0.04 })).toBe('value-bad');
    expect(pClass({ dir: 'low', p: 0.15 })).toBe('value-mid');
    expect(pClass({ dir: 'low', p: 0.25 })).toBe('value-good');
  });

  it('should handle edge case probabilities exactly on thresholds', () => {
    // Threshold 0.05
    expect(pClass({ dir: 'high', p: 0.05 })).toBe('value-mid'); // Because logic uses < 0.05
    expect(pClass({ dir: 'low', p: 0.05 })).toBe('value-mid');

    // Threshold 0.20
    expect(pClass({ dir: 'high', p: 0.20 })).toBe('value-bad'); // Because logic uses < 0.20
    expect(pClass({ dir: 'low', p: 0.20 })).toBe('value-good');
  });

  it('should handle boundary probabilities (0 and 1)', () => {
    expect(pClass({ dir: 'high', p: 0 })).toBe('value-good');
    expect(pClass({ dir: 'high', p: 1 })).toBe('value-bad');

    expect(pClass({ dir: 'low', p: 0 })).toBe('value-bad');
    expect(pClass({ dir: 'low', p: 1 })).toBe('value-good');
  });
});
