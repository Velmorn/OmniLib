import { useId, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/api.js";
import "./MovieReviewModal.scss";

function MovieReviewModal({ movie, onClose, onSave, mediaLabel = "movie" }) {
    const id = useId();
    const details = movie.reviewDetails;
    const initialRating = details ? details.rating : movie.rating;
    const initialReview = details ? details.text : movie.review;
    const [rating, setRating] = useState(initialRating == null ? "" : String(initialRating));
    const [title, setTitle] = useState(details?.title ?? "");
    const [review, setReview] = useState(initialReview ?? "");
    const [containsSpoilers, setContainsSpoilers] = useState(details?.containsSpoilers === true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [hoverRating, setHoverRating] = useState(0);

    const selectRating = (score) => setRating(String(score));
    const handleRatingKeyDown = (event, score) => {
        let nextRating = score;
        if (event.key === "ArrowRight" || event.key === "ArrowUp") nextRating = Math.min(10, score + 1);
        else if (event.key === "ArrowLeft" || event.key === "ArrowDown") nextRating = Math.max(1, score - 1);
        else if (event.key === "Home") nextRating = 1;
        else if (event.key === "End") nextRating = 10;
        else return;
        event.preventDefault();
        selectRating(nextRating);
        event.currentTarget.parentElement.querySelector(`[data-rating="${nextRating}"]`)?.focus();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (rating === "" && !review.trim()) {
            setError("Add a rating or write a review before saving.");
            return;
        }

        setIsSaving(true);
        setError("");
        try {
            await onSave({
                rating: rating === "" ? null : Number(rating),
                title: title.trim() || null,
                review: review.trim() || null,
                containsSpoilers,
            });
            onClose();
        } catch (saveError) {
            setError(getApiErrorMessage(saveError, "Could not save your review. Please try again."));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="movie-review-modal__overlay" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSaving) onClose();
        }}>
            <section className="movie-review-modal" role="dialog" aria-modal="true" aria-labelledby={`${id}-heading`}>
                <header className="movie-review-modal__header">
                    <div>
                        <h2 id={`${id}-heading`}>{details || initialRating != null || initialReview ? "Edit your review" : `Review this ${mediaLabel}`}</h2>
                        <p>{movie.title}</p>
                    </div>
                    <button className="movie-review-modal__close" type="button" aria-label="Close" disabled={isSaving} onClick={onClose}>×</button>
                </header>
                <form className="movie-review-modal__form" onSubmit={handleSubmit}>
                    <fieldset className="movie-review-modal__rating-field" disabled={isSaving}>
                        <legend>Your rating</legend>
                        <div className="movie-review-modal__rating-row">
                            <div className="movie-review-modal__stars" role="radiogroup" aria-label="Rating out of 10" onMouseLeave={() => setHoverRating(0)}>
                                {Array.from({ length: 10 }, (_, index) => index + 1).map((score) => {
                                    const displayedRating = hoverRating || Number(rating);
                                    return <button
                                        key={score}
                                        type="button"
                                        role="radio"
                                        aria-checked={Number(rating) === score}
                                        aria-label={`${score} out of 10 stars`}
                                        title={`${score} / 10`}
                                        data-rating={score}
                                        tabIndex={(Number(rating) || 1) === score ? 0 : -1}
                                        className={`movie-review-modal__star${displayedRating >= score ? " movie-review-modal__star--active" : ""}`}
                                        onMouseEnter={() => setHoverRating(score)}
                                        onFocus={() => setHoverRating(score)}
                                        onBlur={() => setHoverRating(0)}
                                        onKeyDown={(event) => handleRatingKeyDown(event, score)}
                                        onClick={() => selectRating(score)}
                                    >★</button>;
                                })}
                            </div>
                            <span className="movie-review-modal__rating-value">{rating ? `${rating}/10` : "Not rated"}</span>
                            {rating && <button className="movie-review-modal__clear-rating" type="button" onClick={() => { setRating(""); setHoverRating(0); }}>Clear</button>}
                        </div>
                    </fieldset>
                    <label htmlFor={`${id}-title`}>Review title (optional)</label>
                    <input id={`${id}-title`} type="text" value={title} maxLength={120}
                        disabled={isSaving} onChange={(event) => setTitle(event.target.value)} />
                    <label htmlFor={`${id}-text`}>Your review</label>
                    <textarea
                        id={`${id}-text`}
                        value={review}
                        maxLength={2000}
                        rows={6}
                        placeholder={`What did you think of the ${mediaLabel}?`}
                        disabled={isSaving}
                        onChange={(event) => setReview(event.target.value)}
                    />
                    <label className="movie-review-modal__spoiler-option">
                        <input type="checkbox" checked={containsSpoilers} disabled={isSaving}
                            onChange={(event) => setContainsSpoilers(event.target.checked)} />
                        Contains spoilers
                    </label>
                    <div className="movie-review-modal__footer">
                        <span>{review.length}/2000</span>
                        <div>
                            <button className="movie-review-modal__cancel" type="button" disabled={isSaving} onClick={onClose}>Cancel</button>
                            <button className="movie-review-modal__save" type="submit" disabled={isSaving}>
                                {isSaving ? "Saving..." : "Save review"}
                            </button>
                        </div>
                    </div>
                    {error && <p className="movie-review-modal__error" role="alert">{error}</p>}
                </form>
            </section>
        </div>
    );
}

export default MovieReviewModal;
