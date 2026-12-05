import { useState } from "react";
import MediaStatusBadge from "./MediaStatusBadge.jsx";
import "@/shared/ui/ActionDialog.scss";
import "./AddToLibraryModal.scss";

export function LibraryStatusChoices({ mediaType, statuses, status, setStatus, disabled }) {
    return (
        <fieldset className="add-options__status-field" disabled={disabled}>
            <legend>Status</legend>
            <div className="add-options__statuses" role="group" aria-label="Choose a status">
                {Object.keys(statuses).map((value) => (
                    <button
                        key={value}
                        className={`add-options__status-button add-options__status-button--${value.toLowerCase()}`}
                        type="button"
                        aria-pressed={status === value}
                        onClick={() => setStatus(value)}
                    >
                        <MediaStatusBadge mediaType={mediaType} status={value} className="media-status-badge--choice" />
                    </button>
                ))}
            </div>
        </fieldset>
    );
}

function AddToLibraryModal({ title, mediaType, statuses, defaultStatus, isAdding, error, onClose, onAdd }) {
    const [status, setStatus] = useState(defaultStatus);

    return (
        <div className="add-options-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
            <section className="add-options" role="dialog" aria-modal="true" aria-labelledby="add-options-title">
                <header className="add-options__header">
                    <div>
                        <p>Add to your library</p>
                        <h2 id="add-options-title">{title}</h2>
                    </div>
                    <button type="button" aria-label="Close" disabled={isAdding} onClick={onClose}>×</button>
                </header>
                <form onSubmit={(event) => {
                    event.preventDefault();
                    if (!isAdding) void onAdd(status);
                }}>
                    <LibraryStatusChoices mediaType={mediaType} statuses={statuses}
                        status={status} setStatus={setStatus} disabled={isAdding} />
                    {error && <p className="add-options__error" role="alert">{error}</p>}
                    <footer className="add-options__actions">
                        <button type="button" className="add-options__cancel" disabled={isAdding} onClick={onClose}>Cancel</button>
                        <button type="submit" disabled={isAdding}>{isAdding ? "Adding…" : "Add to library"}</button>
                    </footer>
                </form>
            </section>
        </div>
    );
}

export default AddToLibraryModal;
