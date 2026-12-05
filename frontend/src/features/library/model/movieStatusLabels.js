const MOVIE_STATUS_LABELS = Object.freeze({
    WANT_TO_WATCH: "Want to watch",
    IN_PROGRESS: "In progress",
    ABANDONED: "Abandoned",
    COMPLETED: "Watched",
});

export default MOVIE_STATUS_LABELS;

export const canEditMovieProgress = (status) => status === "IN_PROGRESS" || status === "ABANDONED";
