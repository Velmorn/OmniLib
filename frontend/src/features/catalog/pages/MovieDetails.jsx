import { addMovieToLibrary, getUserMovies, removeMovieFromLibrary, updateLibraryMovie } from "@/features/library/api/movieLibraryApi.js";
import { getSocialUserMovies } from "@/features/social/api/socialApi.js";
import MOVIE_STATUS_LABELS from "@/features/library/model/movieStatusLabels.js";
import formatMediaDuration from "@/shared/format/formatMediaDuration.js";
import MediaProgress from "../components/MediaProgress.jsx";
import { getMovieDetails } from "../api/catalogApi.js";
import MediaDetailsPage from "./MediaDetailsPage.jsx";

function MoviePersonalDetails({ item }) {
    const { stoppedAtMinute, runtimeMinutes, watchedAt } = item;
    return <>
        {stoppedAtMinute != null && <>
            <dt>Stopped at</dt>
            <dd>
                {formatMediaDuration(stoppedAtMinute)}
                {runtimeMinutes > 0 && ` of ${formatMediaDuration(runtimeMinutes)}`}
                <MediaProgress value={stoppedAtMinute} total={runtimeMinutes} />
            </dd>
        </>}
        {watchedAt && <>
            <dt>Watched on</dt>
            <dd><time dateTime={watchedAt}>{watchedAt}</time></dd>
        </>}
    </>;
}

const movieMedia = {
    type: "movie",
    label: "movie",
    libraryLabel: "movies",
    backPath: "/library/movies",
    idField: "tmdbId",
    titleField: "title",
    imageLabel: "poster",
    ratingSource: "TMDB",
    targetType: "MOVIE",
    statuses: MOVIE_STATUS_LABELS,
    defaultStatus: "WANT_TO_WATCH",
    getLibrary: getUserMovies,
    getCatalogDetails: getMovieDetails,
    getFriendLibrary: getSocialUserMovies,
    addToLibrary: addMovieToLibrary,
    updateLibrary: updateLibraryMovie,
    removeFromLibrary: removeMovieFromLibrary,
    describe: (movie) => ({
        imageUrl: movie.posterPath && `https://image.tmdb.org/t/p/w500${movie.posterPath}`,
        releaseDate: movie.releaseDate,
        facts: [movie.runtimeMinutes != null ? formatMediaDuration(movie.runtimeMinutes) : null],
        rating: movie.voteAverage != null ? Number(movie.voteAverage).toFixed(1) : null,
        credits: movie.directors,
        creditLabel: movie.directors?.length === 1 ? "Director" : "Directors",
        overview: movie.overview,
    }),
    PersonalDetails: MoviePersonalDetails,
};

function MovieDetails() {
    return <MediaDetailsPage media={movieMedia} />;
}

export default MovieDetails;
