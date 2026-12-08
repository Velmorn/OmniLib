import { useEffect, useId, useRef, useState } from "react";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { canEditMovieProgress } from "../model/movieStatusLabels.js";
import formatMediaDuration from "@/shared/format/formatMediaDuration.js";
import { LibraryStatusChoices } from "./AddToLibraryModal.jsx";
import "./EditLibraryDetailsModal.scss";

const MAX_PLAYTIME_MINUTES = 2147483647;

function localToday() {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

function DateField({ label, value, onChange, wide = false }) {
    const id = useId();
    return (
        <div className={`edit-library-details__field${wide ? " edit-library-details__wide" : ""}`}>
            <div className="edit-library-details__field-heading">
                <label htmlFor={id}>{label}</label>
                <button className="edit-library-details__text-button" type="button" onClick={() => onChange(localToday())}>Today</button>
            </div>
            <input id={id} type="date" value={value} onChange={(event) => onChange(event.target.value)} />
        </div>
    );
}

function ProgressStepper({ label, value, min, onChange }) {
    const id = useId();
    const changeBy = (amount) => {
        const next = value === "" ? min : Number(value) + amount;
        onChange(String(Math.max(min, next)));
    };

    return (
        <div className="edit-library-details__field">
            <label htmlFor={id}>{label}</label>
            <div className="edit-library-details__stepper">
                <button type="button" aria-label={`Decrease ${label.toLowerCase()}`}
                    disabled={value === "" || Number(value) <= min} onClick={() => changeBy(-1)}>−</button>
                <input id={id} type="number" min={min} value={value}
                    onChange={(event) => onChange(event.target.value)} />
                <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={() => changeBy(1)}>+</button>
            </div>
        </div>
    );
}

function ProgressSelect({ label, value, options, placeholder, disabled = false, onChange }) {
    return (
        <label className="edit-library-details__field">{label}
            <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
                <option value="">{placeholder}</option>
                {value !== "" && !options.includes(Number(value)) && <option value={value}>{value} (saved)</option>}
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
        </label>
    );
}

function SeriesProgressFields({ item, season, episode, onSeasonChange, onEpisodeChange }) {
    const counts = item.episodesBySeason ?? {};
    const availableSeasons = Object.keys(counts).map(Number)
        .filter((number) => Number.isInteger(number) && number >= 0 && counts[number] > 0)
        .sort((a, b) => a - b);
    const seasons = availableSeasons.length ? availableSeasons :
        Array.from({ length: item.numberOfSeasons ?? 0 }, (_, index) => index + 1);
    const episodeCount = season === "" ? 0 : counts[season];

    return (
        <div className="edit-library-details__progress-pair edit-library-details__wide">
            {seasons.length ? <ProgressSelect label="Season" value={season} options={seasons}
                placeholder="Select season" onChange={onSeasonChange} />
                : <ProgressStepper label="Season" value={season} min={0} onChange={onSeasonChange} />}
            {season === "" || episodeCount > 0 ? <ProgressSelect label="Episode" value={episode}
                placeholder="Select episode" disabled={season === ""} onChange={onEpisodeChange}
                options={Array.from({ length: episodeCount }, (_, index) => index + 1)} />
                : <ProgressStepper label="Episode" value={episode} min={1} onChange={onEpisodeChange} />}
        </div>
    );
}

function MovieProgressField({ value, runtime, onChange }) {
    const id = useId();
    const hasRuntime = Number.isInteger(runtime) && runtime > 0;
    const minute = Math.min(runtime, Number(value || 0));

    return (
        <div className="edit-library-details__field edit-library-details__wide">
            <div className="edit-library-details__field-heading">
                <label htmlFor={id}>Stopped at{hasRuntime ? "" : " (minutes)"}</label>
                {value !== "" ? (
                    <button className="edit-library-details__text-button" type="button" onClick={() => onChange("")}>Clear progress</button>
                ) : hasRuntime && (
                    <button className="edit-library-details__text-button" type="button" onClick={() => onChange("0")}>Set progress</button>
                )}
            </div>
            {hasRuntime ? <>
                <input id={id} className="edit-library-details__slider" type="range" min={0} max={runtime} value={minute}
                    aria-valuetext={formatMediaDuration(minute)} onChange={(event) => onChange(event.target.value)} />
                <div className="edit-library-details__slider-values">
                    <span>{value === "" ? "No progress saved" : formatMediaDuration(Number(value))}</span>
                    <span>{formatMediaDuration(runtime)}</span>
                </div>
            </> : <input id={id} type="number" min="0" value={value} onChange={(event) => onChange(event.target.value)} />}
        </div>
    );
}

function EditLibraryDetailsModal({ item, mediaType, statuses, onSave, onClose }) {
    const initialStatus = item.status ?? Object.keys(statuses)[0];
    const [status, setStatus] = useState(initialStatus);
    const [values, setValues] = useState(() => ({
        watchedAt: item.watchedAt ?? (mediaType === "movie" && initialStatus === "COMPLETED" ? localToday() : ""),
        stoppedAtMinute: String(item.stoppedAtMinute ?? ""),
        startedAt: item.startedAt ?? "",
        completedAt: item.completedAt ?? (mediaType !== "movie" && initialStatus === "COMPLETED" ? localToday() : ""),
        hours: item.playtimeMinutes == null ? "" : String(Math.floor(item.playtimeMinutes / 60)),
        minutes: item.playtimeMinutes == null ? "" : String(item.playtimeMinutes % 60),
        seasonNumber: String(item.currentSeasonNumber ?? ""),
        episodeNumber: String(item.currentEpisodeNumber ?? ""),
        lastWatchedAt: item.lastWatchedAt?.slice(0, 10) ?? "",
    }));
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const dialogRef = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    const isMovie = mediaType === "movie";
    const isGame = mediaType === "game";
    const isPlanned = status === "WANT_TO_WATCH" || status === "WANT_TO_PLAY";
    const isCompleted = status === "COMPLETED";
    const showProgress = canEditMovieProgress(status);
    const setField = (name, value) => setValues((current) => ({ ...current, [name]: value }));
    const editField = (name) => (event) => setField(name, event.target.value);
    const changeStatus = (nextStatus) => {
        setStatus(nextStatus);
        setError("");
        const dateField = isMovie ? "watchedAt" : "completedAt";
        if (nextStatus === "COMPLETED" && !values[dateField]) setField(dateField, localToday());
    };

    const submit = async (event) => {
        event.preventDefault();
        if (busy) return;

        const changes = {};
        if (status !== item.status) changes.status = status;
        const collect = (name, previous, value = values[name] || null) => {
            if (value !== (previous ?? null)) changes[name] = value;
        };
        const optionalNumber = (value) => value === "" ? null : Number(value);

        if (isMovie) {
            if (isCompleted) collect("watchedAt", item.watchedAt);
            if (showProgress) collect("stoppedAtMinute", item.stoppedAtMinute, optionalNumber(values.stoppedAtMinute));
        } else if (!isPlanned) {
            collect("startedAt", item.startedAt);
            if (isCompleted) collect("completedAt", item.completedAt);
            if (isGame) {
                const playtime = values.hours === "" && values.minutes === ""
                    ? null : Number(values.hours) * 60 + Number(values.minutes);
                if (playtime > MAX_PLAYTIME_MINUTES) {
                    setError("Playtime exceeds the maximum supported value.");
                    return;
                }
                collect("playtimeMinutes", item.playtimeMinutes, playtime);
            } else {
                if (values.lastWatchedAt !== (item.lastWatchedAt?.slice(0, 10) ?? "")) {
                    changes.lastWatchedAt = values.lastWatchedAt ? `${values.lastWatchedAt}T00:00:00` : null;
                }
                if (showProgress) {
                    const season = optionalNumber(values.seasonNumber);
                    const episode = optionalNumber(values.episodeNumber);
                    collect("seasonNumber", item.currentSeasonNumber, season);
                    collect("episodeNumber", item.currentEpisodeNumber, episode);
                    if (("seasonNumber" in changes || "episodeNumber" in changes) && (season == null) !== (episode == null)) {
                        setError("Enter both a season and an episode, or clear both fields.");
                        return;
                    }
                }
            }
        }

        setBusy(true);
        setError("");
        try {
            if (Object.keys(changes).length > 0) await onSave(changes);
            onClose();
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not save your details."));
        } finally {
            setBusy(false);
        }
    };

    return (
        <dialog className="add-options edit-library-details" ref={dialogRef} aria-labelledby={titleId}
            onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
            onClick={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
            <div>
                <header className="add-options__header">
                    <div><p>Edit details</p><h2 id={titleId}>{item.title}</h2></div>
                    <button type="button" aria-label="Close" disabled={busy} onClick={onClose}>×</button>
                </header>
                <form onSubmit={submit}>
                    <LibraryStatusChoices mediaType={mediaType} statuses={statuses} status={status}
                        setStatus={changeStatus} disabled={busy} />
                    {isPlanned ? <p className="edit-library-details__hint">Dates and progress become available once you start.</p> : (
                        <fieldset className="edit-library-details__fields" disabled={busy}>
                            {isMovie ? (isCompleted ? (
                                <DateField label="Watched on" value={values.watchedAt} wide onChange={(value) => setField("watchedAt", value)} />
                            ) : showProgress && (
                                <MovieProgressField value={values.stoppedAtMinute} runtime={item.runtimeMinutes}
                                    onChange={(value) => setField("stoppedAtMinute", value)} />
                            )) : <>
                                <DateField label="Started" value={values.startedAt} wide={!isCompleted} onChange={(value) => setField("startedAt", value)} />
                                {isCompleted && <DateField label="Completed" value={values.completedAt} onChange={(value) => setField("completedAt", value)} />}
                                {isGame ? (
                                    <fieldset className="edit-library-details__playtime edit-library-details__wide">
                                        <legend>Playtime</legend>
                                        <label className="edit-library-details__field">Hours
                                            <input type="number" min="0" max={Math.floor(MAX_PLAYTIME_MINUTES / 60)}
                                                value={values.hours} onChange={editField("hours")} />
                                        </label>
                                        <label className="edit-library-details__field">Minutes
                                            <input type="number" min="0" max="59" value={values.minutes} onChange={editField("minutes")} />
                                        </label>
                                    </fieldset>
                                ) : <>
                                    {showProgress && (
                                        <SeriesProgressFields item={item} season={values.seasonNumber} episode={values.episodeNumber}
                                            onSeasonChange={(seasonNumber) => setValues((current) => ({ ...current, seasonNumber, episodeNumber: "" }))}
                                            onEpisodeChange={(value) => setField("episodeNumber", value)} />
                                    )}
                                    <DateField label="Last watched" value={values.lastWatchedAt} wide
                                        onChange={(value) => setField("lastWatchedAt", value)} />
                                </>}
                            </>}
                        </fieldset>
                    )}
                    {error && <p className="add-options__error" role="alert">{error}</p>}
                    <footer className="add-options__actions">
                        <button className="add-options__cancel" type="button" disabled={busy} onClick={onClose}>Cancel</button>
                        <button type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
                    </footer>
                </form>
            </div>
        </dialog>
    );
}

export default EditLibraryDetailsModal;
