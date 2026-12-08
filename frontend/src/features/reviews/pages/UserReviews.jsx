import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { useSearchParams } from "react-router";
import { getUserGames, updateLibraryGame } from "@/features/library/api/gameLibraryApi.js";
import { getUserMovies, updateLibraryMovie } from "@/features/library/api/movieLibraryApi.js";
import { getUserTvSeries, updateLibraryTvSeries } from "@/features/library/api/tvSeriesLibraryApi.js";
import LoadMoreButton from "@/shared/ui/LoadMoreButton.jsx";
import useVisibleCount from "@/shared/hooks/useVisibleCount.js";
import MovieReviewCard from "../components/MovieReviewCard.jsx";
import MovieReviewModal from "../components/MovieReviewModal.jsx";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import SortDropdown from "@/shared/ui/SortDropdown.jsx";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";
import { toLibraryMediaItem } from "@/features/library/model/libraryMedia.js";
import { compareReviews } from "../model/compareReviews.js";
import "./UserReviews.scss";

const LIBRARIES = {
    movie: { type: "movies", label: "movies", idField: "tmdbId", load: getUserMovies, update: updateLibraryMovie },
    series: { type: "tv-series", label: "TV series", idField: "tmdbId", load: getUserTvSeries, update: updateLibraryTvSeries },
    game: { type: "games", label: "games", idField: "igdbId", load: getUserGames, update: updateLibraryGame },
};
const librarySources = Object.values(LIBRARIES);
const CONTENT_TYPES = [
    { value: "movie", label: "Movies" },
    { value: "series", label: "TV series" },
    { value: "game", label: "Games" },
];
const SORT_OPTIONS = [
    { value: "title", label: "Title" },
    { value: "date", label: "Date added" },
    { value: "rating", label: "Rating" },
];
const DEFAULT_SORT = "date-desc";
const SORT_ORDERS = /^(title|date|rating)-(asc|desc)$/;

function getReviewSortValue(item, field) {
    if (field === "rating") return item.rating;
    const date = Date.parse(item.reviewDetails?.createdAt ?? item.reviewDetails?.editedAt);
    return Number.isFinite(date) ? date : null;
}

function sortReviews(reviews, sort) {
    const [field, direction] = sort.split("-");
    const order = direction === "asc" ? 1 : -1;
    return reviews.sort((a, b) => {
        if (field === "title") return order * a.title.localeCompare(b.title) || compareReviews(a, b);
        const valueA = getReviewSortValue(a, field);
        const valueB = getReviewSortValue(b, field);
        if (valueA == null && valueB != null) return 1;
        if (valueB == null && valueA != null) return -1;
        return order * (valueA - valueB) || compareReviews(a, b);
    });
}

