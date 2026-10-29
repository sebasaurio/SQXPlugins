const fs = require('fs');
const path = require('path');

// Read the index.html content to extract maxStreaks function
const indexHtmlContent = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf-8');

// Extract the maxStreaks function
const maxStreaksMatch = indexHtmlContent.match(/function maxStreaks\([^)]*\)\s*\{[\s\S]*?return\{mw,ml\};\n\}/);

let extractedMaxStreaks;
if (maxStreaksMatch) {
  // Use eval to create a closure and return the function to avoid naming conflicts if defined globally
  extractedMaxStreaks = eval(`(${maxStreaksMatch[0]})`);
} else {
  throw new Error('maxStreaks function not found in index.html');
}

describe('maxStreaks', () => {
  it('should return { mw: 0, ml: 0 } for an empty array', () => {
    expect(extractedMaxStreaks([])).toEqual({ mw: 0, ml: 0 });
  });

  it('should calculate the maximum win streak correctly', () => {
    expect(extractedMaxStreaks([1, 1, 1, -1, 1, 1])).toEqual({ mw: 3, ml: 1 });
  });

  it('should calculate the maximum loss streak correctly', () => {
    expect(extractedMaxStreaks([-1, -1, -1, 1, -1, -1])).toEqual({ mw: 1, ml: 3 });
  });

  it('should handle a mix of wins and losses', () => {
    const pnls = [10, -5, -2, 8, 4, 3, -1, -1, -1, -1, 5];
    expect(extractedMaxStreaks(pnls)).toEqual({ mw: 3, ml: 4 });
  });

  it('should reset streaks when encounters 0', () => {
    expect(extractedMaxStreaks([1, 1, 0, 1, 1, 1])).toEqual({ mw: 3, ml: 0 });
    expect(extractedMaxStreaks([-1, -1, 0, -1, -1, -1])).toEqual({ mw: 0, ml: 3 });
  });

  it('should handle all zeros', () => {
    expect(extractedMaxStreaks([0, 0, 0])).toEqual({ mw: 0, ml: 0 });
  });

  it('should handle all positive numbers', () => {
    expect(extractedMaxStreaks([1, 2, 3, 4, 5])).toEqual({ mw: 5, ml: 0 });
  });

  it('should handle all negative numbers', () => {
    expect(extractedMaxStreaks([-1, -2, -3, -4, -5])).toEqual({ mw: 0, ml: 5 });
  });
});
