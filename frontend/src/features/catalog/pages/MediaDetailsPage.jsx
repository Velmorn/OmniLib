import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Heart, ListPlus, Pencil, Plus, Share2, Trash2 } from "lucide-react";
import loadLibraryItemDetails from "../api/loadLibraryItemDetails.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import ExpandableDescription from "@/shared/ui/ExpandableDescription.jsx";
import AddToLibraryModal from "@/features/library/components/AddToLibraryModal.jsx";
import BackdropGallery from "../components/BackdropGallery.jsx";
import MediaStatusBadge from "@/features/library/components/MediaStatusBadge.jsx";
import EditLibraryDetailsModal from "@/features/library/components/EditLibraryDetailsModal.jsx";
import RemoveLibraryItemModal from "@/features/library/components/RemoveLibraryItemModal.jsx";
import AddToListModal from "@/features/content-lists/components/AddToListModal.jsx";
import ShareRecommendationModal from "@/features/recommendations/components/ShareRecommendationModal.jsx";
import MovieReviewModal from "@/features/reviews/components/MovieReviewModal.jsx";
import MediaReviews from "@/features/reviews/components/MediaReviews.jsx";
import SectionSwitcher from "@/shared/ui/SectionSwitcher.jsx";
import { useLibraryToast } from "@/features/library/context/LibraryToastContext.js";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";
import "./MediaDetails.scss";

function MediaDetailsPage({ media }) {
    const id = useParams()[media.idField];
    const { state } = useLocation();
    const candidate = state?.mediaPreview ?? (media.type === "movie" ? state?.moviePreview : null);
    const preview = String(candidate?.[media.idField]) === id && candidate?.[media.titleField] ? candidate : null;
    return <MediaDetails key={id} id={id} preview={preview} media={media} />;
}

