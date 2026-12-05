
import "./MovieCard.scss";
import MovieActionsMenu from "./MovieActionsMenu.jsx";
import MovieReviewPopover from "@/features/reviews/components/MovieReviewPopover.jsx";
import MOVIE_STATUS_LABELS from "../model/movieStatusLabels.js";
import MediaStatusBadge from "./MediaStatusBadge.jsx";
import { Heart } from "lucide-react";
import { Link } from "react-router";

function MovieCard({ movie, onDelete, removeLabel, onSaveDetails, onFavoriteChange, onOpenReview, onDeleteReview, isDeleting = false, layout = "grid", children, statusLabels = MOVIE_STATUS_LABELS, mediaLabel = "movie" }) {
    const { title, releaseDate, voteAverage, posterPath, status } = movie;

    const posterUrl = posterPath
        ? `https://image.tmdb.org/t/p/w500${posterPath}`
        : null;

    const year = releaseDate?.slice(0, 4) ?? "";
    const genres = Array.isArray(movie.genres)
        ? [...new Set(movie.genres.map((genre) => typeof genre === "string" ? genre : genre?.name).filter(Boolean))]
        : [];
    const visibleGenres = genres.slice(0, 3);

    return (
        <article className={`movie-card movie-card--${layout}`}>
            <Link className="movie-card__open-link" to={`/movies/${movie.tmdbId}`} aria-label={`Open ${title} details`} />
            <div className="movie-card__poster">
                {posterUrl ? (
                    <img
                        className="movie-card__image"
                        src={posterUrl}
                        alt={`${title} poster`}
                        loading="lazy"
                    />
                ) : (
                    <div className="movie-card__no-poster">
                        No poster
                    </div>
                )}


                {layout !== "list" && movie.favorite && (
                    <span className="movie-card__favorite" aria-label="Favorite">
                        <Heart size={16} fill="currentColor" aria-hidden="true" />
                    </span>
                )}

                {voteAverage != null && (
                    <div className="movie-card__rating" aria-label={`TMDB rating: ${Number(voteAverage).toFixed(1)} out of 10`}>
                        <span className="movie-card__rating-source">TMDB</span>
                        <span className="movie-card__star">★</span>
                        <span>{Number(voteAverage).toFixed(1)}</span>
                    </div>
                )}
            </div>

            <div className="movie-card__content">
                <div className="movie-card__info">
                    <h3 className="movie-card__title" title={title}>
                        {title}
                    </h3>

                    <div className="movie-card__details">
                        <span className="movie-card__year">{year}</span>
                        {layout === "list" && movie.rating != null && (
                            <span className="movie-card__personal-rating" aria-label={`Your rating: ${movie.rating} out of 10`}>
                                <span>Your rating</span> ★ {movie.rating}/10
                            </span>
                        )}
                        <MediaStatusBadge mediaType={mediaLabel === "TV series" ? "series" : "movie"} status={status} className="media-status-badge--compact" />
                        {layout === "list" && voteAverage != null && (
                            <span className="movie-card__list-rating">TMDB <span className="rating-star" aria-hidden="true">★</span> {Number(voteAverage).toFixed(1)}/10</span>
                        )}
                    </div>
                    {genres.length > 0 && (
                        <ul className="movie-card__genres" aria-label="Genres">
                            {visibleGenres.map((genre) => (
                                <li className="movie-card__genre" key={genre}>{genre}</li>
                            ))}
                            {genres.length > visibleGenres.length && (
                                <li className="movie-card__genre movie-card__genre--more" aria-label={`${genres.length - visibleGenres.length} more genres`}>
                                    +{genres.length - visibleGenres.length}
                                </li>
                            )}
                        </ul>
                    )}
                    {children}
                </div>

                <div className="movie-card__footer">
                    {layout === "list" && movie.favorite && (
                        <Heart className="movie-card__list-favorite" size={16} fill="currentColor" role="img" aria-label="Favorite" />
                    )}
                    <MovieReviewPopover movie={movie} />
                    {layout !== "list" && movie.rating != null && (
                        <span className="movie-card__personal-rating" aria-label={`Your rating: ${movie.rating} out of 10`}>
                            <span>Your rating</span> ★ {movie.rating}/10
                        </span>
                    )}
                    <MovieActionsMenu
                        movie={movie}
                        onDelete={onDelete}
                        removeLabel={removeLabel}
                        onSaveDetails={onSaveDetails ? (changes) => onSaveDetails(movie, changes) : undefined}
                        onFavoriteChange={onFavoriteChange ? (favorite) => onFavoriteChange(movie, favorite) : undefined}
                        onOpenReview={onOpenReview}
                        onDeleteReview={onDeleteReview ? () => onDeleteReview(movie) : undefined}
                        disabled={isDeleting}
                        statusLabels={statusLabels}
                        mediaLabel={mediaLabel}
                    />
                </div>
            </div>
        </article>
    );
}

export default MovieCard;
