const fs = require('fs');
const path = require('path');
const vm = require('vm');

const htmlPath = path.resolve(__dirname, '../index.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

const context = vm.createContext({});

function extractFunction(name) {
    const startIdx = htmlContent.indexOf(`function ${name}`);
    if (startIdx !== -1) {
        let braceCount = 0;
        let started = false;
        let endIdx = -1;

        for (let i = startIdx; i < htmlContent.length; i++) {
            if (htmlContent[i] === '{') {
                braceCount++;
                started = true;
            } else if (htmlContent[i] === '}') {
                braceCount--;
                if (started && braceCount === 0) {
                    endIdx = i;
                    break;
                }
            }
        }

        if (endIdx !== -1) {
            const funcStr = htmlContent.substring(startIdx, endIdx + 1);
            vm.runInContext(funcStr, context);
        } else {
            console.error(`Failed to find closing brace for ${name}`);
        }
    } else {
        console.error(`Failed to find function ${name}`);
    }
}

// Extract dependencies required for `brief`
extractFunction("parsePL");
extractFunction("computeMetrics");
extractFunction("brief");

// Simple test runner
let testsPassed = 0;
let testsFailed = 0;

function describe(name, fn) {
  console.log(`\n=== ${name} ===`);
  fn();
}

function it(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    testsPassed++;
  } catch (error) {
    console.error(`❌ ${name}`);
    console.error(error.stack || error.message);
    testsFailed++;
  }
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected}, but got ${actual}`);
      }
    },
    toEqual(expected) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(actual)}`);
      }
    },
    toBeNull() {
      if (actual !== null) {
        throw new Error(`Expected null, but got ${actual}`);
      }
    }
  };
}

// Tests for `brief` function
describe('brief()', () => {
  it('should return null for empty array', () => {
    expect(context.brief([])).toBeNull();
  });

  it('should compute metrics for a valid array of orders', () => {
    const orders = [
      { ProfitLoss: 100 },
      { ProfitLoss: -50 },
      { 'Profit/Loss': 200 }
    ];

    const result = context.brief(orders);

    expect(result.count).toBe(3);
    // Net Profit: 100 - 50 + 200 = 250
    expect(result.netProfit).toBe(250);
    // Gross Profit: 100 + 200 = 300
    // Gross Loss: |-50| = 50
    // PF: 300 / 50 = 6
    expect(result.pf).toBe(6);
  });

  it('should handle array with only profitable trades', () => {
    const orders = [
      { ProfitLoss: 100 },
      { ProfitLoss: 200 }
    ];

    const result = context.brief(orders);
    expect(result.count).toBe(2);
    expect(result.netProfit).toBe(300);
    // Division by zero handler sets pf to 999 for purely profitable cases
    expect(result.pf).toBe(999);
  });

  it('should handle array with only losing trades', () => {
    const orders = [
      { ProfitLoss: -100 },
      { ProfitLoss: -200 }
    ];

    const result = context.brief(orders);
    expect(result.count).toBe(2);
    expect(result.netProfit).toBe(-300);
    expect(result.pf).toBe(0);
  });

  it('should handle array with zero profit/loss trades', () => {
    const orders = [
      { ProfitLoss: 0 },
      { ProfitLoss: 0 }
    ];

    const result = context.brief(orders);
    expect(result.count).toBe(2);
    expect(result.netProfit).toBe(0);
    expect(result.pf).toBe(0);
  });
});

console.log(`\nResults: ${testsPassed} passed, ${testsFailed} failed`);
if (testsFailed > 0) {
  process.exit(1);
}
