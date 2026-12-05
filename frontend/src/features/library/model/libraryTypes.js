import { getUserMovies, removeMovieFromLibrary, updateLibraryMovie } from "../api/movieLibraryApi.js";
import { getUserTvSeries, removeTvSeriesFromLibrary, updateLibraryTvSeries } from "../api/tvSeriesLibraryApi.js";
import { getUserGames, removeGameFromLibrary, updateLibraryGame } from "../api/gameLibraryApi.js";
import movieStatuses from "./movieStatusLabels.js";
import seriesStatuses from "./tvSeriesStatusLabels.js";
import gameStatuses from "./gameStatusLabels.js";

const genre = { key: "genre", title: "Genres", field: "genres", searchable: false };
const catalogRating = (item) => item.voteAverage == null ? null : Number(item.voteAverage);

export const libraryTypes = {
    movies: {
        label: "movie",
        emptyMessage: "Your library is empty. Add a movie to get started!",
        plural: "Movies",
        statusTitle: "Watch status",
        mediaType: "movie",
        statuses: movieStatuses,
        idField: "tmdbId",
        searchFields: ["title", "originalTitle"],
        getTitle: (item) => item.title,
        getYear: (item) => Number(item.releaseDate?.slice(0, 4) || NaN),
        getRating: catalogRating,
        formatFilterRating: (rating) => Number(rating.toFixed(1)),
        facets: [genre, { key: "director", title: "Directors", field: "directors", searchThreshold: 0 }],
        load: getUserMovies,
        update: updateLibraryMovie,
        remove: removeMovieFromLibrary,
    },
    "tv-series": {
        label: "TV series",
        emptyMessage: "Your TV series library is empty. Add a series to get started!",
        plural: "TV series",
        statusTitle: "Series status",
        yearTitle: "First air year",
        mediaType: "series",
        statuses: seriesStatuses,
        idField: "tmdbId",
        searchFields: ["title", "name", "originalTitle", "originalName"],
        getTitle: (item) => item.title ?? item.name,
        getYear: (item) => Number((item.firstAirDate ?? item.releaseDate)?.slice(0, 4) || NaN),
        getRating: catalogRating,
        formatFilterRating: (rating) => Number(rating.toFixed(1)),
        facets: [genre, { key: "creator", title: "Creators", field: "directors", searchThreshold: 0 }],
        load: getUserTvSeries,
        update: updateLibraryTvSeries,
        remove: removeTvSeriesFromLibrary,
        normalize: (item) => ({
            ...item,
            tmdbId: item.tmdbId ?? item.id,
            title: item.title ?? item.name,
            originalTitle: item.originalTitle ?? item.originalName,
            releaseDate: item.firstAirDate ?? item.first_air_date ?? item.releaseDate,
            directors: item.createdBy ?? item.creators ?? item.directors,
        }),
    },
    games: {
        label: "game",
        emptyMessage: "Your game library is empty. Add a game to get started!",
        plural: "Games",
        ratingSource: "IGDB",
        statusTitle: "Game status",
        mediaType: "game",
        statuses: gameStatuses,
        idField: "igdbId",
        searchFields: ["name"],
        getTitle: (item) => item.name,
        getYear: (item) => Number(item.firstReleaseDate?.slice(0, 4) || NaN),
        getRating: (item) => item.igdbRating == null ? null : Number(item.igdbRating),
        formatFilterRating: (rating) => Math.floor(rating) / 10,
        facets: [
            genre,
            { key: "developer", title: "Developers", field: "developers", searchThreshold: 0 },
            { key: "platform", title: "Platforms", field: "platforms" },
        ],
        load: getUserGames,
        update: updateLibraryGame,
        remove: removeGameFromLibrary,
        normalize: (item) => ({ ...item, igdbId: item.igdbId ?? item.id }),
    },
};
