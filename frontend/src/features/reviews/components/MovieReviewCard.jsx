import { useRef, useState } from "react";
import { Link } from "react-router";
import { ImageOff, Pencil, Trash2 } from "lucide-react";
import ConfirmActionModal from "@/shared/ui/ConfirmActionModal.jsx";
import ReviewSpoilerGate from "./ReviewSpoilerGate.jsx";
import ExpandableDescription from "@/shared/ui/ExpandableDescription.jsx";
import "@/features/library/components/MovieActionsMenu.scss";
import "./MovieReviewCard.scss";

function MovieReviewCard({ author, entry, onEdit, onDelete, subject, viewerStatus, fullText = false, showSubjectArtwork = false, inlineActions = false, actionsDisabled = false }) {
    const { username, avatarUrl } = author;
    const details = entry.reviewDetails;
    const rating = details?.rating ?? entry.rating;
    const review = (details?.text ?? entry.review)?.trim();
    const date = subject ? details?.createdAt ?? details?.editedAt : details?.editedAt ?? details?.createdAt;
    const menuRef = useRef(null);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const hasArtwork = showSubjectArtwork && Boolean(subject);
    const ratingBadge = rating != null && <span className="movie-review-card__rating">
        <span className="rating-star" aria-hidden="true">★</span> {rating}/10
    </span>;
    const reviewDate = date && <time dateTime={date}>
        {date === details.editedAt && "Edited "}{new Date(date).toLocaleDateString()}
    </time>;

    const closeMenu = () => {
        menuRef.current.open = false;
        menuRef.current.querySelector("summary").focus();
    };

    const openDeleteConfirmation = () => {
        if (menuRef.current) closeMenu();
        setConfirmDeleteOpen(true);
    };

    return (
        <article className={hasArtwork ? "movie-review-card movie-review-card--with-artwork" : "movie-review-card"}>
            {hasArtwork && (
                <span className="movie-review-card__artwork" aria-hidden="true">
                    {subject.image
                        ? <img src={subject.image} alt="" loading="lazy" />
                        : <ImageOff size={20} />}
                </span>
            )}
            <div className="movie-review-card__content">
                <header className="movie-review-card__header">
                    {!subject && <Link className="movie-review-card__avatar" to={`/user/${encodeURIComponent(username)}`}
                        aria-label={`View ${username}'s profile`}>
                        {avatarUrl ? <img src={avatarUrl} alt="" loading="lazy" /> : username.charAt(0).toUpperCase()}
                    </Link>}
                    <div className="movie-review-card__author">
                        {subject
                            ? <Link className="movie-review-card__subject" to={subject.href}
                                state={{ mediaPreview: subject.mediaPreview }}><strong>{subject.title}</strong></Link>
                            : <strong>{username}</strong>}
                        {hasArtwork ? (
                            (ratingBadge || reviewDate) && <div className="movie-review-card__metadata">
                                {ratingBadge}
                                {reviewDate}
                            </div>
                        ) : reviewDate}
                    </div>
                    {!hasArtwork && ratingBadge}
                    {onEdit && onDelete && (inlineActions ? (
                        <div className="movie-review-card__inline-actions">
                            <button type="button" aria-label="Edit review" title="Edit review" disabled={actionsDisabled} onClick={onEdit}>
                                <Pencil size={16} aria-hidden="true" />
                            </button>
                            <button type="button" aria-label="Delete review" title="Delete review" disabled={actionsDisabled} onClick={openDeleteConfirmation}>
                                <Trash2 size={16} aria-hidden="true" />
                            </button>
                        </div>
                    ) : (
                        <details className="movie-review-card__actions" ref={menuRef}
                            onBlur={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
                            }}
                            onKeyDown={(event) => {
                                if (event.key === "Escape" && event.currentTarget.open) closeMenu();
                            }}>
                            <summary className="media-actions-menu__trigger" aria-label="Review actions">⋯</summary>
                            <div className="movie-actions-menu__dropdown">
                                <button className="movie-actions-menu__item" type="button" disabled={actionsDisabled}
                                    onClick={() => { closeMenu(); onEdit(); }}>
                                    <Pencil size={16} aria-hidden="true" /> Edit review
                                </button>
                                <button className="movie-actions-menu__item movie-actions-menu__item--danger" type="button"
                                    disabled={actionsDisabled} onClick={openDeleteConfirmation}>
                                    <Trash2 size={16} aria-hidden="true" /> Delete review
                                </button>
                            </div>
                        </details>
                    ))}
                </header>
                {(details?.title || review) && (
                    <ReviewSpoilerGate key={details?.editedAt} containsSpoilers={details?.containsSpoilers} viewerStatus={viewerStatus}>
                        <div className="movie-review-card__body">
                            {details?.title && <h3>{details.title}</h3>}
                            {review && (fullText ? <p>{review}</p> : <ExpandableDescription key={review} text={review}
                                previewLines={hasArtwork ? 3 : undefined} />)}
                        </div>
                    </ReviewSpoilerGate>
                )}
            </div>
            {confirmDeleteOpen && <ConfirmActionModal title="Delete your review?" confirmLabel="Delete" pendingLabel="Deleting…"
                errorMessage="Could not delete your review." onConfirm={onDelete} onClose={() => setConfirmDeleteOpen(false)}>
                This permanently removes your review and its rating.
            </ConfirmActionModal>}
        </article>
    );
}

export default MovieReviewCard;