function MediaDetails({ id, preview, media }) {
    const { label, idField, titleField, type, backPath, statuses, defaultStatus, targetType,
        getLibrary, getCatalogDetails, getFriendLibrary, addToLibrary, updateLibrary, removeFromLibrary,
        describe, PersonalDetails } = media;
    const { user } = useAuthentication();
    const showAddedToast = useLibraryToast();
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [loading, setLoading] = useState(true);
    const [activeDialog, setActiveDialog] = useState(null);
    const [isFavoriteBusy, setIsFavoriteBusy] = useState(false);
    const [addIntent, setAddIntent] = useState(null);
    const [addError, setAddError] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const inLibrary = Boolean(item?.status);
    const selectedTab = new URLSearchParams(search).get("tab");
    const isReviewTab = selectedTab === "review";
    const isDetailsTab = inLibrary && selectedTab === "details";
    const tabLinks = [
        { to: pathname, label: "Gallery" },
        ...(inLibrary ? [{ to: `${pathname}?tab=details`, label: "Your details" }] : []),
        { to: `${pathname}?tab=review`, label: "Review" },
    ].map((link) => ({ ...link, state: preview ? { mediaPreview: preview } : undefined }));
    const title = item?.[titleField];
    const presentation = item ? describe(item) : null;
    const genres = item?.genres?.map((genre) => typeof genre === "string" ? genre : genre?.name)
        .filter(Boolean).join(", ");
    const facts = [
        presentation?.releaseDate?.split("-").reverse().join("/"),
        genres,
        ...(presentation?.facts ?? []),
    ].filter(Boolean).join(" · ");
    const dialogItem = item && { ...item, title };

    useEffect(() => {
        const controller = new AbortController();
        const signal = controller.signal;

        async function loadDetails() {
            try {
                const details = await loadLibraryItemDetails({
                    id, idField, getLibrary, getCatalogDetails, preview, signal,
                });
                if (!signal.aborted) setItem(details);
            } catch (requestError) {
                if (!signal.aborted) setError(getApiErrorMessage(requestError, `Failed to load ${label} details.`));
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }

        void loadDetails();
        return () => controller.abort();
    }, [preview, id, idField, getLibrary, getCatalogDetails, label]);

    const handleAdd = async (status) => {
        setIsAdding(true);
        setAddError("");
        try {
            setItem(await addToLibrary(id, status));
            showAddedToast(title);
            setAddIntent(null);
            if (addIntent === "review") setActiveDialog("review");
        } catch (requestError) {
            setAddError(getApiErrorMessage(requestError, `Could not add this ${label} to your library.`));
        } finally {
            setIsAdding(false);
        }
    };

    const openAdd = (intent) => {
        setAddError("");
        setAddIntent(intent);
    };

    const openReview = () => {
        if (inLibrary) setActiveDialog("review");
        else openAdd("review");
    };

    const updateItem = async (changes) => {
        const updated = await updateLibrary(id, changes);
        setItem((current) => ({ ...current, ...updated }));
        setActionError("");
        return updated;
    };

    const handleFavoriteToggle = async () => {
        setIsFavoriteBusy(true);
        setActionError("");
        try {
            await updateItem({ favorite: !item.favorite });
        } catch (requestError) {
            setActionError(getApiErrorMessage(requestError, "Could not update favorites."));
        } finally {
            setIsFavoriteBusy(false);
        }
    };

    const handleDeleteReview = () => updateItem({ review: null });

    const handleRemove = async () => {
        await removeFromLibrary(id);
        navigate(backPath, { replace: true });
    };

    return (
        <div className="media-details-page">
            <SiteHeader />
            <main className="media-details">
                <Link className="media-details__back" to={backPath}>← Back to {media.libraryLabel}</Link>
                {loading && <LogoLoader>Loading {label}…</LogoLoader>}
                {!loading && error && <p className="media-details__error" role="alert">{error}</p>}
                {!loading && item && <>
                    <article className="media-details__hero media-details__hero--large">
                        {presentation.imageUrl
                            ? <img className="media-details__poster" src={presentation.imageUrl} alt={`${title} ${media.imageLabel}`} />
                            : <div className="media-details__poster media-details__poster--empty">No {media.imageLabel}</div>}
                        <div className="media-details__hero-copy">
                            <div className="media-details__heading">
                                <h1 className={title.length > 42 ? "media-details__title--long" : undefined}>
                                    {title}
                                    {presentation.releaseDate && <> <span className="media-details__release-year">({presentation.releaseDate.slice(0, 4)})</span></>}
                                </h1>
                                <div className="media-details__actions" role="group" aria-label={`${label} actions`}>
                                    {inLibrary ? <>
                                        <button className={`media-details__favorite${item.favorite ? " media-details__favorite--active" : ""}`} type="button" aria-label={item.favorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={Boolean(item.favorite)} title={item.favorite ? "Remove from favorites" : "Add to favorites"} disabled={isFavoriteBusy} onClick={handleFavoriteToggle}>
                                            <Heart size={20} fill={item.favorite ? "currentColor" : "none"} aria-hidden="true" />
                                        </button>
                                        <button className="media-details__action-button" type="button" aria-label="Share" title="Share"
                                            onClick={() => setActiveDialog("share")}>
                                            <Share2 size={18} aria-hidden="true" />
                                        </button>
                                        <button className="media-details__action-button" type="button" aria-label="Add to list" title="Add to list"
                                            onClick={() => setActiveDialog("list")}>
                                            <ListPlus size={18} aria-hidden="true" />
                                        </button>
                                        <button className="media-details__action-button" type="button" aria-label="Remove from library"
                                            title="Remove from library" onClick={() => setActiveDialog("remove")}>
                                            <Trash2 size={18} aria-hidden="true" />
                                        </button>
                                    </> : (
                                        <button className="media-details__add" type="button" onClick={() => openAdd("library")}>
                                            <Plus size={18} aria-hidden="true" />
                                            Add to library
                                        </button>
                                    )}
                                </div>
                            </div>
                            {facts && <p className="media-details__catalog-facts">{facts}</p>}
                            {presentation.rating != null && (
                                <p className="media-details__catalog-rating">
                                    <span className="rating-star" aria-hidden="true">★</span> {presentation.rating}/10 <small>{media.ratingSource}</small>
                                </p>
                            )}
                            {presentation.credits?.length > 0 && (
                                <p className="media-details__credit">
                                    <span>{presentation.creditLabel}</span> {presentation.credits.join(", ")}
                                </p>
                            )}
                            <h2 className="media-details__overview-heading">Overview</h2>
                            <ExpandableDescription className="media-details__overview" previewLimit={450}
                                expandInDialog text={presentation.overview?.trim() || "No overview available."} />
                        </div>
                    </article>
                    {actionError && <p className="media-details__error" role="alert">{actionError}</p>}
                    <div className="media-details__content">
                        <SectionSwitcher links={tabLinks} activeIndex={isReviewTab ? tabLinks.length - 1 : isDetailsTab ? 1 : 0}
                            label={`${label} sections`} className="media-details__switcher" />
                        {isReviewTab ? (
                            <MediaReviews item={item} idField={idField} getFriendLibrary={getFriendLibrary}
                                user={user} onWriteReview={openReview} onDeleteReview={handleDeleteReview} />
                        ) : isDetailsTab ? (
                            <section className="media-details__personal-details" aria-labelledby="media-personal-details-title">
                                <div className="media-details__details-heading">
                                    <h2 id="media-personal-details-title">Your details</h2>
                                    <button type="button" aria-label="Edit details" title="Edit details"
                                        onClick={() => setActiveDialog("details")}>
                                        <Pencil size={16} aria-hidden="true" />
                                    </button>
                                </div>
                                <dl>
                                    <dt>{type === "game" ? "Play status" : "Watch status"}</dt>
                                    <dd><MediaStatusBadge mediaType={type} status={item.status} /></dd>
                                    <PersonalDetails item={item} />
                                    {item.startedAt && <>
                                        <dt>Started</dt>
                                        <dd><time dateTime={item.startedAt}>{item.startedAt}</time></dd>
                                    </>}
                                    {item.completedAt && <>
                                        <dt>Completed</dt>
                                        <dd><time dateTime={item.completedAt}>{item.completedAt}</time></dd>
                                    </>}
                                    <dt>Your rating</dt>
                                    <dd>{item.rating != null
                                        ? <><span className="rating-star" aria-hidden="true">★</span> {item.rating}/10</>
                                        : "No rating yet"}</dd>
                                </dl>
                            </section>
                        ) : (
                            <BackdropGallery paths={item.backdropPaths}
                                screenshotUrls={type === "game" ? item.screenshotUrls ?? [] : undefined}
                                title={title} horizontal emptyText={type === "game" ? "No screenshots available." : "No stills available."} />
                        )}
                    </div>
                </>}
            </main>
            {addIntent && item && <AddToLibraryModal
                title={title}
                mediaType={type}
                statuses={statuses}
                defaultStatus={defaultStatus}
                isAdding={isAdding}
                error={addError}
                onClose={() => { if (!isAdding) setAddIntent(null); }}
                onAdd={handleAdd}
            />}
            {activeDialog === "details" && item && <EditLibraryDetailsModal
                item={dialogItem} mediaType={type} statuses={statuses}
                onSave={updateItem} onClose={() => setActiveDialog(null)}
            />}
            {activeDialog === "remove" && item && <RemoveLibraryItemModal title={title}
                onConfirm={handleRemove} onClose={() => setActiveDialog(null)} />}
            {activeDialog === "share" && item && <ShareRecommendationModal
                title={title} targetType={targetType} targetId={item[idField]}
                onClose={() => setActiveDialog(null)}
            />}
            {activeDialog === "list" && item && <AddToListModal
                item={dialogItem} mediaLabel={label} onClose={() => setActiveDialog(null)}
            />}
            {activeDialog === "review" && item && <MovieReviewModal
                movie={dialogItem} mediaLabel={label}
                onClose={() => setActiveDialog(null)}
                onSave={(review) => updateItem({ review })}
            />}
        </div>
    );
}

export default MediaDetailsPage;
