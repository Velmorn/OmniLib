import { useEffect, useMemo, useState } from "react";
import ColumnsChart from "../components/ColumnsChart.jsx";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { ArrowUpRight, BarChart3, Film, Star, Tv } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import SectionSwitcher from "@/shared/ui/SectionSwitcher.jsx";
import { getUserMovies } from "@/features/library/api/movieLibraryApi.js";
import { getUserTvSeries } from "@/features/library/api/tvSeriesLibraryApi.js";
import { getUserGames } from "@/features/library/api/gameLibraryApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { buildLibraryStatistics, count, duration, rating } from "../model/libraryStatistics.js";
import "./Statistics.scss";

const sections = [
    { type: "movies", label: "Movies", title: "Movie statistics", getLibrary: getUserMovies },
    { type: "tv-series", label: "TV series", title: "TV series statistics", getLibrary: getUserTvSeries },
    { type: "games", label: "Games", title: "Game statistics", getLibrary: getUserGames },
];
const sectionLinks = sections.map(({ type, label }) => ({ to: `/statistics/${type}`, label }));
const dateLabel = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

function Panel({ title, note, controls, children }) {
    return <section className="statistics__panel">
        <header className={controls ? "statistics__panel-header" : undefined}>
            <div><h2>{title}</h2>{note && <p>{note}</p>}</div>
            {controls}
        </header>
        {children}
    </section>;
}

function Empty({ children }) {
    return <p className="statistics__empty">{children}</p>;
}

function statusGradient(entries, total) {
    let end = 0;
    const stops = entries.filter((entry) => entry.count > 0).map(({ color, count: size }) => {
        const start = end;
        end += size;
        return `${color} ${start / total * 100}% ${end / total * 100}%`;
    });
    return `conic-gradient(${stops.join(", ")})`;
}

function StatusRing({ entries, total }) {
    return <div className="statistics__status">
        <div className="statistics__ring" aria-hidden="true" style={{ background: statusGradient(entries, total) }}>
            <div><strong>{count(total)}</strong><span>In library</span></div>
        </div>
        <ul className="statistics__legend" aria-label="Status counts">
            {entries.map(({ key, label, color, count: size }) => <li key={key}>
                <span className="statistics__swatch" style={{ backgroundColor: color }} aria-hidden="true" />
                <span>{label}</span><strong>{count(size)}</strong>
            </li>)}
        </ul>
    </div>;
}

