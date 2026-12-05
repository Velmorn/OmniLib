import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/api.js";

function MovieWatchDateForm({ tmdbId, watchedAt, onSave }) {
    const [date, setDate] = useState(watchedAt ?? "");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    useEffect(() => setDate(watchedAt ?? ""), [tmdbId, watchedAt]);

    const submit = async (event) => {
        event.preventDefault(); setBusy(true); setError(""); setMessage("");
        try {
            const updated = await onSave(date || null);
            setDate(updated?.watchedAt ?? (date || ""));
            setMessage("Watch date saved.");
        } catch (requestError) { setError(getApiErrorMessage(requestError, "Could not save the watch date.")); }
        finally { setBusy(false); }
    };

    return <section className="media-details__progress">
        <h3>Watch date</h3>
        <form className="media-details__progress-form" onSubmit={submit}>
            <label>Watched on<input disabled={busy} type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
            <button type="submit" disabled={busy}>Save date</button>
        </form>
        {message && <p role="status" className="media-details__success">{message}</p>}
        {error && <p role="alert" className="media-details__error">{error}</p>}
    </section>;
}
export default MovieWatchDateForm;
