const fs = require('fs');
const path = require('path');

const htmlContent = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf-8');

// The regex needs to handle nested logic. Since it's a simple function, we can just extract it manually knowing its length or finding exactly the close bracket.
// It ends with "return map[p] || 'H1';\n                }"
const match = htmlContent.match(/function bucketTimeframe\s*\([^)]*\)\s*\{[\s\S]*?return map\[p\] \|\| 'H1';\s*\}/);

if (!match) {
    console.error("Function not found");
    process.exit(1);
}

// Extract string
const functionStr = match[0];
console.log(functionStr);

// Evaluate it in global scope for testing
eval(functionStr);

test('bucketTimeframe handles exact matches', () => {
    expect(bucketTimeframe('M1')).toBe('M1');
    expect(bucketTimeframe('M15')).toBe('M15');
    expect(bucketTimeframe('H1')).toBe('H1');
    expect(bucketTimeframe('D1')).toBe('D1');
});

test('bucketTimeframe groups M2-M5 into M5', () => {
    expect(bucketTimeframe('M2')).toBe('M5');
    expect(bucketTimeframe('M3')).toBe('M5');
    expect(bucketTimeframe('M4')).toBe('M5');
    expect(bucketTimeframe('M5')).toBe('M5');
});

test('bucketTimeframe groups M6-M15 into M15', () => {
    expect(bucketTimeframe('M6')).toBe('M15');
    expect(bucketTimeframe('M10')).toBe('M15');
    expect(bucketTimeframe('M12')).toBe('M15');
});

test('bucketTimeframe handles spaces and case', () => {
    expect(bucketTimeframe(' m 1 5 ')).toBe('M15');
    expect(bucketTimeframe('h 4')).toBe('H4');
    expect(bucketTimeframe('d 1')).toBe('D1');
    expect(bucketTimeframe(' m n ')).toBe('W1');
});

test('bucketTimeframe returns default H1 for unknown inputs', () => {
    expect(bucketTimeframe('UNKNOWN')).toBe('H1');
    expect(bucketTimeframe('')).toBe('H1');
    expect(bucketTimeframe(null)).toBe('H1');
    expect(bucketTimeframe(undefined)).toBe('H1');
});
