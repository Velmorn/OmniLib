export const CONTENT_TYPES = Object.freeze({
    MOVIE: "MOVIE",
    TV_SERIES: "TV_SERIES",
    GAME: "GAME",
});

export const getMediaId = (type, media) => type === CONTENT_TYPES.GAME ? media.igdbId : media.tmdbId;
export const getMediaTitle = (type, media) => type === CONTENT_TYPES.MOVIE ? media.title : media.name ?? media.title;

export function getMediaPoster(type, media, posterSize = "w500") {
    if (type === CONTENT_TYPES.GAME) {
        return media.coverUrl?.startsWith("//") ? `https:${media.coverUrl}` : media.coverUrl;
    }
    return media.posterPath ? `https://image.tmdb.org/t/p/${posterSize}${media.posterPath}` : null;
}
