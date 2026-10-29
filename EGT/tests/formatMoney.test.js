const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, '../index.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

// More robust regex to find formatMoney function, handling basic nested braces
const regex = /function formatMoney\(.*?\)\s*\{(?:[^{}]*|\{[^{}]*\})*\}/;
const match = htmlContent.match(regex);
const funcStr = match ? match[0] : '';

if (!funcStr) {
    throw new Error("Could not find formatMoney in the HTML");
}

const getFormatMoney = new Function(`
    ${funcStr}
    return formatMoney;
`);
const formatMoney = getFormatMoney();

describe('formatMoney', () => {
    test('handles null and undefined', () => {
        expect(formatMoney(null)).toBe('—');
        expect(formatMoney(undefined)).toBe('—');
    });

    test('handles non-finite values', () => {
        expect(formatMoney(NaN)).toBe('—');
        expect(formatMoney(Infinity)).toBe('—');
        expect(formatMoney(-Infinity)).toBe('—');
    });

    test('formats positive numbers < 1000 with 2 decimal places', () => {
        expect(formatMoney(0)).toBe('0.00');
        expect(formatMoney(5)).toBe('5.00');
        expect(formatMoney(999.99)).toBe('999.99');
        expect(formatMoney(3.14159)).toBe('3.14');
    });

    test('formats negative numbers < 1000 with 2 decimal places', () => {
        expect(formatMoney(-5)).toBe('-5.00');
        expect(formatMoney(-999.99)).toBe('-999.99');
    });

    test('formats positive numbers >= 1000 without decimal places and with grouping separators', () => {
        const formatted1000 = (1000).toLocaleString(undefined, {maximumFractionDigits: 0});
        expect(formatMoney(1000)).toBe(formatted1000);

        const formatted1234567 = (1234567.89).toLocaleString(undefined, {maximumFractionDigits: 0});
        expect(formatMoney(1234567.89)).toBe(formatted1234567);
    });

    test('formats negative numbers <= -1000 without decimal places and with grouping separators', () => {
        const formatted1000 = (1000).toLocaleString(undefined, {maximumFractionDigits: 0});
        expect(formatMoney(-1000)).toBe('-' + formatted1000);

        const formatted1234567 = (1234567.89).toLocaleString(undefined, {maximumFractionDigits: 0});
        expect(formatMoney(-1234567.89)).toBe('-' + formatted1234567);
    });
});
