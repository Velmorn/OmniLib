import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { readActivityFilter } from "../model/libraryActivity.js";

const LIST_FILTERS = ["status", "personal", "genre", "director", "creator", "developer", "platform"];
const NUMERIC_FILTERS = ["year", "rating"];
const SORT_ORDERS = /^(title|year|rating)-(asc|desc)$/;
const PAGE_SIZES = [12, 18, 24, 36, 48];

function readNumericFilter(params, key) {
    const rawValues = params.getAll(key).filter((value) => value.trim() !== "");
    const values = rawValues.map(Number).filter(Number.isFinite);
    if (params.get(`${key}Mode`) === "values" || values.length) {
        return { mode: "values", selection: values.length ? { values } : null };
    }

    const rawRange = params.get(`${key}Range`)?.split("..");
    const range = rawRange?.map(Number);
    const validRange = rawRange?.length === 2 && rawRange.every((value) => value.trim() !== "")
        && range.every(Number.isFinite) && range[0] <= range[1];
    return { mode: "range", selection: validRange ? { range } : null };
}

export default function useLibrarySearchParams() {
    const [params, setParams] = useSearchParams();

    const criteriaParams = new URLSearchParams(params);
    criteriaParams.delete("page");
    criteriaParams.delete("size");
    const criteriaKey = criteriaParams.toString();
    const page = Number(params.get("page"));
    const size = Number(params.get("size"));

    const criteria = useMemo(() => {
        const search = new URLSearchParams(criteriaKey);
        const sort = search.get("sort");
        return {
            filters: Object.fromEntries(LIST_FILTERS.map((key) => [key, search.getAll(key)])),
            year: readNumericFilter(search, "year"),
            rating: readNumericFilter(search, "rating"),
            activityFilter: readActivityFilter(search),
            query: search.get("q") ?? "",
            sort: SORT_ORDERS.test(sort) ? sort : "title-asc",
        };
    }, [criteriaKey]);

    const update = (change, { resetPage = true, replace = false } = {}) => {
        setParams((current) => {
            const next = new URLSearchParams(current);
            if (resetPage) next.delete("page");
            change(next);
            return next;
        }, { replace, preventScrollReset: true });
    };

    const setFilter = (key, values) => update((next) => {
        next.delete(key);
        values.forEach((value) => next.append(key, value));
    });

    const setNumericFilter = (key, mode, selection) => update((next) => {
        next.delete(key);
        next.delete(`${key}Range`);
        next.delete(`${key}Mode`);
        if (mode === "values") {
            next.set(`${key}Mode`, mode);
            selection?.values?.forEach((value) => next.append(key, value));
        } else if (selection?.range) {
            next.set(`${key}Range`, selection.range.join(".."));
        }
    }, { replace: mode === "range" && criteria[key].mode === "range" });

    const clearFilters = () => update((next) => {
        next.delete("activityMonth");
        next.delete("activity");
        LIST_FILTERS.forEach((key) => next.delete(key));
        NUMERIC_FILTERS.forEach((key) => {
            next.delete(key);
            next.delete(`${key}Range`);
        });
    });

    return {
        criteria,
        page: Number.isSafeInteger(page) && page > 0 ? page : 1,
        size: PAGE_SIZES.includes(size) ? size : 18,
        setFilter,
        setNumericFilter,
        clearActivity: () => update((next) => {
            next.delete("activityMonth");
            next.delete("activity");
        }),
        clearFilters,
        setQuery: (query) => update((next) => query ? next.set("q", query) : next.delete("q"), { replace: true }),
        setSort: (sort) => update((next) => sort === "title-asc" ? next.delete("sort") : next.set("sort", sort)),
        setPageSize: (size) => update((next) => size === 18 ? next.delete("size") : next.set("size", size)),
        setPage: (page) => update((next) => page === 1 ? next.delete("page") : next.set("page", page), { resetPage: false }),
    };
}