function UserReviews() {
    const { user } = useAuthentication();
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const [editingReview, setEditingReview] = useState(null);
    const [pendingDeletes, setPendingDeletes] = useState([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const contentTypes = searchParams.getAll("type").filter((type) => Object.hasOwn(LIBRARIES, type));
    const requestedSort = searchParams.get("sort");
    const sort = SORT_ORDERS.test(requestedSort) ? requestedSort : DEFAULT_SORT;
    const [visibleCount, showMore] = useVisibleCount(12, `${contentTypes.join(",")}:${sort}`);
    const visibleReviews = sortReviews(
        result?.reviews.filter((item) => contentTypes.length === 0 || contentTypes.includes(item.mediaType)) ?? [],
        sort,
    );

    useEffect(() => {
        const controller = new AbortController();
        Promise.allSettled(librarySources.map(({ load }) => load({ signal: controller.signal })))
            .then((responses) => {
                if (controller.signal.aborted) return;

                const items = [];
                const failedLibraries = [];
                responses.forEach((response, index) => {
                    const { type, label } = librarySources[index];
                    if (response.status === "fulfilled" && Array.isArray(response.value)) {
                        items.push(...response.value.map((item) => toLibraryMediaItem(type, item)));
                    } else {
                        failedLibraries.push(label);
                    }
                });
                const reviews = items.filter((item) => item.reviewDetails || item.review || item.rating != null);
                setResult({ reviews, failedLibraries });
            });
        return () => controller.abort();
    }, [attempt]);

    const updateReview = async (item, review) => {
        const { type, idField, update } = LIBRARIES[item.mediaType];
        const updated = await update(item.mediaPreview[idField], { review });
        setResult((current) => ({
            ...current,
            reviews: review === null
                ? current.reviews.filter(({ key }) => key !== item.key)
                : current.reviews.map((entry) => entry.key === item.key ? toLibraryMediaItem(type, updated) : entry),
        }));
    };

    const deleteReview = async (item) => {
        setPendingDeletes((keys) => [...keys, item.key]);
        try {
            await updateReview(item, null);
        } finally {
            setPendingDeletes((keys) => keys.filter((key) => key !== item.key));
        }
    };

    const toggleContentType = (value) => {
        setSearchParams((current) => {
            const next = new URLSearchParams(current);
            const selected = new Set(current.getAll("type"));
            const wasSelected = selected.delete(value);
            if (!wasSelected) selected.add(value);
            next.delete("type");
            CONTENT_TYPES.forEach(({ value: type }) => {
                if (selected.has(type)) next.append("type", type);
            });
            return next;
        }, { preventScrollReset: true });
    };

    const changeSort = (nextSort) => {
        const [field] = nextSort.split("-");
        const order = sort.startsWith(`${field}-`) ? nextSort : `${field}-${field === "title" ? "asc" : "desc"}`;
        setSearchParams((current) => {
            const next = new URLSearchParams(current);
            if (order === DEFAULT_SORT) next.delete("sort");
            else next.set("sort", order);
            return next;
        }, { preventScrollReset: true });
    };

    return (
        <div className="user-reviews-page">
            <SiteHeader />
            <main className="user-reviews">
                <h1>My reviews</h1>
                <div className="user-reviews__toolbar" role="group" aria-label="Review filters and sorting">
                    <div className="user-reviews__types" role="group" aria-label="Filter reviews by content type">
                        {CONTENT_TYPES.map(({ value, label }) => (
                            <button key={value} type="button" aria-pressed={contentTypes.includes(value)}
                                onClick={() => toggleContentType(value)}>
                                {label}
                            </button>
                        ))}
                    </div>
                    <SortDropdown value={sort} options={SORT_OPTIONS} mediaType="reviews" onChange={changeSort} />
                </div>
                {!result && <LogoLoader>Loading reviews…</LogoLoader>}
                {result?.failedLibraries.length > 0 && (
                    <div className="user-reviews__error">
                        <p role="alert">Could not load reviews for {result.failedLibraries.join(", ")}.</p>
                        <button type="button" disabled={pendingDeletes.length > 0 || editingReview !== null} onClick={() => {
                            setResult(null);
                            setAttempt((value) => value + 1);
                        }}>Retry</button>
                    </div>
                )}
                {result?.reviews.length === 0 && result.failedLibraries.length === 0 && (
                    <p className="user-reviews__message">You don’t have any reviews yet.</p>
                )}
                {result?.reviews.length > 0 && visibleReviews.length === 0 && (
                    <p className="user-reviews__message" role="status">No reviews match the selected types.</p>
                )}
                {visibleReviews.length > 0 && (<>
                    <div className="user-reviews__cards">
                        {visibleReviews.slice(0, visibleCount).map((item) => (
                            <MovieReviewCard key={item.key} author={user} entry={item}
                                subject={item} viewerStatus={item.status} showSubjectArtwork inlineActions
                                actionsDisabled={pendingDeletes.includes(item.key)}
                                onEdit={() => setEditingReview(item)} onDelete={() => deleteReview(item)} />
                        ))}
                    </div>
                    <LoadMoreButton remaining={visibleReviews.length - visibleCount} onClick={showMore} label="Load more reviews" />
                </>)}
            </main>
            {editingReview && <MovieReviewModal movie={editingReview}
                onClose={() => setEditingReview(null)}
                onSave={(review) => updateReview(editingReview, review)} />}
        </div>
    );
}

export default UserReviews;
