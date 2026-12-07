import { useEffect, useId, useRef, useState } from "react";
import { MessageSquareText, Star } from "lucide-react";
import ReviewSpoilerGate from "./ReviewSpoilerGate.jsx";
import "./MovieReviewPopover.scss";

function MovieReviewPopover({ movie }) {
    const [isOpen, setIsOpen] = useState(false);
    const popoverId = useId();
    const popoverRef = useRef(null);
    const details = movie.reviewDetails;
    const rating = details?.rating ?? movie.rating;
    const review = (details?.text ?? movie.review)?.trim();
    const hasReview = rating != null || Boolean(details?.title || review);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handlePointerDown = (event) => {
            if (!popoverRef.current?.contains(event.target)) setIsOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    if (!hasReview) return null;

    return (
        <div className="movie-review-popover" ref={popoverRef}>
            <button
                className="movie-review-popover__trigger"
                type="button"
                aria-label={`View your review for ${movie.title}`}
                aria-expanded={isOpen}
                aria-controls={popoverId}
                title="View your review"
                onClick={() => setIsOpen((open) => !open)}
            >
                <MessageSquareText size={17} aria-hidden="true" />
            </button>
            {isOpen && (
                <section className="movie-review-popover__panel" id={popoverId} aria-label={`Your review for ${movie.title}`}>
                    <header className="movie-review-popover__header">
                        <h4>Your review</h4>
                        {rating != null && (
                            <span className="movie-review-popover__rating">
                                <Star size={15} fill="currentColor" aria-hidden="true" />
                                {rating}/10
                            </span>
                        )}
                    </header>
                    <div className="movie-review-popover__body">
                        <ReviewSpoilerGate key={details?.editedAt} containsSpoilers={Boolean(details?.containsSpoilers && (details.title || review))}
                            viewerStatus={movie.status}>
                            {details?.title && <strong>{details.title}{"\n"}</strong>}
                            {review || <span className="movie-review-popover__no-text">No written review.</span>}
                        </ReviewSpoilerGate>
                    </div>
                </section>
            )}
        </div>
    );
}

export default MovieReviewPopover;
