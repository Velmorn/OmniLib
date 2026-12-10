import { useEffect, useMemo, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { ArrowLeft, Layers, Plus } from "lucide-react";
import { Link, useLocation, useParams } from "react-router";
import LoadMoreButton from "@/shared/ui/LoadMoreButton.jsx";
import useVisibleCount from "@/shared/hooks/useVisibleCount.js";
import MediaCollection from "@/shared/ui/MediaCollection.jsx";
import GameCard from "@/features/library/components/GameCard.jsx";
import MovieCard from "@/features/library/components/MovieCard.jsx";
import ViewLayoutToggle from "@/shared/ui/ViewLayoutToggle.jsx";
import SortDropdown from "@/shared/ui/SortDropdown.jsx";
import TvSeriesCard from "@/features/library/components/TvSeriesCard.jsx";
import useContentLayout from "@/shared/preferences/useContentLayout.js";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import BulkAddToListModal from "../components/BulkAddToListModal.jsx";
import { addItemToList, getUserList, removeItemFromList } from "../api/contentListApi.js";
import { getListEntryDetails } from "../api/contentListPreviews.js";
import { getUserMovies } from "@/features/library/api/movieLibraryApi.js";
import { getUserTvSeries } from "@/features/library/api/tvSeriesLibraryApi.js";
import { getUserGames } from "@/features/library/api/gameLibraryApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { CONTENT_TYPE_LABELS, getListItemKey } from "../model/contentListMedia.js";
import { CONTENT_TYPES, getMediaId, getMediaTitle } from "@/features/catalog/model/catalogMedia.js";
import "./UserListDetails.scss";

const LIST_CARDS = {
    [CONTENT_TYPES.MOVIE]: { Card: MovieCard, prop: "movie", idField: "tmdbId", titleField: "title", label: "Movie" },
    [CONTENT_TYPES.TV_SERIES]: { Card: TvSeriesCard, prop: "series", idField: "tmdbId", titleField: "name", label: "TV series" },
    [CONTENT_TYPES.GAME]: { Card: GameCard, prop: "game", idField: "igdbId", titleField: "name", label: "Game" },
};

const GET_LIBRARY = {
    [CONTENT_TYPES.MOVIE]: getUserMovies,
    [CONTENT_TYPES.TV_SERIES]: getUserTvSeries,
    [CONTENT_TYPES.GAME]: getUserGames,
};

const SORT_OPTIONS = [
    { value: "title", label: "Title" },
    { value: "year", label: "Release year" },
    { value: "date", label: "Date added" },
];

function getSortValue(entry, field, media) {
    if (field === "title") return media ? getMediaTitle(entry.contentType, media) || null : null;
    if (field === "date") {
        const timestamp = Date.parse(entry.addedAt);
        return Number.isFinite(timestamp) ? timestamp : null;
    }
    const releaseDate = media?.releaseDate ?? media?.firstAirDate ?? media?.firstReleaseDate;
    const year = Number(releaseDate?.slice(0, 4) || NaN);
    return Number.isFinite(year) ? year : null;
}

function sortListEntries(items, sort, getMedia) {
    const [field, direction] = sort.split("-");
    const order = direction === "desc" ? -1 : 1;
    return items.map((entry) => ({ entry, value: getSortValue(entry, field, getMedia(entry)) }))
        .sort(({ value: a }, { value: b }) => {
            if (a == null) return b == null ? 0 : 1;
            if (b == null) return -1;
            const comparison = field === "title" ? a.localeCompare(b, undefined, { sensitivity: "base" }) : a - b;
            return comparison * order;
        })
        .map(({ entry }) => entry);
}

function UserListDetails({ readOnly = false }) {
    const { listId } = useParams();
    return <UserListDetailsPage key={`${listId}:${readOnly}`} listId={listId} readOnly={readOnly} />;
}

function UserListDetailsPage({ listId, readOnly }) {
    const { state } = useLocation();
    const profileUsername = readOnly && typeof state?.profileUsername === "string" ? state.profileUsername : null;
    const backTo = profileUsername ? `/user/${encodeURIComponent(profileUsername)}?tab=lists`
        : readOnly ? "/friends/recommendations" : "/library/lists";
    const [viewMode, setViewMode] = useContentLayout("lists");
    const [groupByType, setGroupByType] = useState(false);
    const [sort, setSort] = useState("date-asc");
    const [list, setList] = useState(null);
    const [library, setLibrary] = useState([]);
    const [catalogDetails, setCatalogDetails] = useState({});
    const [hasLibraryError, setHasLibraryError] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [removingKey, setRemovingKey] = useState("");
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        const loadList = async () => {
            try {
                const data = await getUserList(listId, { signal });
                signal.throwIfAborted();
                if (!data || !Array.isArray(data.items)) throw new Error("The server returned an invalid list.");
                setList(data);

                const types = Array.isArray(data.allowedContentTypes) ? data.allowedContentTypes : Object.keys(GET_LIBRARY);
                const contentTypes = [...new Set([...types, ...data.items.map((entry) => entry.contentType)])]
                    .filter((type) => Object.hasOwn(GET_LIBRARY, type));
                const results = await Promise.allSettled(contentTypes.map(async (type) => {
                    const entries = await GET_LIBRARY[type]({ signal });
                    if (!Array.isArray(entries)) throw new Error("Invalid library response.");
                    return entries.map((media) => ({ contentType: type, contentId: getMediaId(type, media), media }))
                        .filter((entry) => entry.contentId != null);
                }));
                signal.throwIfAborted();
                setHasLibraryError(results.some((result) => result.status === "rejected"));
                const libraryEntries = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
                setLibrary(libraryEntries);
                const savedKeys = new Set(libraryEntries.map(getListItemKey));
                const missingEntries = data.items.filter((entry) => !savedKeys.has(getListItemKey(entry)));
                const details = await getListEntryDetails(missingEntries, signal);
                signal.throwIfAborted();
                setCatalogDetails(details);
            } catch (requestError) {
                if (!signal.aborted) setError(getApiErrorMessage(requestError, "Could not load this list."));
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        };
        void loadList();
        return () => controller.abort();
    }, [listId, attempt]);

    const libraryByKey = useMemo(() => new Map(library.map((entry) => [getListItemKey(entry), entry])), [library]);
    const items = list?.items ?? [];
    const canGroupByType = items.some((entry) => entry.contentType !== items[0].contentType);
    const isGrouped = canGroupByType && groupByType;
    const [visibleCount, showMore] = useVisibleCount(12, `${sort}:${isGrouped}`);
    const getMedia = (entry) => {
        const key = getListItemKey(entry);
        return catalogDetails[key] ?? libraryByKey.get(key)?.media;
    };
    const sortedItems = sortListEntries(items, sort, getMedia);
    let slotsLeft = visibleCount;
    const groups = isGrouped
        ? Object.entries(CONTENT_TYPE_LABELS).flatMap(([type, label]) => {
            const entries = sortedItems.filter((entry) => entry.contentType === type).slice(0, slotsLeft);
            slotsLeft -= entries.length;
            return entries.length ? [{ type, label, entries }] : [];
        })
        : [{ type: "all", entries: sortedItems.slice(0, visibleCount) }];
    const existingKeys = new Set(list?.items.map(getListItemKey));
    const candidates = isAddOpen ? [...libraryByKey.values()].filter((entry) =>
        !existingKeys.has(getListItemKey(entry)) &&
        (!Array.isArray(list.allowedContentTypes) || list.allowedContentTypes.includes(entry.contentType))) : [];

    const addSelectedItem = async (entry, signal) => {
        let updated;
        try {
            updated = await addItemToList(listId, entry.contentType, entry.contentId, { signal });
        } catch (requestError) {
            if (requestError.response?.status !== 409) throw requestError;
            updated = await getUserList(listId, { signal });
            if (!updated?.items?.some((item) => getListItemKey(item) === getListItemKey(entry))) throw requestError;
        }
        signal.throwIfAborted();
        if (!Array.isArray(updated?.items)) throw new Error("The server returned an invalid list.");
        setList(updated);
    };

    const handleRemove = async (entry) => {
        const key = getListItemKey(entry);
        setRemovingKey(key);
        setActionError("");
        try {
            await removeItemFromList(list.id, entry.contentType, entry.contentId);
            setList((current) => ({ ...current, items: current.items.filter((item) => getListItemKey(item) !== key) }));
        } catch (requestError) {
            setActionError(getApiErrorMessage(requestError, "Could not remove this item from the list."));
        } finally {
            setRemovingKey("");
        }
    };

    return (
        <div className="user-list-details-page">
            <SiteHeader />
            <main className="user-list-details">
                <Link className="user-list-details__back" to={backTo}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    {profileUsername ? "Profile lists" : readOnly ? "Recommendations" : "All lists"}
                </Link>
                {loading && <LogoLoader>Loading list…</LogoLoader>}
                {!loading && error && (
                    <div className="user-list-details__state user-list-details__state--error" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={() => { setLoading(true); setError(""); setAttempt((value) => value + 1); }}>Try again</button>
                    </div>
                )}
                {!loading && list && !error && <>
                    <header className="user-list-details__header">
                        <div className="user-list-details__heading">
                            <h1>{list.name}</h1>
                            {!readOnly && <button className="user-list-details__add" type="button" disabled={Boolean(removingKey)}
                                onClick={() => setIsAddOpen(true)}><Plus size={17} aria-hidden="true" />Add items</button>}
                        </div>
                        {list.description && <p className="user-list-details__description">{list.description}</p>}
                        <div className="user-list-details__toolbar">
                            <p className="user-list-details__count">{list.items.length} {list.items.length === 1 ? "item" : "items"}</p>
                            {items.length > 0 && <div className="user-list-details__view-controls">
                                <SortDropdown value={sort} onChange={setSort} options={SORT_OPTIONS} mediaType="list items" />
                                {canGroupByType && <button className="user-list-details__group-toggle" type="button" aria-pressed={isGrouped}
                                    onClick={() => setGroupByType((current) => !current)}>
                                    <Layers size={17} aria-hidden="true" />Group by type
                                </button>}
                                <ViewLayoutToggle value={viewMode} onChange={setViewMode} label="List layout" />
                            </div>}
                        </div>
                    </header>
                    {actionError && <p className="user-list-details__action-error" role="alert">{actionError}</p>}
                    {list.items.length === 0 ? (
                        <div className="user-list-details__empty">
                            <h2>This list is empty</h2>
                            {!readOnly && <p>Select Add items to choose from your library.</p>}
                        </div>
                    ) : (
                        groups.map(({ type, label, entries }) => <div key={type} className="user-list-details__group">
                            {label && <h2>{label}</h2>}
                            <MediaCollection layout={viewMode}>
                                {entries.map((entry) => {
                                    const key = getListItemKey(entry);
                                    const { Card, prop, idField, titleField, label: itemLabel } = LIST_CARDS[entry.contentType];
                                    const media = getMedia(entry) ?? {
                                        [idField]: entry.contentId,
                                        [titleField]: `${itemLabel} #${entry.contentId}`,
                                    };

                                    return <Card key={key} layout={viewMode} {...{ [prop]: media }}
                                        onDelete={readOnly ? undefined : () => handleRemove(entry)}
                                        removeLabel="Remove from list" isDeleting={Boolean(removingKey)}>
                                        {entry.addedAt && <time className="user-list-details__added" dateTime={entry.addedAt}>
                                            Added {new Date(entry.addedAt).toLocaleDateString()}
                                        </time>}
                                    </Card>;
                                })}
                            </MediaCollection>
                        </div>)
                    )}
                    <LoadMoreButton remaining={items.length - visibleCount} onClick={showMore} label="Load more list items" />
                    {isAddOpen && !readOnly && <BulkAddToListModal title={list.name} candidates={candidates}
                        hasLibraryError={hasLibraryError} onAdd={addSelectedItem} onClose={() => setIsAddOpen(false)} />}
                </>}
            </main>
        </div>
    );
}

export default UserListDetails;
