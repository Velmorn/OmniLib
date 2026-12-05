import { X } from "lucide-react";
import { formatActivityMonth } from "../model/libraryActivity.js";
import { PERSONAL_FILTER_LABELS } from "../model/personalLibraryFilters.js";
import "./LibraryFilterTags.scss";

function LibraryFilterTags({
    filters, statusLabels, year, rating, ratingSource, activityFilter, onRemoveActivity, onRemoveValues, onRemoveNumeric, onClear,
}) {
    const valueTags = (key, labels = {}) => [...new Set(filters[key])].map((value) => ({
        id: `${key}:${value}`,
        label: Object.hasOwn(labels, value) ? labels[value] : value,
        remove: () => onRemoveValues(key, filters[key].filter((entry) => entry !== value)),
    }));

    const numericTags = (key, { mode, selection }, format) => {
        if (selection?.range) {
            return [{
                id: `${key}:range`,
                label: format(selection.range[0], selection.range[1]),
                remove: () => onRemoveNumeric(key, mode, null),
            }];
        }

        const values = selection?.values ?? [];
        return [...new Set(values)].map((value) => ({
            id: `${key}:${value}`,
            label: format(value),
            remove: () => onRemoveNumeric(key, mode, { values: values.filter((entry) => entry !== value) }),
        }));
    };

    const tags = [
        ...(activityFilter ? [{ id: "activity", label: `Activity · ${formatActivityMonth(activityFilter.month)}`, remove: onRemoveActivity }] : []),
        ...valueTags("status", statusLabels),
        ...valueTags("personal", PERSONAL_FILTER_LABELS),
        ...numericTags("year", year, (min, max) => max == null ? String(min) : `${min}–${max}`),
        ...numericTags("rating", rating, (min, max) =>
            `${ratingSource} ${min.toFixed(1)}${max == null ? "" : `–${max.toFixed(1)}`}`),
        ...["genre", "director", "creator", "developer", "platform"].flatMap((key) => valueTags(key)),
    ];
    if (!tags.length) return null;

    return (
        <div className="library-filter-tags" role="group" aria-label="Active filters">
            {tags.length > 1 && <button className="library-filter-tags__clear" type="button" onClick={onClear}>Clear all</button>}
            {tags.map(({ id, label, remove }) => (
                <button className="library-filter-tags__tag" key={id} type="button"
                    aria-label={`Remove filter: ${label}`} onClick={remove}>
                    <X size={13} aria-hidden="true" />
                    {label}
                </button>
            ))}
        </div>
    );
}

export default LibraryFilterTags;
