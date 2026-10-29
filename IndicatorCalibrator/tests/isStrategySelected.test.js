const assert = require('node:assert');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');

// Extract the function from index.html
const htmlPath = path.join(__dirname, '../index.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

const match = htmlContent.match(/function isStrategySelected\(info\)\s*{[\s\S]*?}/);
if (!match) {
    throw new Error('Could not find isStrategySelected in index.html');
}

// Evaluate the function in current scope
eval(match[0]);

test('isStrategySelected', async (t) => {
    await t.test('should return undefined for null/undefined info', () => {
        assert.strictEqual(isStrategySelected(null), undefined);
        assert.strictEqual(isStrategySelected(undefined), undefined);
    });

    await t.test('should return falsy if projectName is missing or empty', () => {
        assert.strictEqual(!!isStrategySelected({ databankName: 'DB', strategyName: 'S1' }), false);
        assert.strictEqual(!!isStrategySelected({ projectName: '', databankName: 'DB', strategyName: 'S1' }), false);
        assert.strictEqual(!!isStrategySelected({ projectName: '   ', databankName: 'DB', strategyName: 'S1' }), false);
    });

    await t.test('should return falsy if databankName is missing or empty', () => {
        assert.strictEqual(!!isStrategySelected({ projectName: 'P1', strategyName: 'S1' }), false);
        assert.strictEqual(!!isStrategySelected({ projectName: 'P1', databankName: '', strategyName: 'S1' }), false);
        assert.strictEqual(!!isStrategySelected({ projectName: 'P1', databankName: '   ', strategyName: 'S1' }), false);
    });

    await t.test('should return falsy if strategyName is missing or empty', () => {
        assert.strictEqual(!!isStrategySelected({ projectName: 'P1', databankName: 'DB' }), false);
        assert.strictEqual(!!isStrategySelected({ projectName: 'P1', databankName: 'DB', strategyName: '' }), false);
        assert.strictEqual(!!isStrategySelected({ projectName: 'P1', databankName: 'DB', strategyName: '   ' }), false);
    });

    await t.test('should return true if all fields are valid strings', () => {
        assert.strictEqual(isStrategySelected({ projectName: 'P1', databankName: 'DB', strategyName: 'S1' }), true);
    });

    await t.test('should return true if fields are numbers (which cast to strings)', () => {
        assert.strictEqual(isStrategySelected({ projectName: 123, databankName: 456, strategyName: 789 }), true);
    });
});
