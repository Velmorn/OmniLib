import { addTvSeriesToLibrary, getUserTvSeries, removeTvSeriesFromLibrary, updateLibraryTvSeries } from "@/features/library/api/tvSeriesLibraryApi.js";
import { getSocialUserTvSeries } from "@/features/social/api/socialApi.js";
import TV_SERIES_STATUS_LABELS from "@/features/library/model/tvSeriesStatusLabels.js";
import MediaProgress from "../components/MediaProgress.jsx";
import { getTvSeriesDetails } from "../api/catalogApi.js";
import MediaDetailsPage from "./MediaDetailsPage.jsx";

function getWatchedEpisodeCount(series) {
    const { currentSeasonNumber: season, currentEpisodeNumber: episode, episodesBySeason } = series;
    if (!(season > 0) || !(episode > 0) || !(episodesBySeason?.[season] >= episode)) return null;

    let count = episode;
    for (let previous = 1; previous < season; previous++) {
        const seasonCount = episodesBySeason[previous];
        if (seasonCount == null) return null;
        count += seasonCount;
    }
    return count;
}

function SeriesPersonalDetails({ item }) {
    const { currentSeasonNumber, currentEpisodeNumber, lastWatchedAt, numberOfEpisodes } = item;
    const lastWatchedDate = lastWatchedAt?.slice(0, 10);
    const watchedEpisodeCount = getWatchedEpisodeCount(item);
    return <>
        {currentSeasonNumber != null && currentEpisodeNumber != null && <>
            <dt>Viewing progress</dt>
            <dd>
                Season {currentSeasonNumber}, episode {currentEpisodeNumber}
                {watchedEpisodeCount != null && <MediaProgress value={watchedEpisodeCount} total={numberOfEpisodes} />}
            </dd>
        </>}
        {lastWatchedDate && <>
            <dt>Last watched</dt>
            <dd><time dateTime={lastWatchedDate}>{lastWatchedDate}</time></dd>
        </>}
    </>;
}

const seriesMedia = {
    type: "series",
    label: "TV series",
    libraryLabel: "TV series",
    backPath: "/library/tv-series",
    idField: "tmdbId",
    titleField: "name",
    imageLabel: "poster",
    ratingSource: "TMDB",
    targetType: "TV_SERIES",
    statuses: TV_SERIES_STATUS_LABELS,
    defaultStatus: "WANT_TO_WATCH",
    getLibrary: getUserTvSeries,
    getCatalogDetails: getTvSeriesDetails,
    getFriendLibrary: getSocialUserTvSeries,
    addToLibrary: addTvSeriesToLibrary,
    updateLibrary: updateLibraryTvSeries,
    removeFromLibrary: removeTvSeriesFromLibrary,
    describe: (series) => ({
        imageUrl: series.posterPath && `https://image.tmdb.org/t/p/w500${series.posterPath}`,
        releaseDate: series.firstAirDate,
        facts: [
            series.numberOfSeasons != null ? `${series.numberOfSeasons} ${series.numberOfSeasons === 1 ? "season" : "seasons"}` : null,
            series.numberOfEpisodes != null ? `${series.numberOfEpisodes} ${series.numberOfEpisodes === 1 ? "episode" : "episodes"}` : null,
            series.lastAirDate && series.lastAirDate !== series.firstAirDate
                ? `Last aired ${series.lastAirDate.split("-").reverse().join("/")}` : null,
        ],
        rating: series.voteAverage != null ? Number(series.voteAverage).toFixed(1) : null,
        credits: series.creators,
        creditLabel: "Created by",
        overview: series.overview,
    }),
    PersonalDetails: SeriesPersonalDetails,
};

function TvSeriesDetails() {
    return <MediaDetailsPage media={seriesMedia} />;
}

export default TvSeriesDetails;
