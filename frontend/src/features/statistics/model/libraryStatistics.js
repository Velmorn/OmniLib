import movieStatuses from "@/features/library/model/movieStatusLabels.js";
import seriesStatuses from "@/features/library/model/tvSeriesStatusLabels.js";
import gameStatuses from "@/features/library/model/gameStatusLabels.js";
import { buildActivityTimeline } from "@/features/library/model/libraryActivity.js";

const statusColors = {
    COMPLETED: "var(--accent-green)",
    WANT_TO_WATCH: "var(--statistics-blue)",
    WANT_TO_PLAY: "var(--statistics-blue)",
    IN_PROGRESS: "var(--statistics-yellow)",
    ABANDONED: "var(--danger)",
};
const formatNumber = new Intl.NumberFormat();
const count = (value) => formatNumber.format(value);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const average = (values) => values.length ? sum(values) / values.length : null;
const validNumber = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
const rating = (item) => item.reviewDetails?.rating ?? item.rating;
const isRated = (item) => Number.isInteger(rating(item)) && rating(item) >= 1 && rating(item) <= 10;
const score = (value) => value == null ? "—" : `${value.toFixed(1)} / 10`;

function duration(minutes) {
    const rounded = Math.round(minutes);
    const hours = Math.floor(rounded / 60);
    const remainder = rounded % 60;
    return hours ? `${count(hours)}h${remainder ? ` ${remainder}m` : ""}` : `${remainder}m`;
}

function elapsedDays(item) {
    if (!item.startedAt || !item.completedAt) return null;
    const days = (Date.parse(item.completedAt.slice(0, 10)) - Date.parse(item.startedAt.slice(0, 10))) / 86_400_000;
    return validNumber(days) ? days : null;
}

function dayLabel(days) {
    if (days == null) return "—";
    const rounded = Math.round(days * 10) / 10;
    return `${rounded} ${rounded === 1 ? "day" : "days"}`;
}

function breakdown(items, field) {
    const groups = new Map();
    for (const item of items) {
        const labels = new Set(item[field]?.map((entry) => typeof entry === "string" ? entry : entry?.name).filter(Boolean));
        for (const label of labels) {
            const group = groups.get(label) ?? { label, count: 0, ratings: [] };
            group.count += 1;
            if (isRated(item)) group.ratings.push(rating(item));
            groups.set(label, group);
        }
    }
    return [...groups.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 5);
}

