import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { ArrowRight, ChartColumn, Film, Gamepad2, ImageOff, LibraryBig, ListPlus, MessageSquareText, Play, Plus, Tv, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";
import { getUserMovies } from "@/features/library/api/movieLibraryApi.js";
import { getUserTvSeries } from "@/features/library/api/tvSeriesLibraryApi.js";
import { getUserGames } from "@/features/library/api/gameLibraryApi.js";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import MediaStatusBadge from "@/features/library/components/MediaStatusBadge.jsx";
import SearchField from "@/shared/ui/SearchField.jsx";
import formatMediaDuration from "@/shared/format/formatMediaDuration.js";
import { getMediaPoster, getMediaId, getMediaTitle } from "@/features/catalog/model/catalogMedia.js";
import "./LandingPage.scss";

const LIBRARIES = [
    { path: "movies", label: "Movies", singular: "movie", type: "MOVIE", Icon: Film, load: getUserMovies },
    { path: "tv-series", label: "TV series", singular: "series", type: "TV_SERIES", Icon: Tv, load: getUserTvSeries },
    { path: "games", label: "Games", singular: "game", type: "GAME", Icon: Gamepad2, load: getUserGames },
];

const SAMPLE_MOVIES = [
    { title: "Interstellar", posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", status: "IN_PROGRESS", stoppedAtMinute: 12, runtimeMinutes: 169 },
    { title: "Spider-Man: Into the Spider-Verse", posterPath: "/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg", status: "COMPLETED", rating: 9 },
    { title: "WALL·E", posterPath: "/hbhFnRzzg6ZDmm8YAmxBnQpQIPh.jpg", status: "COMPLETED", rating: 8 },
];

const pluralize = (count, singular, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`;

function Artwork({ src, Icon = ImageOff }) {
    const [failedSrc, setFailedSrc] = useState(null);
    return (
        <span className="landing-artwork" aria-hidden="true">
            {src && src !== failedSrc ? <img src={src} alt="" onError={() => setFailedSrc(src)} /> : <Icon size={20} />}
        </span>
    );
}

function ProgressBar({ minute, runtime }) {
    return minute != null && runtime > 0
        ? <progress className="landing-progress" value={Math.min(runtime, minute)} max={runtime} aria-label="Watch progress" />
        : null;
}

function GuestPreview() {
    const [query, setQuery] = useState("");
    const [selectedTitle, setSelectedTitle] = useState(SAMPLE_MOVIES[0].title);
    const entries = SAMPLE_MOVIES.filter((movie) => movie.title.toLowerCase().includes(query.trim().toLowerCase()));
    const selected = entries.find((movie) => movie.title === selectedTitle) ?? entries[0];
    return (
        <section className="landing-preview landing-panel" aria-labelledby="landing-preview-title">
            <div className="landing-preview__heading">
                <h2 id="landing-preview-title">Try the library</h2>
                <small aria-live="polite">{pluralize(entries.length, "movie")}</small>
            </div>
            <SearchField value={query} onChange={setQuery} label="Search the sample library" placeholder="Search sample movies…" />
            {entries.length ? <ul className="landing-preview__grid">
                {entries.map((movie) => (
                    <li key={movie.title}>
                        <button type="button" aria-pressed={selected === movie} onClick={() => setSelectedTitle(movie.title)}>
                            <Artwork src={getMediaPoster("MOVIE", movie, "w342")} Icon={Film} />
                            <strong>{movie.title}</strong>
                            <MediaStatusBadge mediaType="movie" status={movie.status} className="media-status-badge--compact" />
                        </button>
                    </li>
                ))}
            </ul> : <p role="status">No sample movies match your search.</p>}
            {selected && (
                <div className="landing-preview__details" aria-live="polite">
                    <strong>{selected.title}</strong>
                    {selected.rating != null
                        ? <span>Sample rating <span className="rating-star" aria-hidden="true">★</span> {selected.rating}/10</span>
                        : <span>{progressLabel("movies", selected)}</span>}
                    <ProgressBar minute={selected.stoppedAtMinute} runtime={selected.runtimeMinutes} />
                </div>
            )}
        </section>
    );
}

function GuestFeature({ icon: Icon, title, description, children }) {
    return <article className="landing-panel landing-feature">
        <div className="landing-feature__heading">
            <Icon size={19} aria-hidden="true" />
            <h3>{title}</h3>
        </div>
        <p>{description}</p>
        <div className="landing-feature__example">{children}</div>
    </article>;
}

function GuestFeatures() {
    return (
        <>
            <section className="landing-features" id="features" aria-labelledby="landing-features-title">
                <h2 id="landing-features-title">How OmniLib works</h2>
                <div className="landing-features__grid">
                    <GuestFeature icon={LibraryBig} title="Build your library"
                        description="Save movies, TV series, and games to one account. Search your collection and filter it by genre, release year, or rating.">
                        <ul className="landing-feature__media-types">
                            {LIBRARIES.map(({ label, Icon }) => <li key={label}>
                                <Icon size={15} aria-hidden="true" />{label}
                            </li>)}
                        </ul>
                    </GuestFeature>
                    <GuestFeature icon={Play} title="Keep track of your progress"
                        description="Mark what you want to start, what’s in progress, and what you’ve finished. Save a movie timestamp, a series episode, or your game playtime.">
                        <div className="landing-feature__progress">
                            <div><strong>Interstellar</strong><MediaStatusBadge mediaType="movie" status="IN_PROGRESS" className="media-status-badge--compact" /></div>
                            <span>Stopped at 12 min</span>
                            <ProgressBar minute={12} runtime={169} />
                        </div>
                    </GuestFeature>
                    <GuestFeature icon={ListPlus} title="Make lists for any occasion"
                        description="Plan a movie night, collect your favorites, or keep a backlog. Choose whether each list is private, for friends, or public.">
                        <div className="landing-feature__list">
                            <div><strong>Movie night</strong><small>3 movies</small></div>
                            <div className="landing-cover-strip">
                                {SAMPLE_MOVIES.map((movie) => <Artwork key={movie.title}
                                    src={getMediaPoster("MOVIE", movie, "w185")} Icon={Film} />)}
                            </div>
                        </div>
                    </GuestFeature>
                    <GuestFeature icon={MessageSquareText} title="Rate titles and write reviews"
                        description="Give a title a score out of 10, write down what you thought, and flag spoilers. Find everything you’ve written in My reviews.">
                        <div className="landing-feature__review">
                            <div><strong>WALL·E</strong><strong className="rating-star">★ 8/10</strong></div>
                            <small>Sample review</small>
                            <p>So much story in so few words.</p>
                        </div>
                    </GuestFeature>
                    <GuestFeature icon={ChartColumn} title="See your activity over time"
                        description="Explore viewing and playtime stats, rating distributions, and top genres. Select a month to see the titles behind the numbers.">
                        <div className="landing-feature__chart" role="img" aria-label="Sample monthly watches: January 3, February 6, March 4, April 8">
                            {[["Jan", 3], ["Feb", 6], ["Mar", 4], ["Apr", 8]].map(([month, total]) => (
                                <span className="landing-feature__month" key={month} aria-hidden="true">
                                    <span style={{ "--sample-count": total }} /><small>{month}</small>
                                </span>
                            ))}
                        </div>
                    </GuestFeature>
                    <GuestFeature icon={UsersRound} title="Share with friends"
                        description="Add friends by username, explore the libraries they share, and send recommendations for titles or whole lists. You decide who can see your libraries.">
                        <div className="landing-feature__recommendation">
                            <span><UsersRound size={18} aria-hidden="true" /></span>
                            <div><strong>Recommend to a friend</strong><small>Movies, series, games, or lists</small></div>
                        </div>
                    </GuestFeature>
                </div>
            </section>
            <section className="landing-panel landing-start" aria-labelledby="landing-start-title">
                <div>
                    <h2 id="landing-start-title">Start your own library</h2>
                    <p>Save your first movie, series, or game.</p>
                </div>
                <Link className="landing-cta" to="/authentication/sign-up">Create an account <ArrowRight size={17} aria-hidden="true" /></Link>
            </section>
        </>
    );
}

function progressLabel(path, item) {
    if (path === "tv-series" && item.currentSeasonNumber != null && item.currentEpisodeNumber != null) {
        return `S${String(item.currentSeasonNumber).padStart(2, "0")} E${String(item.currentEpisodeNumber).padStart(2, "0")}`;
    }
    if (path === "games" && item.playtimeMinutes != null) {
        return `${Number((item.playtimeMinutes / 60).toFixed(1))}h played`;
    }
    if (path === "movies" && item.stoppedAtMinute != null) return `Stopped at ${formatMediaDuration(item.stoppedAtMinute)}`;
    return "In progress";
}

const activityDate = (item) => item.lastWatchedAt ?? item.startedAt ?? item.createdAt ?? "";

function ContinueWatching({ libraries, loading, onRetry }) {
    const active = LIBRARIES.flatMap((section) => (libraries[section.path] ?? [])
        .filter((item) => item.status === "IN_PROGRESS")
        .map((item) => ({ section, item })))
        .sort((a, b) => activityDate(b.item).localeCompare(activityDate(a.item))).slice(0, 3);
    const hasError = Object.values(libraries).some((items) => items === null);

    return (
        <section className="landing-continue landing-panel" aria-labelledby="landing-continue-title">
            <h2 id="landing-continue-title">Continue where you left off</h2>
            {loading ? <LogoLoader variant="inline">Loading your library…</LogoLoader> : <>
                {active.length > 0 && <ul>
                    {active.map(({ section, item }) => {
                        const id = getMediaId(section.type, item);
                        return <li key={`${section.path}:${id}`}>
                            <Link to={`/${section.path}/${id}`}>
                                <Artwork src={getMediaPoster(section.type, item, "w185")} Icon={section.Icon} />
                                <div className="landing-continue__info">
                                    <strong>{getMediaTitle(section.type, item)}</strong>
                                    <small>{progressLabel(section.path, item)}</small>
                                    {section.path === "movies" && <ProgressBar minute={item.stoppedAtMinute} runtime={item.runtimeMinutes} />}
                                </div>
                                <span className="landing-continue__open" title="Open details"><ArrowRight size={17} aria-hidden="true" /></span>
                            </Link>
                        </li>;
                    })}
                </ul>}
                {!active.length && !hasError && (
                    <div className="landing-continue__empty">
                        <Play size={23} aria-hidden="true" />
                        <p>Items you mark as in progress will appear here.</p>
                    </div>
                )}
                {hasError && <p role="status">Some library data couldn’t load. <button className="landing-link-button" type="button" onClick={onRetry}>Try again</button></p>}
            </>}
        </section>
    );
}

function LibraryPortals({ libraries, loading }) {
    return (
        <section className="landing-portals" aria-labelledby="landing-portals-title">
            <h2 id="landing-portals-title">Your libraries</h2>
            <div className="landing-portals__grid">
                {LIBRARIES.map(({ path, type, label, singular, Icon }) => {
                    const items = libraries[path];
                    const recent = [...(items ?? [])]
                        .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")).slice(0, 3);
                    const inProgress = items?.filter((item) => item.status === "IN_PROGRESS").length ?? 0;
                    const backdrop = recent.map((item) => getMediaPoster(type, item, "w342")).find(Boolean);
                    return <article className="landing-portal landing-panel" key={path}>
                        <Link className="landing-portal__link" to={`/library/${path}`}>
                            <div className="landing-portal__collage landing-cover-strip">
                                {backdrop && <img className="landing-portal__backdrop" src={backdrop} alt="" loading="lazy" />}
                                {recent.length ? recent.map((item) => (
                                    <Artwork key={getMediaId(type, item)} src={getMediaPoster(type, item, "w342")} Icon={Icon} />
                                )) : <Icon size={28} aria-hidden="true" />}
                            </div>
                            <h3>{label} <ArrowRight size={17} aria-hidden="true" /></h3>
                        </Link>
                        <div className="landing-portal__footer">
                            <div className="landing-portal__counts">
                                <span>{loading ? "Loading…" : items == null ? "Count unavailable" : pluralize(items.length, singular, label.toLowerCase())}</span>
                                {!loading && inProgress > 0 && <Link to={`/library/${path}?status=IN_PROGRESS`}>{inProgress} in progress</Link>}
                            </div>
                            <Link to={`/library/add/${path}`} aria-label={`Add ${singular}`}><Plus size={15} aria-hidden="true" /> Add</Link>
                        </div>
                    </article>;
                })}
            </div>
        </section>
    );
}

function LandingContent({ user }) {
    const [libraries, setLibraries] = useState({});
    const [loading, setLoading] = useState(Boolean(user));
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!user) return;
        const controller = new AbortController();
        void Promise.allSettled(LIBRARIES.map(async ({ load }) => {
            const items = await load({ signal: controller.signal });
            if (!Array.isArray(items)) throw new Error("Invalid library response.");
            return items;
        })).then((results) => {
            if (controller.signal.aborted) return;
            setLibraries(Object.fromEntries(LIBRARIES.map(({ path }, index) => [
                path, results[index].status === "fulfilled" ? results[index].value : null,
            ])));
            setLoading(false);
        });
        return () => controller.abort();
    }, [user, attempt]);

    const retry = () => { setLoading(true); setAttempt((current) => current + 1); };
    const items = Object.values(libraries).flatMap((library) => library ?? []);
    const hasAllCounts = LIBRARIES.every(({ path }) => Array.isArray(libraries[path]));

    return (
        <main className="landing-main">
            <section className="landing-hero">
                <div className="landing-hero__copy">
                    {user ? <h1>Your library, <span>in reach.</span></h1> : <h1>Your personal <span>media library.</span></h1>}
                    <p>{user
                        ? "Pick up your next episode, return to a game, or find something on your watchlist."
                        : "Keep track of the movies, TV series, and games you love. Pick up where you left off, see what you’ve finished, and share recommendations with friends."}</p>
                    <Link className="landing-cta" to={user ? "/library/movies" : "/authentication/sign-up"}>
                        {user ? "Go to your library" : "Create an account"} <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    {user && hasAllCounts && (
                        <dl className="landing-hero__metrics">
                            <div><dt>Tracked</dt><dd>{items.length}</dd></div>
                            <div><dt>In progress</dt><dd>{items.filter((item) => item.status === "IN_PROGRESS").length}</dd></div>
                            <div><dt>Completed</dt><dd>{items.filter((item) => item.status === "COMPLETED").length}</dd></div>
                        </dl>
                    )}
                </div>
                {user ? <ContinueWatching libraries={libraries} loading={loading} onRetry={retry} /> : <GuestPreview />}
            </section>
            {user ? <LibraryPortals libraries={libraries} loading={loading} /> : <GuestFeatures />}
        </main>
    );
}

const COPYRIGHT_YEAR = new Date().getFullYear();
const DEVELOPERS = [
    "Oleksandr Podusovskyi",
    "Vladyslav Halaichkuk",
    "Maksym Kushnir",
    "Arsenii Prokopiuk",
];

function LandingFooter() {
    return (
        <footer className="landing-footer">
            <div>
                <p className="landing-footer__copyright">© {COPYRIGHT_YEAR} OmniLib. All rights reserved.</p>
                <p>A non-commercial project developed as part of a university Software Engineering course.</p>
            </div>
            <section aria-labelledby="landing-team-heading">
                <h2 id="landing-team-heading">Development team</h2>
                <ul>
                    <li className="landing-footer__highlight">
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                            <g fill="currentColor">
                                <path d="M5.4 8.4C3.5 7.2 3.3 4.7 4 2.9c1.8 1.3 2.4 3.5 1.4 5.5ZM5.2 12.6C2.9 12.3 1.6 10.3 1.5 8c2.3.5 3.7 2.2 3.7 4.6ZM7.1 16.4c-2.3.6-4.4-.9-5.3-2.8 2.3-.5 4.5.6 5.3 2.8Z" />
                                <path d="M5.9 11.1c-.2-2.1 1-3.7 3-4.3.2 2.1-.9 3.7-3 4.3ZM7.3 14.7c-.6-1.9.2-3.8 1.9-4.8.7 2-.1 3.8-1.9 4.8Z" />
                                <path transform="translate(24 0) scale(-1 1)" d="M5.4 8.4C3.5 7.2 3.3 4.7 4 2.9c1.8 1.3 2.4 3.5 1.4 5.5ZM5.2 12.6C2.9 12.3 1.6 10.3 1.5 8c2.3.5 3.7 2.2 3.7 4.6ZM7.1 16.4c-2.3.6-4.4-.9-5.3-2.8 2.3-.5 4.5.6 5.3 2.8ZM5.9 11.1c-.2-2.1 1-3.7 3-4.3.2 2.1-.9 3.7-3 4.3ZM7.3 14.7c-.6-1.9.2-3.8 1.9-4.8.7 2-.1 3.8-1.9 4.8Z" />
                            </g>
                            <path d="M5.4 7.6c-1 6 1.8 10.9 8.6 13.1M18.6 7.6c1 6-1.8 10.9-8.6 13.1" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                        </svg>
                        <strong>Maksym Lysyi</strong>
                    </li>
                    {DEVELOPERS.map((name) => <li key={name}>{name}</li>)}
                </ul>
            </section>
        </footer>
    );
}

function LandingPage() {
    const { user } = useAuthentication();

    return (
        <div className="landing-page">
            {user ? <SiteHeader homePath="/" /> : <header className="landing-header">
                <Link className="landing-header__brand" to="/" aria-label="OmniLib home">
                    <span className="landing-header__logo" aria-hidden="true" /> OmniLib
                </Link>
                <nav aria-label="Main navigation">
                    <a href="#features">Features</a>
                    <Link to="/authentication/login">Sign in</Link>
                </nav>
            </header>}
            <LandingContent key={user ? `user:${user.id ?? user.username}` : "guest"} user={user} />
            <LandingFooter />
        </div>
    );
}

export default LandingPage;
