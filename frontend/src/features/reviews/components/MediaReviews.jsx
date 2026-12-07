import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { getFriends } from "@/features/social/api/socialApi.js";
import MovieReviewCard from "./MovieReviewCard.jsx";

function hasReview(entry) {
    return entry?.reviewDetails != null || entry?.rating != null || Boolean(entry?.review?.trim());
}

function MediaReviews({ item, idField, getFriendLibrary, user, onWriteReview, onDeleteReview }) {
    const [friendReviews, setFriendReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const itemId = item[idField];
    const hasOwnReview = hasReview(item);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function loadFriendReviews() {
            try {
                const friends = await getFriends({ signal });
                signal.throwIfAborted();
                const results = await Promise.allSettled(friends.map(async (friend) => {
                    const library = await getFriendLibrary(friend.id, { signal });
                    const entry = library.find((entry) => String(entry[idField]) === String(itemId));
                    return hasReview(entry) ? { author: friend, entry } : null;
                }));
                signal.throwIfAborted();
                const reviews = [];
                let hasFailedRequest = false;
                for (const result of results) {
                    if (result.status === "fulfilled") {
                        if (result.value) reviews.push(result.value);
                    } else if (![403, 404].includes(result.reason?.response?.status)) {
                        hasFailedRequest = true;
                    }
                }
                setFriendReviews(reviews);
                if (hasFailedRequest) setError("Some friends’ reviews could not be loaded.");
            } catch {
                if (!signal.aborted) setError("Could not load friends’ reviews.");
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }

        void loadFriendReviews();
        return () => controller.abort();
    }, [itemId, idField, getFriendLibrary, attempt]);

    const retry = () => {
        setError("");
        setLoading(true);
        setAttempt((current) => current + 1);
    };

    return (
        <div className="media-details__reviews">
            <section>
                <h2>Your review</h2>
                {hasOwnReview && user && <MovieReviewCard author={user} entry={item} viewerStatus={item.status}
                    onEdit={onWriteReview} onDelete={onDeleteReview} />}
                {!hasOwnReview && <button type="button" className="media-details__add" onClick={onWriteReview}>
                    Write a review
                </button>}
            </section>
            <section>
                <h2>Friends’ reviews</h2>
                {loading && <LogoLoader variant="inline">Loading reviews…</LogoLoader>}
                {error && <div>
                    <p className="media-details__error" role="alert">{error}</p>
                    <button type="button" className="media-details__add" onClick={retry}>Retry</button>
                </div>}
                {!loading && !error && friendReviews.length === 0 && (
                    <p className="media-details__muted">No reviews from friends yet.</p>
                )}
                {friendReviews.map(({ author, entry }) => <MovieReviewCard key={author.id} author={author} entry={entry} viewerStatus={item.status} />)}
            </section>
        </div>
    );
}

export default MediaReviews;
