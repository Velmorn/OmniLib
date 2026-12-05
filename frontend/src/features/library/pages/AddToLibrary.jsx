import { useEffect, useMemo, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Link, useParams } from "react-router";
import { useLibraryToast } from "../context/LibraryToastContext.js";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { getUserMovies, addMovieToLibrary } from "../api/movieLibraryApi.js";
import { getUserTvSeries, addTvSeriesToLibrary } from "../api/tvSeriesLibraryApi.js";
import { getUserGames, addGameToLibrary } from "../api/gameLibraryApi.js";
import MOVIE_STATUS_LABELS from "../model/movieStatusLabels.js";
import TV_SERIES_STATUS_LABELS from "../model/tvSeriesStatusLabels.js";
import GAME_STATUS_LABELS from "../model/gameStatusLabels.js";
import AddToLibraryModal from "../components/AddToLibraryModal.jsx";
import { searchMovies, searchTvSeries, searchGames } from "@/features/catalog/api/catalogApi.js";
import "./AddToLibrary.scss";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w185";
const normalizeGame = (game) => {
    const coverUrl = game.cover?.url?.replace("t_thumb", "t_cover_big");
    const timestamp = game.firstReleaseDate ?? game.first_release_date;
    const firstReleaseDate = timestamp ? new Date(timestamp * 1000).toISOString().slice(0, 10) : "";
    return {
        id: game.id, title: game.name, image: coverUrl, date: firstReleaseDate,
        rating: game.rating == null ? null : `${(Math.floor(game.rating) / 10).toFixed(1)} IGDB`,
        mediaPreview: {
            igdbId: game.id, name: game.name, summary: game.summary, coverUrl, firstReleaseDate,
            igdbRating: game.rating, genres: game.genres?.map(({ name }) => name),
            platforms: game.platforms?.map(({ name }) => name),
        },
    };
};

const normalizeSeries = (item) => {
    const id = item.id ?? item.tmdbId;
    const name = item.name ?? item.title;
    const posterPath = item.posterPath ?? item.poster_path;
    const firstAirDate = item.firstAirDate ?? item.first_air_date;
    const voteAverage = item.voteAverage ?? item.vote_average;
    return {
        id, title: name, image: posterPath, date: firstAirDate, rating: voteAverage,
        mediaPreview: { tmdbId: id, name, overview: item.overview, posterPath, firstAirDate, voteAverage },
    };
};

const normalizeMovie = (item) => {
    const posterPath = item.posterPath ?? item.poster_path;
    const releaseDate = item.releaseDate ?? item.release_date;
    const voteAverage = item.voteAverage ?? item.vote_average;
    return {
        id: item.id, title: item.title, image: posterPath, date: releaseDate, rating: voteAverage,
        mediaPreview: {
            tmdbId: item.id, title: item.title, overview: item.overview, posterPath, releaseDate, voteAverage,
        },
    };
};

const MEDIA = {
    movies: { title: "movie", plural: "movies", back: "/library/movies", detail: (id) => `/movies/${id}`, get: getUserMovies, search: searchMovies, add: addMovieToLibrary, statuses: MOVIE_STATUS_LABELS, defaultStatus: "WANT_TO_WATCH", id: (item) => item.tmdbId, normalize: normalizeMovie },
    "tv-series": { title: "TV series", plural: "TV series", back: "/library/tv-series", detail: (id) => `/tv-series/${id}`, get: getUserTvSeries, search: searchTvSeries, add: addTvSeriesToLibrary, statuses: TV_SERIES_STATUS_LABELS, defaultStatus: "WANT_TO_WATCH", id: (item) => item.tmdbId, normalize: normalizeSeries },
    games: { title: "game", plural: "games", back: "/library/games", detail: (id) => `/games/${id}`, get: getUserGames, search: searchGames, add: addGameToLibrary, statuses: GAME_STATUS_LABELS, defaultStatus: "WANT_TO_PLAY", id: (item) => item.igdbId, normalize: normalizeGame, isGame: true },
};

function AddToLibrary() {
    const { mediaType } = useParams();
    if (!Object.hasOwn(MEDIA, mediaType)) {
        return <div className="add-library-page">
            <SiteHeader />
            <main className="add-library">
                <h1>Unknown content type</h1>
                <Link to="/library/movies">Return to movies</Link>
            </main>
        </div>;
    }
    return <LibrarySearch key={mediaType} mediaType={mediaType} config={MEDIA[mediaType]} />;
}

