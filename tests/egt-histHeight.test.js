const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync(path.resolve(__dirname, '../EGT/index.html'), 'utf-8');

// Extract the histHeight function using regex since it is in an HTML file
const histHeightMatch = htmlContent.match(/function histHeight\s*\([^\)]*\)\s*{[^}]*}/);

if (histHeightMatch) {
  eval(histHeightMatch[0]); // Defines histHeight in current scope

  describe('histHeight', () => {
    it('returns 2 if max is missing', () => {
        expect(histHeight(10, null)).toBe(2);
        expect(histHeight(10, undefined)).toBe(2);
    });

    it('returns 2 if max is zero or negative', () => {
        expect(histHeight(10, 0)).toBe(2);
        expect(histHeight(10, -5)).toBe(2);
    });

    it('returns proportional height based on count/max * 100', () => {
        expect(histHeight(50, 100)).toBe(50);
        expect(histHeight(20, 100)).toBe(20);
        expect(histHeight(100, 100)).toBe(100);
        expect(histHeight(75, 100)).toBe(75);
    });

    it('returns 2 if calculated height is less than 2', () => {
        expect(histHeight(1, 100)).toBe(2); // (1/100)*100 = 1, but min is 2
        expect(histHeight(1, 200)).toBe(2); // (1/200)*100 = 0.5, but min is 2
    });

    it('handles count being 0 correctly (returns 2)', () => {
        expect(histHeight(0, 100)).toBe(2); // (0/100)*100 = 0, but min is 2
    });
  });
} else {
  throw new Error("Could not find histHeight in EGT/index.html");
}