function ActivityPanel({ type, activity, completionTime }) {
    const [params, setParams] = useSearchParams();
    const requestedYear = Number(params.get("year"));
    const year = activity.years.includes(requestedYear) ? requestedYear : activity.currentYear;
    const changeYear = (event) => {
        const selected = event.target.value;
        setParams((current) => {
            const next = new URLSearchParams(current);
            if (Number(selected) === activity.currentYear) next.delete("year");
            else next.set("year", selected);
            return next;
        }, { preventScrollReset: true });
    };
    const movie = type === "movies";
    const series = type === "tv-series";
    return <Panel title={movie ? "Monthly watches" : series ? "Monthly viewing activity" : "Completion timeline"}
        note={movie ? "Watch date, or date added when unavailable"
            : series ? "Completion dates and latest logged watches"
                : completionTime !== "—" ? `Average completion time: ${completionTime}` : null}
        controls={<label className="statistics__year-selector">
            Year
            <select value={year} onChange={changeYear}>
                {activity.years.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
        </label>}>
        <ColumnsChart groups={activity.groupsForYear(year)} series={activity.series}
            linkFor={(month, kind) => {
                const search = new URLSearchParams({ activityMonth: month });
                if (kind) search.set("activity", kind);
                return `/library/${type}?${search}`;
            }}
            empty={<Empty>No recorded activity in {year}.</Empty>} />
    </Panel>;
}

function RankedBars({ entries, empty }) {
    if (!entries.length) return <Empty>{empty}</Empty>;
    return <ol className="statistics__rank">
        {entries.map(({ key, label, value, text, note, to }) => <li key={key ?? label}>
            <div>
                {to ? <Link to={to}>{label}</Link> : <span>{label}</span>}
                {note && <small>{note}</small>}
                <strong>{text ?? count(value)}</strong>
            </div>
            <span className="statistics__rank-track" aria-hidden="true">
                <span style={{ width: `${value / entries[0].value * 100}%` }} />
            </span>
        </li>)}
    </ol>;
}

function genreEntries(groups, includeScore = false) {
    return groups.map(({ label, count: value, ratings }) => ({
        label, value,
        note: includeScore && ratings.length ? <><span className="rating-star" aria-hidden="true">★</span> {(ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)}</> : null,
    }));
}

function Showcase({ items, type }) {
    if (!items.length) return <Empty>{type === "movies" ? "Rate a movie or mark it as a favorite to feature it here." : "No favorite series yet."}</Empty>;

    return <ul className="statistics__showcase">
        {items.map((item) => {
            const title = item.title ?? item.name;
            const Icon = type === "movies" ? Film : Tv;
            return <li key={item.tmdbId}>
                <Link to={`/${type}/${item.tmdbId}`}>
                    <span className="statistics__poster">
                        {item.posterPath ? <img src={`https://image.tmdb.org/t/p/w185${item.posterPath}`} alt="" loading="lazy" /> : <Icon size={22} aria-hidden="true" />}
                    </span>
                    <span className="statistics__showcase-title">{title}</span>
                    {rating(item) != null && <small><Star className="rating-star" size={12} aria-hidden="true" />{rating(item)} / 10</small>}
                </Link>
            </li>;
        })}
    </ul>;
}

function Watching({ items }) {
    if (!items.length) return <Empty>No series in progress.</Empty>;
    return <ul className="statistics__watching">
        {items.map((item) => {
            const watchedDate = item.lastWatchedAt?.slice(0, 10);
            const seen = watchedDate ? new Date(`${watchedDate}T00:00:00`) : null;
            return <li key={item.tmdbId}>
                <Link to={`/tv-series/${item.tmdbId}`}>{item.name ?? item.title}</Link>
                <span>{item.currentSeasonNumber != null && item.currentEpisodeNumber != null
                    ? `S${String(item.currentSeasonNumber).padStart(2, "0")} E${String(item.currentEpisodeNumber).padStart(2, "0")}`
                    : "No episode logged"}</span>
                {seen && Number.isFinite(seen.getTime())
                    ? <time dateTime={watchedDate}>{dateLabel.format(seen)}</time> : <small>No watch date</small>}
            </li>;
        })}
    </ul>;
}

function Dashboard({ type, stats }) {
    const movie = type === "movies";
    const series = type === "tv-series";
    return <div className="statistics__dashboard">
        <dl className="statistics__metrics" aria-label="Key metrics">
            {stats.metrics.map(([label, value, note]) => <div className="statistics__metric" key={label}>
                <dt>{label}</dt><dd><strong>{value}</strong><small>{note}</small></dd>
            </div>)}
        </dl>
        <div className="statistics__columns">
            <Panel title="Status breakdown"><StatusRing entries={stats.status} total={stats.total} /></Panel>
            <Panel title="Rating distribution" note="Your scores from 1 to 10">
                <ColumnsChart groups={stats.ratings} series={[{ label: "Ratings" }]} empty={<Empty>No personal ratings yet.</Empty>} compact />
            </Panel>
        </div>
        {!movie && !series && <Panel title="Most played games" note="Top 7 by logged playtime">
            <RankedBars entries={stats.playtime.map((item) => ({
                key: item.igdbId, label: item.name, value: item.playtimeMinutes,
                text: duration(item.playtimeMinutes), to: `/games/${item.igdbId}`,
            }))} empty="No playtime logged yet." />
        </Panel>}
        <ActivityPanel type={type} activity={stats.activity} completionTime={stats.completionTime} />
        {series && <Panel title="Currently watching"><Watching items={stats.watching} /></Panel>}
        <div className="statistics__columns">
            <Panel title="Top genres" note={movie ? "Watched movies" : null}>
                <RankedBars entries={genreEntries(stats.genres, movie)} empty="No genre data yet." />
            </Panel>
            {movie ? <Panel title="Release decades">
                <ColumnsChart groups={stats.decades} series={[{ label: "Movies" }]} empty={<Empty>No release dates recorded.</Empty>} />
            </Panel> : series ? <Panel title="Favorites"><Showcase items={stats.featured} type={type} /></Panel>
                : <Panel title="Top platforms"><RankedBars entries={genreEntries(stats.platforms)} empty="No platform data yet." /></Panel>}
        </div>
        {movie && <Panel title="Hall of fame"><Showcase items={stats.featured} type={type} /></Panel>}
        {!movie && !series && <Panel title="Completion highlights">
            <dl className="statistics__highlights">
                {stats.highlights.map(({ label, item, detail }) => <div key={label}>
                    <dt>{label}</dt>
                    <dd>{item ? <><Link to={`/games/${item.igdbId}`}>{item.name}</Link><strong>{detail}</strong></> : "No data yet"}</dd>
                </div>)}
            </dl>
        </Panel>}
    </div>;
}

export default function Statistics({ type }) {
    const activeIndex = sections.findIndex((section) => section.type === type);
    const { title, getLibrary } = sections[activeIndex];
    const [items, setItems] = useState(null);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        getLibrary({ signal }).then((response) => {
            if (!Array.isArray(response)) throw new Error("The server returned an invalid library.");
            if (!signal.aborted) setItems(response);
        }).catch((requestError) => {
            if (!signal.aborted) setError(getApiErrorMessage(requestError, "Could not load statistics."));
        });
        return () => controller.abort();
    }, [getLibrary, retry]);

    const stats = useMemo(() => items && buildLibraryStatistics(type, items), [type, items]);
    return <div className="statistics-page">
        <SiteHeader />
        <main className="statistics">
            <header className="statistics__header">
                <h1>{title}</h1>
                <SectionSwitcher label="Statistics" links={sectionLinks} activeIndex={activeIndex} className="statistics__tabs" />
            </header>
            {error ? <div className="statistics__notice" role="alert">
                <span>{error}</span><button type="button" onClick={() => { setError(""); setRetry((value) => value + 1); }}>Retry</button>
            </div> : items === null ? <LogoLoader>Loading statistics…</LogoLoader>
                : stats ? <Dashboard type={type} stats={stats} />
                    : <div className="statistics__state">
                        <BarChart3 size={28} aria-hidden="true" />
                        <h2>No statistics yet</h2>
                        <Link to={`/library/${type}`}>Open library <ArrowUpRight size={16} aria-hidden="true" /></Link>
                    </div>}
        </main>
    </div>;
}
