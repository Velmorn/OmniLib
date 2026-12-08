import { useEffect, useId, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useNavigate } from "react-router";
import FilterPanel from "../components/FilterPanel.jsx";
import GameCard from "../components/GameCard.jsx";
import LibraryFilterTags from "../components/LibraryFilterTags.jsx";
import { LibraryTabs } from "../components/LibraryNavigation.jsx";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import MediaCollection from "@/shared/ui/MediaCollection.jsx";
import MovieCard from "../components/MovieCard.jsx";
import MovieReviewModal from "@/features/reviews/components/MovieReviewModal.jsx";
import ViewLayoutToggle from "@/shared/ui/ViewLayoutToggle.jsx";
import NumericFilter from "../components/NumericFilter.jsx";
import Pagination from "@/shared/ui/Pagination.jsx";
import PersonalLibraryFilter from "../components/PersonalLibraryFilter.jsx";
import RemoveLibraryItemModal from "../components/RemoveLibraryItemModal.jsx";
import SearchField from "@/shared/ui/SearchField.jsx";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import SortDropdown, { PageSizeDropdown } from "@/shared/ui/SortDropdown.jsx";
import TvSeriesCard from "../components/TvSeriesCard.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { indexLibraryItems, selectLibraryItems } from "../model/libraryItems.js";
import { libraryTypes } from "../model/libraryTypes.js";
import useContentLayout from "@/shared/preferences/useContentLayout.js";
import useLibrarySearchParams from "../hooks/useLibrarySearchParams.js";
import "./LibraryPage.scss";

const cards = { movies: MovieCard, "tv-series": TvSeriesCard, games: GameCard };
const formatRating = (value) => value.toFixed(1);

