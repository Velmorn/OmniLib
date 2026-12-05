import { Bookmark, CircleCheck, CircleSlash, Play } from "lucide-react";
import MOVIE_STATUS_LABELS from "../model/movieStatusLabels.js";
import TV_SERIES_STATUS_LABELS from "../model/tvSeriesStatusLabels.js";
import GAME_STATUS_LABELS from "../model/gameStatusLabels.js";
import "./MediaStatusBadge.scss";

const LABELS = { movie: MOVIE_STATUS_LABELS, series: TV_SERIES_STATUS_LABELS, game: GAME_STATUS_LABELS };
const ICONS = {
    WANT_TO_WATCH: Bookmark,
    WANT_TO_PLAY: Bookmark,
    IN_PROGRESS: Play,
    ABANDONED: CircleSlash,
    COMPLETED: CircleCheck,
};

function MediaStatusBadge({ mediaType, status, className = "" }) {
    const label = LABELS[mediaType]?.[status];
    const Icon = ICONS[status];
    if (!label || !Icon) return null;
    return <span className={`media-status-badge media-status-badge--${status.toLowerCase()} ${className}`.trim()}>
        <Icon size={14} strokeWidth={2.2} aria-hidden="true" />{label}
    </span>;
}

export default MediaStatusBadge;
