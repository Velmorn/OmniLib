import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/api.js";

function PersonalDatesForm({ itemId, startedAt, completedAt, onSave }) {
    const [started, setStarted] = useState(startedAt ?? "");
    const [completed, setCompleted] = useState(completedAt ?? "");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setStarted(startedAt ?? "");
        setCompleted(completedAt ?? "");
    }, [itemId, startedAt, completedAt]);

    const submit = async (event) => {
        event.preventDefault();
        const changes = {};
        if (started !== (startedAt ?? "")) changes.startedAt = started || null;
        if (completed !== (completedAt ?? "")) changes.completedAt = completed || null;
        if (Object.keys(changes).length === 0) return;

        setBusy(true);
        setError("");
        setMessage("");
        try {
            const updated = await onSave(changes);
            setStarted(updated.startedAt ?? "");
            setCompleted(updated.completedAt ?? "");
            setMessage("Dates saved.");
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not save dates."));
        } finally {
            setBusy(false);
        }
    };

    return <section className="media-details__progress">
        <h3>Personal dates</h3>
        <form className="media-details__progress-form" onSubmit={submit}>
            <label>Started
                <input disabled={busy} type="date" value={started} onChange={(event) => setStarted(event.target.value)} />
            </label>
            <label>Completed
                <input disabled={busy} type="date" value={completed} onChange={(event) => setCompleted(event.target.value)} />
            </label>
            <button type="submit" disabled={busy}>Save dates</button>
        </form>
        {message && <p role="status" className="media-details__success">{message}</p>}
        {error && <p role="alert" className="media-details__error">{error}</p>}
    </section>;
}

export default PersonalDatesForm;
