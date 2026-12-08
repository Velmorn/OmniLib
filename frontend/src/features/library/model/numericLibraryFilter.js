export function matchesNumericFilter(value, selection) {
    if (!selection) return true;
    if (!Number.isFinite(value)) return false;
    if (selection.values) return selection.values.includes(value);

    return value >= selection.range[0] && value <= selection.range[1];
}
