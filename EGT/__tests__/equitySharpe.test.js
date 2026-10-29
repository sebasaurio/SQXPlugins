const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

// Extract the equitySharpe function using regex
const match = htmlContent.match(/function equitySharpe\s*\([\s\S]*?return std>0\?\(mean\/std\)\*Math\.sqrt\(n\):0;\s*\}/);
if (!match) {
    throw new Error('Function equitySharpe not found');
}
eval(match[0]);

describe('equitySharpe', () => {
    it('should return 0 for an empty array', () => {
        expect(equitySharpe([])).toBe(0);
    });

    it('should return 0 for an array with zero standard deviation', () => {
        expect(equitySharpe([100])).toBe(0);
    });

    it('should handle negative equity boundary correctly', () => {
        expect(equitySharpe([-10000, 100])).toBe(0);
    });

    it('should calculate the expected value for two identical positive trades', () => {
        const expected = (0.009950495 / 0.000049505) * Math.sqrt(2);
        expect(equitySharpe([100, 100])).toBeCloseTo(expected, 2);
    });

    it('should correctly handle a mix of positive and negative trades', () => {
        const res = equitySharpe([500, -200, 300, -100]);
        expect(res).toBeGreaterThan(0);
    });

    it('should handle a mix of large positive and negative trades', () => {
        const res = equitySharpe([1000, -500, 2000, -1000]);
        expect(res).toBeGreaterThan(0);
    });

    it('should return a negative value if average returns are negative', () => {
        const res = equitySharpe([-500, -500, -500]);
        expect(res).toBeLessThan(0);
    });
});