function decades(items) {
    const counts = new Map();
    for (const item of items) {
        const year = Number(item.releaseDate?.slice(0, 4));
        if (!Number.isInteger(year) || year <= 0) continue;
        const decade = Math.floor(year / 10) * 10;
        counts.set(decade, (counts.get(decade) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) => a - b)
        .map(([key, value]) => ({ key, label: `${key}s`, values: [value] }));
}

function episodesWatched(item) {
    if (item.status === "COMPLETED") return validNumber(item.numberOfEpisodes) ? item.numberOfEpisodes : 0;
    if (item.status !== "IN_PROGRESS" || !validNumber(item.currentSeasonNumber) || !validNumber(item.currentEpisodeNumber)) return 0;
    const previous = Object.entries(item.episodesBySeason ?? {})
        .filter(([season, episodes]) => Number(season) > 0 && Number(season) < item.currentSeasonNumber && validNumber(episodes));
    return sum(previous.map(([, episodes]) => episodes)) + item.currentEpisodeNumber;
}

function favorites(items) {
    return [...items].filter((item) => item.favorite)
        .sort((a, b) => (rating(b) ?? 0) - (rating(a) ?? 0)).slice(0, 6);
}

function movies(items, completed, rated, now) {
    const watchedThisYear = completed.filter((item) => item.watchedAt?.slice(0, 4) === String(now.getFullYear())).length;
    const backlog = items.filter((item) => ["WANT_TO_WATCH", "IN_PROGRESS"].includes(item.status));
    const progress = backlog.filter((item) => item.status === "IN_PROGRESS" && validNumber(item.stoppedAtMinute));
    const runtimes = completed.filter((item) => validNumber(item.runtimeMinutes));
    const paired = rated.filter((item) => validNumber(item.voteAverage) && item.voteAverage > 0);
    const delta = average(paired.map((item) => rating(item) - item.voteAverage));
    const sign = delta != null && delta >= 0 ? "+" : "";
    const hall = [...rated].sort((a, b) => rating(b) - rating(a) || Number(b.favorite) - Number(a.favorite));
    const featured = [...new Set([...hall, ...favorites(items)])].slice(0, 6);
    return {
        metrics: [
            ["Watched", count(completed.length), `${count(watchedThisYear)} in ${now.getFullYear()}`],
            ["Watch time", duration(sum(runtimes.map((item) => item.runtimeMinutes)) + sum(progress.map((item) => item.stoppedAtMinute))), "Based on available runtimes and progress"],
            ["Backlog", count(backlog.length), `${count(progress.length)} with saved progress`],
            ["Average score", score(average(rated.map(rating))), delta == null ? `${count(rated.length)} rated` : `${sign}${delta.toFixed(1)} vs TMDB`],
        ],
        genres: breakdown(completed, "genres"),
        decades: decades(items),
        featured,
    };
}

function series(items, completed) {
    const watching = items.filter((item) => item.status === "IN_PROGRESS");
    return {
        metrics: [
            ["Series completed", count(completed.length), `${count(watching.length)} in progress`],
            ["Episodes watched", count(sum(items.map(episodesWatched))), "Estimated from episode counts and progress"],
            ["Avg. completion time", dayLabel(average(completed.map(elapsedDays).filter(validNumber))), "Series with a start and finish date"],
            ["Reviews written", count(items.filter((item) => (item.reviewDetails?.text ?? item.review)?.trim()).length), `${count(items.filter((item) => item.favorite).length)} favorites`],
        ],
        watching: [...watching].sort((a, b) =>
            (b.lastWatchedAt?.slice(0, 10) ?? "").localeCompare(a.lastWatchedAt?.slice(0, 10) ?? "")),
        genres: breakdown(items, "genres"),
        featured: favorites(items),
    };
}

function games(items, completed, rated) {
    const withTime = items.filter((item) => validNumber(item.playtimeMinutes));
    const withCompletionTime = completed.map((item) => ({ item, days: elapsedDays(item) })).filter(({ days }) => validNumber(days));
    const longest = completed.filter((item) => validNumber(item.playtimeMinutes) && item.playtimeMinutes > 0)
        .reduce((best, item) => !best || item.playtimeMinutes > best.playtimeMinutes ? item : best, null);
    const fastest = withCompletionTime.reduce((best, entry) => !best || entry.days < best.days ? entry : best, null);
    return {
        metrics: [
            ["Total playtime", duration(sum(withTime.map((item) => item.playtimeMinutes))), withTime.length ? `${duration(average(withTime.map((item) => item.playtimeMinutes)))} per game with logged time` : "No playtime logged"],
            ["Games completed", count(completed.length), `${Math.round(completed.length / items.length * 100)}% of library`],
            ["Backlog", count(items.filter((item) => item.status === "WANT_TO_PLAY").length), "Want to play"],
            ["Average rating", score(average(rated.map(rating))), `${count(rated.length)} rated`],
        ],
        completionTime: dayLabel(average(withCompletionTime.map(({ days }) => days))),
        playtime: withTime.filter((item) => item.playtimeMinutes > 0)
            .sort((a, b) => b.playtimeMinutes - a.playtimeMinutes).slice(0, 7),
        genres: breakdown(items, "genres"),
        platforms: breakdown(items, "platforms"),
        highlights: [
            { label: "Longest by playtime", item: longest, detail: longest ? duration(longest.playtimeMinutes) : null },
            { label: "Fastest from start to finish", item: fastest?.item, detail: fastest ? dayLabel(fastest.days) : null },
        ],
    };
}

const configs = {
    movies: { statuses: movieStatuses, build: movies },
    "tv-series": { statuses: seriesStatuses, build: series },
    games: { statuses: gameStatuses, build: games },
};

export function buildLibraryStatistics(type, items, now = new Date()) {
    if (!items.length) return null;
    const config = configs[type];
    const completed = items.filter((item) => item.status === "COMPLETED");
    const rated = items.filter(isRated);
    const status = Object.entries(config.statuses).map(([key, label]) => ({
        key, label, color: statusColors[key],
        count: items.filter((item) => item.status === key).length,
    }));
    const unmatched = items.length - sum(status.map((entry) => entry.count));
    if (unmatched) status.push({ key: "other", label: "Other", color: "var(--text-muted)", count: unmatched });

    const ratingCounts = Array(10).fill(0);
    for (const item of rated) ratingCounts[rating(item) - 1] += 1;
    return {
        ...config.build(items, completed, rated, now),
        activity: buildActivityTimeline(type, items, now.getFullYear()),
        total: items.length,
        status,
        ratings: ratingCounts.map((value, index) => ({ key: index, label: String(index + 1), values: [value] })),
    };
}

export { count, duration, rating };
