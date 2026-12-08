export function matchesPersonalFilters(item, selectedValues) {
    if (selectedValues.includes("favorites") && !item.favorite) return false;

    const rated = selectedValues.includes("rated");
    const unrated = selectedValues.includes("unrated");
    return rated === unrated || (item.rating != null) === rated;
}

export const PERSONAL_FILTER_LABELS = {
    favorites: "Favorites",
    rated: "Rated",
    unrated: "Unrated",
};
