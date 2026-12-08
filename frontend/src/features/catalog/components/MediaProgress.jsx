function MediaProgress({ value, total }) {
    if (!(total > 0)) return null;
    const percent = Math.round(Math.min(100, Math.max(0, value / total * 100)));

    return (
        <span className="media-details__watch-progress-row">
            <progress className="media-details__watch-progress" value={percent} max={100} aria-label="Watch progress" />
            <span aria-hidden="true">({percent}%)</span>
        </span>
    );
}

export default MediaProgress;
