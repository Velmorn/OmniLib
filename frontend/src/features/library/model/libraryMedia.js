import formatMediaDuration from "@/shared/format/formatMediaDuration.js";

const toMediaLink = (type, item) => {
    if (type === "movies") return {
        key: `${type}:${item.tmdbId}`, type: "Movie", title: item.title, year: item.releaseDate?.slice(0, 4), image: item.posterPath ? `https://image.tmdb.org/t/p/w500${item.posterPath}` : null, href: `/movies/${item.tmdbId}`,
        mediaPreview: {
            tmdbId: item.tmdbId, title: item.title, overview: item.overview, posterPath: item.posterPath,
            backdropPaths: item.backdropPaths, releaseDate: item.releaseDate, runtimeMinutes: item.runtimeMinutes,
            voteAverage: item.voteAverage, directors: item.directors, genres: item.genres,
        },
    };
    if (type === "tv-series") return {
        key: `${type}:${item.tmdbId}`, type: "TV series", title: item.name ?? item.title, year: (item.firstAirDate ?? item.releaseDate)?.slice(0, 4), image: item.posterPath ? `https://image.tmdb.org/t/p/w500${item.posterPath}` : null, href: `/tv-series/${item.tmdbId}`,
        mediaPreview: {
            tmdbId: item.tmdbId, name: item.name ?? item.title, overview: item.overview,
            posterPath: item.posterPath, backdropPaths: item.backdropPaths, firstAirDate: item.firstAirDate,
            lastAirDate: item.lastAirDate, numberOfSeasons: item.numberOfSeasons, numberOfEpisodes: item.numberOfEpisodes,
            voteAverage: item.voteAverage, creators: item.creators, genres: item.genres,
        },
    };
    const cover = item.coverUrl ? item.coverUrl.startsWith("//") ? `https:${item.coverUrl}` : item.coverUrl : null;
    return {
        key: `${type}:${item.igdbId}`, type: "Game", title: item.name, year: item.firstReleaseDate?.slice(0, 4), image: cover, href: `/games/${item.igdbId}`,
        mediaPreview: {
            igdbId: item.igdbId, name: item.name, summary: item.summary, coverUrl: cover,
            screenshotUrls: item.screenshotUrls, firstReleaseDate: item.firstReleaseDate, igdbRating: item.igdbRating,
            genres: item.genres, platforms: item.platforms, developers: item.developers,
        },
    };
};

function getProgressLabel(type, item) {
    if (type === "games" && item.playtimeMinutes != null) {
        return `${Number((item.playtimeMinutes / 60).toFixed(1))}h played`;
    }
    if (type === "tv-series" && item.currentSeasonNumber != null && item.currentEpisodeNumber != null) {
        const season = String(item.currentSeasonNumber).padStart(2, "0");
        const episode = String(item.currentEpisodeNumber).padStart(2, "0");
        return `S${season} E${episode}`;
    }
    if (type === "movies" && item.stoppedAtMinute != null) {
        return `Stopped at ${formatMediaDuration(item.stoppedAtMinute)}`;
    }
    return null;
}

const MEDIA_TYPES = { movies: "movie", "tv-series": "series", games: "game" };

export function toLibraryMediaItem(type, item) {
    return {
        ...toMediaLink(type, item),
        title: item.title ?? item.name ?? "Untitled",
        mediaType: MEDIA_TYPES[type],
        favorite: item.favorite,
        status: item.status,
        progress: getProgressLabel(type, item),
        rating: item.reviewDetails?.rating ?? item.rating,
        review: (item.reviewDetails?.text ?? item.review)?.trim(),
        reviewDetails: item.reviewDetails,
        viewerStatus: item.viewerStatus,
    };
}
