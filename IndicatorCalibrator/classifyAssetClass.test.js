const fs = require('fs');

describe('classifyAssetClass', () => {
    let classifyAssetClass;

    beforeAll(() => {
        const html = fs.readFileSync('IndicatorCalibrator/index.html', 'utf8');

        // Use a more robust extraction method that counts braces to avoid breaking
        // on changes to the function body, instead of JSDOM which has ESM issues in this environment.
        const extractFunction = (funcName, source) => {
            const signature = `function ${funcName}(sym)`;
            const start = source.indexOf(signature);
            if (start === -1) {
                throw new Error(`Function ${funcName} not found`);
            }

            let bodyStart = start + signature.length;
            while (source[bodyStart] !== '{' && bodyStart < source.length) {
                bodyStart++;
            }

            let end = bodyStart + 1;
            let braces = 1;
            while (braces > 0 && end < source.length) {
                if (source[end] === '{') braces++;
                if (source[end] === '}') braces--;
                end++;
            }

            return source.substring(bodyStart + 1, end - 1);
        };

        const normalizeSymbolBody = extractFunction('normalizeSymbol', html);
        const classifyAssetClassBody = extractFunction('classifyAssetClass', html);

        global.normalizeSymbol = new Function('sym', normalizeSymbolBody);
        global.classifyAssetClass = new Function('sym', classifyAssetClassBody);
        classifyAssetClass = global.classifyAssetClass;
    });

    test('classifies metals correctly', () => {
        expect(classifyAssetClass('XAUUSD')).toBe('metal');
        expect(classifyAssetClass('GOLD')).toBe('metal');
        expect(classifyAssetClass('SILVER')).toBe('metal');
        expect(classifyAssetClass('XAGUSD')).toBe('metal');
    });

    test('classifies crypto correctly', () => {
        expect(classifyAssetClass('BTCUSD')).toBe('crypto');
        expect(classifyAssetClass('ETHUSD')).toBe('crypto');
        expect(classifyAssetClass('DOGE')).toBe('crypto');
    });

    test('classifies indices correctly', () => {
        expect(classifyAssetClass('US30')).toBe('index');
        expect(classifyAssetClass('SPX500')).toBe('index');
        expect(classifyAssetClass('DAX')).toBe('index');
    });

    test('classifies forex majors correctly', () => {
        expect(classifyAssetClass('EURUSD')).toBe('forex-major');
        expect(classifyAssetClass('GBPUSD')).toBe('forex-major');
    });

    test('classifies forex JPY crosses correctly', () => {
        expect(classifyAssetClass('EURJPY')).toBe('forex-jpy');
        expect(classifyAssetClass('GBPJPY')).toBe('forex-jpy');
    });

    test('classifies other forex crosses correctly', () => {
        expect(classifyAssetClass('EURAUD')).toBe('forex-cross');
        expect(classifyAssetClass('GBPCAD')).toBe('forex-cross');
    });

    test('returns other for unknown symbols', () => {
        expect(classifyAssetClass('UNKNOWN')).toBe('other');
        expect(classifyAssetClass('')).toBe('other');
        expect(classifyAssetClass(null)).toBe('other');
    });
});
