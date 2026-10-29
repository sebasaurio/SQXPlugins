const fs = require('fs');
const path = require('path');

// Read the index.html file
const htmlContent = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

// Extract the normalizeSymbol function dynamically to test the actual source code
const match = htmlContent.match(/function normalizeSymbol\(sym\)\s*\{[\s\S]*?\n\s*\}/);

if (!match) {
    throw new Error('Could not find normalizeSymbol function in index.html');
}

// Evaluate the extracted function so it's available in this scope
eval(match[0]);

describe('normalizeSymbol', () => {
    it('returns empty string for null/undefined/empty', () => {
        expect(normalizeSymbol(null)).toBe('');
        expect(normalizeSymbol(undefined)).toBe('');
        expect(normalizeSymbol('')).toBe('');
    });

    it('converts to uppercase', () => {
        expect(normalizeSymbol('eurusd')).toBe('EURUSD');
    });

    it('removes non-alphanumeric characters', () => {
        expect(normalizeSymbol('EUR/USD')).toBe('EURUSD');
        expect(normalizeSymbol('BTC-USD')).toBe('BTCUSD');
        expect(normalizeSymbol('SPX500!')).toBe('SPX500');
    });

    it('handles numbers correctly', () => {
        expect(normalizeSymbol(123)).toBe('123');
        expect(normalizeSymbol('US30')).toBe('US30');
    });
});
