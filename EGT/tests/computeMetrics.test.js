const fs = require('fs');
const path = require('path');

// Read index.html and extract the function using regex
const htmlContent = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

// Use a new Function trick to evaluate the required functions in a local scope
const functionCode = htmlContent.substring(
    htmlContent.indexOf('function computeMetrics('),
    htmlContent.indexOf('function shuffle(')
);

const computeMetrics = eval(`
    (function() {
        ${functionCode}
        return computeMetrics;
    })()
`);

describe('computeMetrics', () => {
    test('handles empty array', () => {
        expect(computeMetrics([])).toEqual({netProfit:0,pf:0,sharpe:0,maxDD:0});
    });

    test('calculates metrics correctly for all winning trades', () => {
        const pnls = [10, 20, 30];
        const metrics = computeMetrics(pnls);
        expect(metrics.netProfit).toBe(60);
        expect(metrics.pf).toBe(999);
        expect(metrics.maxDD).toBe(0);
        expect(metrics.sharpe).toBeGreaterThan(0);
    });

    test('calculates metrics correctly for all losing trades', () => {
        const pnls = [-10, -20, -30];
        const metrics = computeMetrics(pnls);
        expect(metrics.netProfit).toBe(-60);
        expect(metrics.pf).toBe(0);
        expect(metrics.maxDD).toBe(0); // Peak is 0 initially, and balance goes down
        expect(metrics.sharpe).toBeLessThan(0);
    });

    test('calculates profit factor correctly', () => {
        const pnls = [100, -50, 50, -25]; // Gross P: 150, Gross L: 75
        const metrics = computeMetrics(pnls);
        expect(metrics.pf).toBe(2);
        expect(metrics.netProfit).toBe(75);
    });

    test('calculates max drawdown correctly', () => {
        // Balances: 100, 50, 150, 0
        // Peaks: 100, 100, 150, 150
        // Drawdowns: 0, (100-50)/100=50%, 0, (150-0)/150=100%
        const pnls = [100, -50, 100, -150];
        const metrics = computeMetrics(pnls);
        expect(metrics.maxDD).toBe(100);
    });

    test('calculates Sharpe ratio correctly', () => {
        const pnls = [100, 100, 100];
        // Mean = 100, Variance = 0, Std = 0 -> Sharpe = 0
        const metrics1 = computeMetrics(pnls);
        expect(metrics1.sharpe).toBe(0);

        const pnls2 = [10, -10, 10, -10];
        // Mean = 0 -> Sharpe = 0
        const metrics2 = computeMetrics(pnls2);
        expect(metrics2.sharpe).toBe(0);

        const pnls3 = [10, 20];
        // Mean = 15, Variance = 25, Std = 5, n = 2 -> Sharpe = (15/5)*sqrt(2) = 3 * 1.414 = 4.2426...
        const metrics3 = computeMetrics(pnls3);
        expect(metrics3.sharpe).toBeCloseTo(4.24264, 4);
    });

});
