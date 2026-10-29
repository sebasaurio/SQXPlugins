const { makeHistogram } = require('./utils');

describe('makeHistogram', () => {
    it('should correctly calculate the bins for a basic set of values', () => {
        const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        const realValue = 5.5;
        const nBins = 2;

        const result = makeHistogram(values, realValue, nBins);

        expect(result.bins.length).toBe(2);
        expect(result.maxCount).toBe(5);
        expect(result.bins[0].count).toBe(5);
        expect(result.bins[1].count).toBe(5);
        expect(result.bins[1].containsReal).toBe(true);
    });

    it('should handle cases where all values are the same', () => {
        const values = [5, 5, 5];
        const realValue = 5;
        const nBins = 3;

        const result = makeHistogram(values, realValue, nBins);

        expect(result.bins.length).toBe(3);
        expect(result.bins[0].count).toBe(3);
        expect(result.bins[1].count).toBe(0);
        expect(result.bins[2].count).toBe(0);
        expect(result.bins[0].containsReal).toBe(true);
    });

    it('should place values on bin edges correctly', () => {
         const values = [0, 10];
         const realValue = 5;
         const nBins = 2;
         const result = makeHistogram(values, realValue, nBins);

         expect(result.bins[0].count).toBe(1);
         expect(result.bins[1].count).toBe(1);
         expect(result.bins[1].containsReal).toBe(true);
    });

    it('should handle large values and format labels correctly', () => {
        const values = [1000, 2000, 3000];
        const realValue = 2500;
        const nBins = 2;
        const result = makeHistogram(values, realValue, nBins);

        expect(result.bins[0].label).toBe('1.5k');
        expect(result.bins[1].label).toBe('2.5k');
    });

    it('should return empty counts if values is empty', () => {
        const values = [];
        const realValue = 5;
        const nBins = 2;
        const result = makeHistogram(values, realValue, nBins);

        expect(result.bins.length).toBe(2);
        expect(result.bins[0].count).toBe(0);
        expect(result.bins[1].count).toBe(0);
        expect(result.bins[0].containsReal).toBe(true);
    });
});
