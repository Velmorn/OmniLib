import { Heart } from "lucide-react";
import { Link } from "react-router";
import MovieActionsMenu from "./MovieActionsMenu.jsx";
import MovieReviewPopover from "@/features/reviews/components/MovieReviewPopover.jsx";
import TV_SERIES_STATUS_LABELS from "../model/tvSeriesStatusLabels.js";
import MediaStatusBadge from "./MediaStatusBadge.jsx";
import "./TvSeriesCard.scss";

const getNames = (values) => {
    const items = Array.isArray(values) ? values : values == null ? [] : [values];
    return [...new Set(items
        .map((item) => typeof item === "string" ? item.trim() : item?.name?.trim())
        .filter(Boolean))];
};

function TvSeriesCard({ series, onDelete, removeLabel, onSaveDetails, onFavoriteChange, onOpenReview, onDeleteReview, isDeleting = false, layout = "grid", children }) {
    const title = series.name ?? series.title ?? "Untitled series";
    const firstAirDate = series.firstAirDate ?? series.releaseDate;
    const year = firstAirDate?.slice(0, 4) ?? "";
    const genres = getNames(series.genres);
    const posterUrl = series.posterPath
        ? `https://image.tmdb.org/t/p/w500${series.posterPath}`
        : null;

    return (
        <article className={`tv-series-card tv-series-card--${layout}`}>
            <Link className="tv-series-card__open-link" to={`/tv-series/${series.tmdbId}`} aria-label={`Open ${title} details`} />
            <div className="tv-series-card__poster">
                {posterUrl ? (
                    <img className="tv-series-card__image" src={posterUrl} alt={`${title} poster`} loading="lazy" />
                ) : (
                    <div className="tv-series-card__no-poster">No poster</div>
                )}
                {layout !== "list" && series.favorite && (
                    <span className="tv-series-card__favorite" aria-label="Favorite">
                        <Heart size={16} fill="currentColor" aria-hidden="true" />
                    </span>
                )}
                {series.voteAverage != null && (
                    <div className="tv-series-card__rating" aria-label={`TMDB rating: ${Number(series.voteAverage).toFixed(1)} out of 10`}>
                        <span className="tv-series-card__rating-source">TMDB</span>
                        <span className="tv-series-card__star">★</span>
                        <span>{Number(series.voteAverage).toFixed(1)}</span>
                    </div>
                )}
            </div>
            <div className="tv-series-card__content">
                <div className="tv-series-card__info">
                    <h3 className="tv-series-card__title" title={title}>{title}</h3>
                    <div className="tv-series-card__details">
                        {year && <span className="tv-series-card__year">{year}</span>}
                        {layout === "list" && series.rating != null && (
                            <span className="tv-series-card__personal-rating" aria-label={`Your rating: ${series.rating} out of 10`}>
                                <span>Your rating</span> ★ {series.rating}/10
                            </span>
                        )}
                        <MediaStatusBadge mediaType="series" status={series.status} className="media-status-badge--compact" />
                        {layout === "list" && series.voteAverage != null && (
                            <span className="tv-series-card__list-rating">TMDB <span className="rating-star" aria-hidden="true">★</span> {Number(series.voteAverage).toFixed(1)}/10</span>
                        )}
                    </div>
                    {genres.length > 0 && (
                        <ul className="tv-series-card__genres" aria-label="Genres">
                            {genres.slice(0, 3).map((genre) => <li className="tv-series-card__genre" key={genre}>{genre}</li>)}
                            {genres.length > 3 && <li className="tv-series-card__genre tv-series-card__genre--more">+{genres.length - 3}</li>}
                        </ul>
                    )}
                    {children}
                </div>
                <div className="tv-series-card__footer">
                    {layout === "list" && series.favorite && (
                        <Heart className="tv-series-card__list-favorite" size={16} fill="currentColor" role="img" aria-label="Favorite" />
                    )}
                    <MovieReviewPopover movie={{ ...series, title }} />
                    {layout !== "list" && series.rating != null && (
                        <span className="tv-series-card__personal-rating" aria-label={`Your rating: ${series.rating} out of 10`}>
                            <span>Your rating</span> ★ {series.rating}/10
                        </span>
                    )}
                    <MovieActionsMenu
                        movie={{ ...series, title }}
                        onDelete={onDelete}
                        removeLabel={removeLabel}
                        onSaveDetails={onSaveDetails ? (changes) => onSaveDetails(series, changes) : undefined}
                        onFavoriteChange={onFavoriteChange ? (favorite) => onFavoriteChange(series, favorite) : undefined}
                        onOpenReview={onOpenReview}
                        onDeleteReview={onDeleteReview ? () => onDeleteReview(series) : undefined}
                        disabled={isDeleting}
                        statusLabels={TV_SERIES_STATUS_LABELS}
                        mediaLabel="TV series"
                    />
                </div>
            </div>
        </article>
    );
}

export default TvSeriesCard;
