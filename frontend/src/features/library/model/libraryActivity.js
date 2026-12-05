const activityByLibrary = {
    movies: [
        { key: "watched", label: "Watched", date: (item) => item.status === "COMPLETED" ? item.watchedAt ?? item.createdAt : null },
    ],
    "tv-series": [
        { key: "completed", label: "Completed", date: (item) => item.status === "COMPLETED" ? item.completedAt : null },
        { key: "last-watched", label: "Last watched", color: "var(--statistics-blue)", date: (item) => item.lastWatchedAt },
    ],
    games: [
        { key: "completed", label: "Completed", date: (item) => item.status === "COMPLETED" ? item.completedAt : null },
    ],
};
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
const monthTitle = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat(undefined, { month: "short", timeZone: "UTC" });

export const getActivityMonth = (date) => {
    const month = date?.slice(0, 7);
    return monthPattern.test(month) ? month : null;
};

export const formatActivityMonth = (month) => monthTitle.format(new Date(`${month}-01T00:00:00Z`));

export function readActivityFilter(params) {
    const month = getActivityMonth(params.get("activityMonth"));
    if (!month || month !== params.get("activityMonth")) return null;
    return { month, kind: params.get("activity") };
}

export function matchesActivityFilter(type, item, filter) {
    if (!filter) return true;
    const activities = activityByLibrary[type];
    const selected = activities.find(({ key }) => key === filter.kind);
    return (selected ? [selected] : activities).some(({ date }) => getActivityMonth(date(item)) === filter.month);
}

export function buildActivityTimeline(type, items, currentYear) {
    const activities = activityByLibrary[type];
    const years = new Set([currentYear]);
    const monthlyCounts = activities.map(({ date }) => {
        const counts = new Map();
        for (const item of items) {
            const month = getActivityMonth(date(item));
            if (!month) continue;
            years.add(Number(month.slice(0, 4)));
            counts.set(month, (counts.get(month) ?? 0) + 1);
        }
        return counts;
    });
    return {
        years: [...years].sort((a, b) => b - a),
        currentYear,
        series: activities.map(({ key, label, color }) => ({ key, label, color })),
        groupsForYear: (year) => Array.from({ length: 12 }, (_, index) => {
            const key = `${String(year).padStart(4, "0")}-${String(index + 1).padStart(2, "0")}`;
            return {
                key,
                label: monthShort.format(new Date(`${key}-01T00:00:00Z`)),
                fullLabel: formatActivityMonth(key),
                values: monthlyCounts.map((counts) => counts.get(key) ?? 0),
            };
        }),
    };
}
