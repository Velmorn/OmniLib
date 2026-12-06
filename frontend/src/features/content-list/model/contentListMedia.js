export const CONTENT_TYPE_LABELS = {
    MOVIE: "Movies",
    TV_SERIES: "TV series",
    GAME: "Games",
};

export const getListItemKey = ({ contentType, contentId }) => `${contentType}:${contentId}`;
export const getPreviewEntries = (list) => (Array.isArray(list.items) ? list.items.slice(0, 4) : []);
