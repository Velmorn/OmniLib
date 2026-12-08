import { matchesActivityFilter } from "./libraryActivity.js";
import { matchesNumericFilter } from "./numericLibraryFilter.js";
import { matchesPersonalFilters } from "./personalLibraryFilters.js";

const byLabel = new Intl.Collator(undefined, { sensitivity: "base" });
const increment = (counts, label) => counts.set(label, (counts.get(label) ?? 0) + 1);

function getLabels(value) {
    const entries = Array.isArray(value) ? value : value == null ? [] : [value];
    return new Set(entries.map((entry) => typeof entry === "string" ? entry.trim() : entry?.name?.trim()).filter(Boolean));
}

export function indexLibraryItems(items, config) {
    const statusCounts = new Map();
    const facetCounts = Object.fromEntries(config.facets.map(({ key }) => [key, new Map()]));
    const years = [];
    const ratings = [];
    const records = items.map((item) => {
        increment(statusCounts, item.status);
        const year = config.getYear(item);
        const rawRating = config.getRating(item);
        const rating = rawRating == null ? null : config.formatFilterRating(rawRating);
        years.push(year);
        ratings.push(rating);

        const facets = Object.fromEntries(config.facets.map(({ key, field }) => {
            const labels = getLabels(item[field]);
            for (const label of labels) increment(facetCounts[key], label);
            return [key, labels];
        }));
        return {
            item, facets, year, rating, rawRating,
            title: config.getTitle(item) ?? "",
            searchTitles: config.searchFields.map((field) => item[field]).filter((text) => typeof text === "string")
                .map((text) => text.toLocaleLowerCase()),
        };
    });

    return {
        records, years, ratings,
        statusOptions: Object.entries(config.statuses)
            .filter(([key]) => statusCounts.has(key))
            .map(([value, label]) => ({ value, label, count: statusCounts.get(value) })),
        facetOptions: Object.fromEntries(config.facets.map(({ key }) => [
            key, [...facetCounts[key]].sort(([a], [b]) => byLabel.compare(a, b))
                .map(([value, count]) => ({ value, label: value, count })),
        ])),
    };
}

export function selectLibraryItems(type, records, { filters, activityFilter, year, rating, query, sort }) {
    const term = query.trim().toLocaleLowerCase();
    const selectedFacets = Object.entries(filters).filter(([key, values]) => key !== "status" && key !== "personal" && values.length);
    const [field, direction] = sort.split("-");
    const order = direction === "desc" ? -1 : 1;

    return records.filter((record) => {
        const { item } = record;
        return (!term || record.searchTitles.some((title) => title.includes(term)))
            && (filters.status.length === 0 || filters.status.includes(item.status))
            && matchesActivityFilter(type, item, activityFilter)
            && matchesPersonalFilters(item, filters.personal)
            && matchesNumericFilter(record.year, year.selection)
            && matchesNumericFilter(record.rating, rating.selection)
            && selectedFacets.every(([key, values]) => !record.facets[key] || values.some((value) => record.facets[key].has(value)));
    }).sort((a, b) => {
        if (field === "title") return byLabel.compare(a.title, b.title) * order;
        const difference = field === "year"
            ? (a.year || 0) - (b.year || 0)
            : (a.rawRating ?? -1) - (b.rawRating ?? -1);
        return difference * order || a.title.localeCompare(b.title);
    }).map(({ item }) => item);
}
