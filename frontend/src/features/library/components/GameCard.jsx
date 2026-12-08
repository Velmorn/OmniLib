import { Heart } from "lucide-react";
import { Link } from "react-router";
import MovieActionsMenu from "./MovieActionsMenu.jsx";
import MovieReviewPopover from "@/features/reviews/components/MovieReviewPopover.jsx";
import GAME_STATUS_LABELS from "../model/gameStatusLabels.js";
import MediaStatusBadge from "./MediaStatusBadge.jsx";
import "./GameCard.scss";

function GameCard({ game, onDelete, removeLabel, onSaveDetails, onFavoriteChange, onOpenReview, onDeleteReview, isDeleting = false, layout = "grid", children }) {
    const title = game.name ?? "Untitled game";
    const releaseYear = game.firstReleaseDate?.slice(0, 4) ?? "";
    const developers = game.developers ?? [];
    const coverUrl = game.coverUrl
        ? game.coverUrl.startsWith("//") ? `https:${game.coverUrl}` : game.coverUrl
        : null;
    const igdbRatingOutOfTen = game.igdbRating == null
        ? null
        : (Math.floor(Number(game.igdbRating)) / 10).toFixed(1);
    const actionGame = { ...game, tmdbId: game.igdbId, title };

    return (
        <article className={`game-card game-card--${layout}`}>
            <Link className="game-card__open-link" to={`/games/${game.igdbId}`} aria-label={`Open ${title} details`} />
            <div className="game-card__cover">
                {coverUrl ? (
                    <img className="game-card__image" src={coverUrl} alt={`${title} cover`} loading="lazy" />
                ) : (
                    <div className="game-card__no-cover">No cover</div>
                )}
                {layout !== "list" && game.favorite && (
                    <span className="game-card__favorite" aria-label="Favorite">
                        <Heart size={16} fill="currentColor" aria-hidden="true" />
                    </span>
                )}
                {game.igdbRating != null && (
                    <div className="game-card__rating" aria-label={`IGDB rating: ${igdbRatingOutOfTen} out of 10`}>
                        <span className="game-card__rating-source">IGDB</span>
                        <span className="game-card__star">★</span>
                        <span>{igdbRatingOutOfTen}</span>
                    </div>
                )}
            </div>
            <div className="game-card__content">
                <div className="game-card__info">
                    <h3 className="game-card__title" title={title}>{title}</h3>
                    <div className="game-card__details">
                        {releaseYear && <span className="game-card__year">{releaseYear}</span>}
                        {layout === "list" && game.rating != null && (
                            <span className="game-card__personal-rating" aria-label={`Your rating: ${game.rating} out of 10`}>
                                <span>Your rating</span> ★ {game.rating}/10
                            </span>
                        )}
                        <MediaStatusBadge mediaType="game" status={game.status} className="media-status-badge--compact" />
                        {layout === "list" && game.igdbRating != null && (
                            <span className="game-card__list-rating">IGDB <span className="rating-star" aria-hidden="true">★</span> {igdbRatingOutOfTen}/10</span>
                        )}
                    </div>
                    {developers.length > 0 && <p className="game-card__developers" title={developers.join(", ")}>{developers.join(", ")}</p>}
                    {(game.genres ?? []).length > 0 && (
                        <ul className="game-card__genres" aria-label="Genres">
                            {game.genres.slice(0, 3).map((genre) => <li className="game-card__tag" key={genre}>{genre}</li>)}
                            {game.genres.length > 3 && <li className="game-card__tag game-card__tag--more">+{game.genres.length - 3}</li>}
                        </ul>
                    )}
                    {children}
                </div>
                <div className="game-card__footer">
                    {layout === "list" && game.favorite && (
                        <Heart className="game-card__list-favorite" size={16} fill="currentColor" role="img" aria-label="Favorite" />
                    )}
                    <MovieReviewPopover movie={actionGame} />
                    {layout !== "list" && game.rating != null && (
                        <span className="game-card__personal-rating" aria-label={`Your rating: ${game.rating} out of 10`}>
                            <span>Your rating</span> ★ {game.rating}/10
                        </span>
                    )}
                    <MovieActionsMenu
                        movie={actionGame}
                        onDelete={onDelete}
                        removeLabel={removeLabel}
                        onSaveDetails={onSaveDetails ? (changes) => onSaveDetails(game, changes) : undefined}
                        onFavoriteChange={onFavoriteChange ? (favorite) => onFavoriteChange(game, favorite) : undefined}
                        onOpenReview={onOpenReview ? () => onOpenReview(game) : undefined}
                        onDeleteReview={onDeleteReview ? () => onDeleteReview(game) : undefined}
                        disabled={isDeleting}
                        statusLabels={GAME_STATUS_LABELS}
                        mediaLabel="game"
                    />
                </div>
            </div>
        </article>
    );
}

export default GameCard;
