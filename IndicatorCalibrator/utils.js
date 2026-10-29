// Display helpers (extract fields from STRATEGY_DATA with multiple-key fallback)
function pickField(obj, ...keys) {
    for (const k of keys) {
        if (obj && obj[k] != null && obj[k] !== '') return obj[k];
    }
    return null;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { pickField };
}
