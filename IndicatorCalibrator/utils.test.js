const { pickField } = require('./utils');

describe('pickField', () => {
    it('returns the first available key', () => {
        const obj = { a: 1, b: 2 };
        expect(pickField(obj, 'a', 'b')).toBe(1);
    });

    it('returns a fallback key if the first is missing', () => {
        const obj = { b: 2 };
        expect(pickField(obj, 'a', 'b')).toBe(2);
    });

    it('returns a fallback key if the first is null', () => {
        const obj = { a: null, b: 2 };
        expect(pickField(obj, 'a', 'b')).toBe(2);
    });

    it('returns a fallback key if the first is an empty string', () => {
        const obj = { a: '', b: 2 };
        expect(pickField(obj, 'a', 'b')).toBe(2);
    });

    it('returns null if object is null', () => {
        expect(pickField(null, 'a')).toBeNull();
    });

    it('returns null if object is undefined', () => {
        expect(pickField(undefined, 'a')).toBeNull();
    });

    it('returns null if no keys match', () => {
        const obj = { c: 3 };
        expect(pickField(obj, 'a', 'b')).toBeNull();
    });

    it('returns falsey values that are valid (like 0)', () => {
        const obj = { a: 0 };
        expect(pickField(obj, 'a', 'b')).toBe(0);
    });

    it('returns falsey values that are valid (like false)', () => {
        const obj = { a: false };
        expect(pickField(obj, 'a', 'b')).toBe(false);
    });

    it('handles multiple fallback levels', () => {
        const obj = { d: 'target' };
        expect(pickField(obj, 'a', 'b', 'c', 'd')).toBe('target');
    });
});