function LibrarySearch({ mediaType, config }) {
    const showAddedToast = useLibraryToast();
    const [libraryItems, setLibraryItems] = useState([]);
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [addingId, setAddingId] = useState(null);
    const [error, setError] = useState("");
    const [modalItem, setModalItem] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        config.get({ signal: controller.signal }).then((items) => setLibraryItems(Array.isArray(items) ? items : []))
            .catch((requestError) => { if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not load your library.")); });
        return () => controller.abort();
    }, [config]);

    useEffect(() => {
        const term = query.trim();
        if (term.length < 2) { setResults([]); setLoading(false); return undefined; }
        const controller = new AbortController();
        setLoading(true); setError("");
        const timeout = setTimeout(async () => {
            try {
                const response = await config.search(term, { signal: controller.signal });
                const raw = config.isGame ? (Array.isArray(response) ? response : []) : (Array.isArray(response?.results) ? response.results : []);
                setResults(raw.map(config.normalize));
            } catch (requestError) {
                if (!controller.signal.aborted && requestError.code !== "ERR_CANCELED") setError(getApiErrorMessage(requestError, `Could not search ${config.plural}.`));
            } finally { if (!controller.signal.aborted) setLoading(false); }
        }, 350);
        return () => { clearTimeout(timeout); controller.abort(); };
    }, [config, query]);

    const inLibrary = useMemo(() => new Set(libraryItems.map(config.id).filter((id) => id != null).map(String)), [libraryItems, config]);

    const openAddDialog = (item) => {
        setModalItem(item);
        setError("");
    };

    const closeAddDialog = () => {
        if (addingId === null) setModalItem(null);
    };

    const add = async (status) => {
        if (!modalItem || addingId !== null) return;

        const item = modalItem;
        const idField = config.isGame ? "igdbId" : "tmdbId";
        const markInLibrary = (entry) => {
            setLibraryItems((current) => {
                if (current.some((saved) => String(config.id(saved)) === String(item.id))) return current;
                return [...current, { ...entry, [idField]: item.id }];
            });
        };

        setAddingId(item.id);
        setError("");
        try {
            markInLibrary(await config.add(item.id, status));
            showAddedToast(item.title);
            setModalItem(null);
        } catch (requestError) {
            if (requestError.response?.status === 409) {
                markInLibrary();
                setError(`This ${config.title} is already in your library.`);
                setModalItem(null);
            } else {
                setError(getApiErrorMessage(requestError, `Could not add this ${config.title}.`));
            }
        } finally {
            setAddingId(null);
        }
    };

    return <div className="add-library-page">
        <SiteHeader />
        <main className="add-library">
            <Link className="add-library__back" to={config.back}>← Back to {config.plural}</Link>
            <header className="add-library__heading"><p>Add to your library</p><h1>Find a {config.title}</h1><span>Search and choose what to add.</span></header>
            <label className="add-library__search"><span aria-hidden="true">⌕</span><input type="search" autoFocus placeholder={`Search ${config.plural}...`} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <div className="add-library__results" aria-live="polite">
                {!query.trim() && <p className="add-library__message">Start typing to search {config.plural}.</p>}
                {query.trim().length === 1 && <p className="add-library__message">Enter at least 2 characters.</p>}
                {loading && <LogoLoader>Searching…</LogoLoader>}
                {!loading && query.trim().length >= 2 && !error && results.length === 0 && <p className="add-library__message">No results found.</p>}
                {error && <p className="add-library__error" role="alert">{error}</p>}
                {results.map((item) => {
                    const present = inLibrary.has(String(item.id));
                    const imageUrl = item.image ? config.isGame ? (item.image.startsWith("//") ? `https:${item.image}` : item.image) : `${IMAGE_BASE}${item.image}` : "";
                    return <article className="add-library__item" key={item.id}>
                        {imageUrl ? <img src={imageUrl} alt="" loading="lazy" /> : <div className="add-library__placeholder">No image</div>}
                        <div className="add-library__item-info"><h2><Link to={config.detail(item.id)} state={item.mediaPreview ? { mediaPreview: item.mediaPreview } : undefined}>{item.title}</Link></h2><span>{item.date?.slice(0, 4) || "Release date unknown"}{item.rating != null && ` · ${item.rating}`}</span></div>
                        <div className="add-library__item-actions"><button type="button" disabled={present || addingId !== null} onClick={() => openAddDialog(item)}>{present ? "Added" : "Add"}</button></div>
                    </article>;
                })}
            </div>
        </main>
        {modalItem && <AddToLibraryModal
            key={modalItem.id}
            title={modalItem.title}
            mediaType={config.isGame ? "game" : mediaType === "tv-series" ? "series" : "movie"}
            statuses={config.statuses}
            defaultStatus={config.defaultStatus}
            isAdding={addingId !== null}
            error={error}
            onClose={closeAddDialog}
            onAdd={add}
        />}
    </div>;
}

export default AddToLibrary;