export default function LibraryPage({ type }) {
    const config = libraryTypes[type];
    const { label, plural, statuses, idField, mediaType, statusTitle, yearTitle = "Release year",
        ratingSource = "TMDB", load, normalize, update, remove, getTitle, facets } = config;
    const collectionName = type === "tv-series" ? plural : type;
    const Card = cards[type];
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [actionError, setActionError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [reviewItem, setReviewItem] = useState(null);
    const [itemToRemove, setItemToRemove] = useState(null);
    const [viewMode, setViewMode] = useContentLayout(type);
    const [filtersExpanded, setFiltersExpanded] = useState(false);
    const filtersId = useId();
    const { criteria, page, size, clearActivity, setFilter, setNumericFilter,
        clearFilters, setQuery, setSort, setPageSize, setPage } = useLibrarySearchParams();
    const { filters, year, rating, query, sort, activityFilter } = criteria;

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        load({ signal }).then((data) => {
            if (signal.aborted) return;
            if (!Array.isArray(data)) throw new Error("The server returned an invalid library.");
            setItems(normalize ? data.map(normalize) : data);
        }).catch((error) => {
            if (!signal.aborted) setLoadError(getApiErrorMessage(error, `Failed to load your ${label} library.`));
        }).finally(() => {
            if (!signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [attempt, label, load, normalize]);

    const { records, years, ratings, statusOptions, facetOptions } = useMemo(() => indexLibraryItems(items, config), [items, config]);
    const visibleItems = useMemo(() => selectLibraryItems(type, records, criteria), [type, records, criteria]);
    const hasActiveFilters = activityFilter || year.selection || rating.selection
        || filters.status.length || filters.personal.length || facets.some(({ key }) => filters[key].length);
    const showFilters = items.length > 0 || Boolean(hasActiveFilters);
    const totalPages = Math.ceil(visibleItems.length / size);
    const currentPage = Math.min(page, Math.max(1, totalPages));
    const pageItems = visibleItems.slice((currentPage - 1) * size, currentPage * size);
    const emptyMessage = items.length
        ? query.trim() ? `No ${collectionName} found for “${query.trim()}”.` : `No ${collectionName} match the selected filters.`
        : config.emptyMessage;
    const currentReviewItem = reviewItem && (items.find((item) => item[idField] === reviewItem[idField]) ?? reviewItem);

    const retry = () => {
        setLoadError("");
        setLoading(true);
        setAttempt((current) => current + 1);
    };

    const updateItem = async (item, changes) => {
        const id = item[idField];
        const updated = await update(id, changes);
        setItems((current) => current.map((entry) => {
            if (entry[idField] !== id) return entry;
            const merged = { ...entry, ...updated };
            return normalize ? normalize(merged) : merged;
        }));
    };

    const changeFavorite = async (item, favorite) => {
        try {
            await updateItem(item, { favorite });
        } catch (error) {
            setActionError(getApiErrorMessage(error, "Could not update favorites."));
            throw error;
        }
    };

    const confirmRemoval = async () => {
        const id = itemToRemove[idField];
        await remove(id);
        setItems((current) => current.filter((item) => item[idField] !== id));
    };

    return (
        <main className="library-page">
            <SiteHeader />
            <header className="library-page__header">
                <LibraryTabs />
                <div className="library-page__controls">
                    {!loading && !loadError && showFilters && <button className="library-page__filter-toggle" type="button"
                        aria-expanded={filtersExpanded} aria-controls={filtersId} onClick={() => setFiltersExpanded((open) => !open)}>
                        <SlidersHorizontal size={17} aria-hidden="true" />Filters
                    </button>}
                    <button className="library-page__add" type="button" onClick={() => navigate(`/library/add/${type}`)}>
                        + Add {label}
                    </button>
                </div>
            </header>
            {actionError && <p role="alert" className="library-page__error">{actionError}</p>}
            {loading ? <LogoLoader>Loading {collectionName}…</LogoLoader>
                : loadError ? <section className="library-page__load-error" role="alert">
                    <p>{loadError}</p><button type="button" onClick={retry}>Try again</button>
                </section>
                : <div className={`library-page__content${showFilters ? "" : " library-page__content--without-filters"}`}>
                    {showFilters && <aside id={filtersId} className={`library-page__filters${filtersExpanded ? " library-page__filters--expanded" : ""}`}
                        aria-label={`${plural} filters`}>
                        {statusOptions.length > 0 && <FilterPanel title={statusTitle} statusType={mediaType} searchable={false}
                            options={statusOptions} selectedValues={filters.status} onSelectionChange={(values) => setFilter("status", values)} />}
                        <PersonalLibraryFilter items={items} selectedValues={filters.personal} onSelectionChange={(values) => setFilter("personal", values)} />
                        <NumericFilter title={yearTitle} values={years} mode={year.mode} selection={year.selection}
                            onChange={(mode, selection) => setNumericFilter("year", mode, selection)} />
                        <NumericFilter title={`${ratingSource} rating`} values={ratings} bounds={[0, 10]} step={0.1}
                            formatValue={formatRating} mode={rating.mode} selection={rating.selection}
                            onChange={(mode, selection) => setNumericFilter("rating", mode, selection)} />
                        {facets.map(({ key, ...facet }) => facetOptions[key].length > 0 && (
                            <FilterPanel key={key} title={facet.title} searchable={facet.searchable} searchThreshold={facet.searchThreshold}
                                options={facetOptions[key]} selectedValues={filters[key]} onSelectionChange={(values) => setFilter(key, values)} />
                        ))}
                    </aside>}
                    <section className="library-page__results" aria-label={plural}>
                        {items.length > 0 && <div className="library-page__toolbar">
                            <SearchField className="library-page__search" value={query} onChange={setQuery}
                                label={`Search ${collectionName}`} placeholder={`Search ${collectionName}…`} />
                            <SortDropdown value={sort} onChange={setSort} ratingSource={ratingSource} mediaType={collectionName} />
                            {visibleItems.length > 0 && <PageSizeDropdown value={size} onChange={setPageSize} />}
                            <ViewLayoutToggle value={viewMode} onChange={setViewMode} label="Library layout" />
                        </div>}
                        <LibraryFilterTags filters={filters} statusLabels={statuses} year={year} rating={rating}
                            ratingSource={ratingSource} activityFilter={activityFilter} onRemoveActivity={clearActivity}
                            onRemoveValues={setFilter} onRemoveNumeric={setNumericFilter} onClear={clearFilters} />
                        <MediaCollection layout={viewMode} emptyMessage={emptyMessage}>
                            {pageItems.map((item) => <Card key={item[idField]} layout={viewMode} {...{ [mediaType]: item }}
                                onDelete={() => setItemToRemove(item)} onSaveDetails={updateItem}
                                onFavoriteChange={changeFavorite} onOpenReview={setReviewItem}
                                onDeleteReview={(entry) => updateItem(entry, { review: null })} />)}
                        </MediaCollection>
                        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} label={`${plural} pages`} />
                    </section>
                </div>}
            {itemToRemove && <RemoveLibraryItemModal title={getTitle(itemToRemove)}
                onConfirm={confirmRemoval} onClose={() => setItemToRemove(null)} />}
            {currentReviewItem && <MovieReviewModal movie={{ ...currentReviewItem, title: getTitle(currentReviewItem) }}
                mediaLabel={label} onClose={() => setReviewItem(null)} onSave={(review) => updateItem(currentReviewItem, { review })} />}
        </main>
    );
}
