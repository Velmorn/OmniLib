import { useEffect, useRef, useState } from "react";
import { Heart, ListPlus, MessageSquare, Pencil, Share2, Trash2 } from "lucide-react";
import { getApiErrorMessage } from "@/shared/api/api.js";
import MOVIE_STATUS_LABELS from "../model/movieStatusLabels.js";
import EditLibraryDetailsModal from "./EditLibraryDetailsModal.jsx";
import ShareRecommendationModal from "@/features/recommendations/components/ShareRecommendationModal.jsx";
import AddToListModal from "@/features/content-lists/components/AddToListModal.jsx";
import "./MovieActionsMenu.scss";

const TARGET_TYPES = { movie: "MOVIE", "TV series": "TV_SERIES", game: "GAME" };

function MovieActionsMenu({ movie, onDelete, removeLabel = "Remove from library", onSaveDetails, onFavoriteChange, onOpenReview, onDeleteReview, disabled = false, statusLabels = MOVIE_STATUS_LABELS, mediaLabel = "movie" }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const [error, setError] = useState("");
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isAddToListOpen, setIsAddToListOpen] = useState(false);
    const menuRef = useRef(null);
    const targetType = TARGET_TYPES[mediaLabel];
    const targetId = targetType === "GAME" ? movie.igdbId ?? movie.tmdbId : movie.tmdbId;
    const hasReview = movie.rating != null || Boolean(movie.review?.trim());

    useEffect(() => {
        if (!isOpen) return undefined;
        const handleClickOutside = (event) => {
            if (!menuRef.current?.contains(event.target)) setIsOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const runAction = async (action, closeAfter = false) => {
        setIsBusy(true);
        setError("");
        try {
            await action();
            if (closeAfter) setIsOpen(false);
        } catch (actionError) {
            setError(getApiErrorMessage(actionError, `Could not update this ${mediaLabel}. Please try again.`));
        } finally {
            setIsBusy(false);
        }
    };

    const openReview = () => {
        setIsOpen(false);
        onOpenReview?.(movie);
    };

    return (
        <div className="movie-actions-menu" ref={menuRef}>
            <button
                className="media-actions-menu__trigger"
                type="button"
                aria-label={`Options for ${movie.title}`}
                aria-haspopup="true"
                aria-expanded={isOpen}
                disabled={disabled}
                onClick={() => {
                    setError("");
                    setIsOpen((open) => !open);
                }}
            >
                ⋯
            </button>
            {isOpen && (
                <div className="movie-actions-menu__dropdown" role="group" aria-label={`${movie.title} actions`}>
                    {onSaveDetails && (
                        <button className="movie-actions-menu__item" type="button" disabled={disabled || isBusy}
                            onClick={() => { setIsOpen(false); setIsEditOpen(true); }}>
                            <Pencil size={16} aria-hidden="true" />
                            <span>Edit details</span>
                        </button>
                    )}
                    {onFavoriteChange && <button
                        className={`movie-actions-menu__item${movie.favorite ? " movie-actions-menu__item--favorite" : ""}`}
                        type="button"
                        role="checkbox"
                        aria-checked={Boolean(movie.favorite)}
                        disabled={disabled || isBusy}
                        onClick={() => runAction(() => onFavoriteChange?.(!movie.favorite))}
                    >
                        <Heart size={16} fill={movie.favorite ? "currentColor" : "none"} aria-hidden="true" />
                        <span>{movie.favorite ? "Remove from favorites" : "Add to favorites"}</span>
                    </button>}
                    {onOpenReview && <button className="movie-actions-menu__item" type="button" disabled={disabled || isBusy} onClick={openReview}>
                        {hasReview ? <Pencil size={16} aria-hidden="true" /> : <MessageSquare size={16} aria-hidden="true" />}
                        <span>{hasReview ? "Edit review" : "Add review"}</span>
                    </button>}
                    <button className="movie-actions-menu__item" type="button" disabled={disabled || isBusy} onClick={() => { setIsOpen(false); setIsAddToListOpen(true); }}>
                        <ListPlus size={16} aria-hidden="true" />
                        <span>Add to list</span>
                    </button>
                    {targetType && targetId != null && (
                        <button className="movie-actions-menu__item" type="button" disabled={disabled || isBusy}
                            onClick={() => { setIsOpen(false); setIsShareOpen(true); }}>
                            <Share2 size={16} aria-hidden="true" />
                            <span>Share</span>
                        </button>
                    )}
                    {hasReview && onDeleteReview && (
                        <button className="movie-actions-menu__item movie-actions-menu__item--danger" type="button" disabled={disabled || isBusy} onClick={() => runAction(onDeleteReview, true)}>
                            <Trash2 size={16} aria-hidden="true" />
                            <span>Delete review</span>
                        </button>
                    )}
                    {onDelete && <button className="movie-actions-menu__item movie-actions-menu__item--danger" type="button" disabled={disabled || isBusy} onClick={() => { setIsOpen(false); onDelete(); }}>
                        <Trash2 size={16} aria-hidden="true" />
                        <span>{removeLabel}</span>
                    </button>}
                    {error && <p className="movie-actions-menu__error" role="alert">{error}</p>}
                </div>
            )}
            {isShareOpen && <ShareRecommendationModal title={movie.title} targetType={targetType}
                targetId={targetId} onClose={() => setIsShareOpen(false)} />}
            {isEditOpen && (
                <EditLibraryDetailsModal
                    item={movie}
                    mediaType={mediaLabel === "TV series" ? "series" : mediaLabel}
                    statuses={statusLabels}
                    onSave={onSaveDetails}
                    onClose={() => setIsEditOpen(false)}
                />
            )}
            {isAddToListOpen && (
                <AddToListModal
                    item={movie}
                    mediaLabel={mediaLabel}
                    onClose={() => setIsAddToListOpen(false)}
                />
            )}
        </div>
    );
}

export default MovieActionsMenu;
