import { useMemo } from "react";
import { Heart, Star, StarOff } from "lucide-react";
import { matchesPersonalFilters, PERSONAL_FILTER_LABELS } from "../model/personalLibraryFilters.js";
import FilterPanel from "./FilterPanel.jsx";

const PERSONAL_OPTIONS = [
    { value: "favorites", label: PERSONAL_FILTER_LABELS.favorites, Icon: Heart },
    { value: "rated", label: PERSONAL_FILTER_LABELS.rated, Icon: Star },
    { value: "unrated", label: PERSONAL_FILTER_LABELS.unrated, Icon: StarOff },
];

function PersonalLibraryFilter({ items, selectedValues, onSelectionChange }) {
    const options = useMemo(() => PERSONAL_OPTIONS.map((option) => ({
        ...option,
        count: items.filter((item) => matchesPersonalFilters(item, [option.value])).length,
    })), [items]);

    return <FilterPanel title="Personal" options={options} selectedValues={selectedValues} searchable={false}
        onSelectionChange={onSelectionChange}
        renderOption={({ value, label, Icon }) => (
            <span className={`media-status-badge media-status-badge--filter filter-panel__personal-badge--${value}`}>
                <Icon size={14} aria-hidden="true" />
                {label}
            </span>
        )}
    />;
}

export default PersonalLibraryFilter;
