import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/api.js";

function GamePlaytimeForm({ igdbId, playtimeMinutes, onSave }) {
    const [minutes, setMinutes] = useState(playtimeMinutes == null ? "" : String(playtimeMinutes));
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    useEffect(() => setMinutes(playtimeMinutes == null ? "" : String(playtimeMinutes)), [igdbId, playtimeMinutes]);

    const submit = async (event) => {
        event.preventDefault(); setBusy(true); setError(""); setMessage("");
        try {
            const updated = await onSave(minutes === "" ? null : Number(minutes));
            setMinutes(updated?.playtimeMinutes == null ? "" : String(updated.playtimeMinutes));
            setMessage("Playtime saved.");
        } catch (requestError) { setError(getApiErrorMessage(requestError, "Could not save playtime.")); }
        finally { setBusy(false); }
    };
    const hours = Number(minutes) / 60;
    return <section className="media-details__progress">
        <h3>Playtime</h3>
        {minutes !== "" && <p className="media-details__muted">{Number(minutes)} minutes ({hours % 1 === 0 ? hours : hours.toFixed(1)} hours)</p>}
        <form className="media-details__progress-form" onSubmit={submit}>
            <label>Total time (minutes)<input disabled={busy} type="number" min="0" step="1" value={minutes} onChange={(event) => setMinutes(event.target.value)} /></label>
            <button type="submit" disabled={busy}>Save playtime</button>
        </form>
        {message && <p role="status" className="media-details__success">{message}</p>}
        {error && <p role="alert" className="media-details__error">{error}</p>}
    </section>;
}
export default GamePlaytimeForm;
