import { useMemo } from "react";
import FilterPanel from "./FilterPanel.jsx";
import RangeFilter from "./RangeFilter.jsx";

function NumericFilter({ title, values, bounds, step = 1, formatValue = String, mode, selection, onChange }) {
    const options = useMemo(() => {
        const counts = new Map();
        for (const value of values) {
            if (Number.isFinite(value)) counts.set(value, (counts.get(value) ?? 0) + 1);
        }
        return [...counts].sort(([a], [b]) => b - a)
            .map(([value, count]) => ({ value, label: formatValue(value), count }));
    }, [values, formatValue]);
    if (options.length === 0) return null;

    const min = bounds?.[0] ?? options.at(-1).value;
    const max = bounds?.[1] ?? options[0].value;
    const showRange = mode === "range" && min < max;

    return (
        <FilterPanel title={title} options={options} selectedValues={selection?.values ?? []} searchable={false}
            onSelectionChange={(next) => onChange("values", next.length ? { values: next } : null)}
            toolbar={min < max && <button className="filter-panel__tool" type="button" aria-pressed={showRange}
                onClick={() => onChange(showRange ? "values" : "range", null)}>
                Use range
            </button>}>
            {showRange ? <RangeFilter embedded title={title} min={min} max={max} step={step}
                value={selection?.range ?? [min, max]} formatValue={formatValue}
                onChange={(range) => onChange("range", range[0] <= min && range[1] >= max ? null : { range })} /> : null}
        </FilterPanel>
    );
}

export default NumericFilter;
