import { useState } from "react";
import { getApiErrorMessage } from "@/shared/api/api.js";

function SeriesProgressForm({ series, onSave }) {
    const savedSeason = String(series.currentSeasonNumber ?? "");
    const savedEpisode = String(series.currentEpisodeNumber ?? "");
    const savedDate = series.lastWatchedAt?.slice(0, 10) ?? "";
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const submit = async (event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const season = values.get("season");
        const episode = values.get("episode");
        const date = values.get("lastWatchedAt");

        if ((season === "") !== (episode === "")) {
            setError("Enter both a season and an episode, or clear both fields.");
            return;
        }

        const changes = {};
        if (season !== savedSeason) changes.seasonNumber = season === "" ? null : Number(season);
        if (episode !== savedEpisode) changes.episodeNumber = episode === "" ? null : Number(episode);
        if (date !== savedDate) changes.lastWatchedAt = date ? `${date}T00:00:00` : null;
        if (Object.keys(changes).length === 0) return;

        setBusy(true);
        setError("");
        try {
            await onSave(changes);
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not save viewing progress."));
        } finally {
            setBusy(false);
        }
    };

    return <section className="media-details__progress">
        <h3>Viewing progress</h3>
        <form className="media-details__progress-form"
            key={JSON.stringify([savedSeason, savedEpisode, savedDate])} onSubmit={submit}>
            <label>Season
                <input name="season" type="number" min="0" step="1" defaultValue={savedSeason} disabled={busy} />
            </label>
            <label>Episode
                <input name="episode" type="number" min="1" step="1" defaultValue={savedEpisode} disabled={busy} />
            </label>
            <label>Last watched
                <input name="lastWatchedAt" type="date" defaultValue={savedDate} disabled={busy} />
            </label>
            <button type="submit" disabled={busy}>{busy ? "Saving…" : "Save progress"}</button>
        </form>
        {error && <p role="alert" className="media-details__error">{error}</p>}
    </section>;
}

export default SeriesProgressForm;
