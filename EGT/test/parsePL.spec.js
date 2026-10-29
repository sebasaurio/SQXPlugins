const fs = require('fs');
const path = require('path');
const { expect } = require('chai');

describe('parsePL', function() {
    let parsePL;

    before(function() {
        const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
        const functionMatch = html.match(/function parsePL\(o\)\{.*?\}/);
        if (!functionMatch) {
            throw new Error("Function parsePL not found in EGT/index.html");
        }

        const parsePLCode = functionMatch[0];
        const script = `
            ${parsePLCode}
            return parsePL;
        `;
        parsePL = new Function(script)();
    });

    it('should parse numeric ProfitLoss correctly', function() {
        expect(parsePL({ ProfitLoss: 150.5 })).to.equal(150.5);
    });

    it('should parse numeric Profit/Loss correctly', function() {
        expect(parsePL({ 'Profit/Loss': -50.25 })).to.equal(-50.25);
    });

    it('should parse string ProfitLoss to float', function() {
        expect(parsePL({ ProfitLoss: "75.1" })).to.equal(75.1);
    });

    it('should parse string Profit/Loss to float', function() {
        expect(parsePL({ 'Profit/Loss': "-25.2" })).to.equal(-25.2);
    });

    it('should return 0 when keys are missing', function() {
        expect(parsePL({ someOtherKey: 100 })).to.equal(0);
    });

    it('should return 0 when ProfitLoss is empty string', function() {
        expect(parsePL({ ProfitLoss: "" })).to.equal(0);
    });

    it('should return 0 for invalid string', function() {
        expect(parsePL({ ProfitLoss: "abc" })).to.equal(0);
    });

    it('should return 0 when ProfitLoss is 0', function() {
        expect(parsePL({ ProfitLoss: 0 })).to.equal(0);
    });

    it('should return 0 when ProfitLoss is "0"', function() {
        expect(parsePL({ ProfitLoss: "0" })).to.equal(0);
    });

    it('should handle null/undefined gracefully (if implemented)', function() {
        try {
            const res = parsePL(null);
            expect(res).to.equal(0);
        } catch (e) {
            expect(e).to.be.instanceOf(TypeError);
        }
    });
});
