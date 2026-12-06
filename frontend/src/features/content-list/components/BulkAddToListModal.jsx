import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, GripVertical, Plus, X } from "lucide-react";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { CONTENT_TYPE_LABELS, getListItemKey } from "../model/contentListMedia.js";
import SearchField from "@/shared/ui/SearchField.jsx";
import { getMediaPoster, getMediaTitle } from "@/features/catalog/model/catalogMedia.js";
import "./BulkAddToListModal.scss";

function SelectionRow({ entry, selected, disabled, draggable, onDragStart, onDragEnd, onSelect }) {
    const title = getMediaTitle(entry.contentType, entry.media);
    const image = getMediaPoster(entry.contentType, entry.media, "w92");
    const ActionIcon = selected ? X : Plus;
    return (
        <li className="bulk-add-to-list__row" draggable={draggable} onDragStart={onDragStart} onDragEnd={onDragEnd}>
            {draggable && <GripVertical className="bulk-add-to-list__grip" size={15} aria-hidden="true" />}
            {image && <img src={image} alt="" loading="lazy" draggable={false} />}
            <div className="bulk-add-to-list__row-copy">
                <strong>{title}</strong>
                <small>{CONTENT_TYPE_LABELS[entry.contentType]}</small>
            </div>
            <button type="button" disabled={disabled} onClick={onSelect}
                aria-label={selected ? `Unselect ${title}` : `Select ${title}`}>
                <ActionIcon size={17} aria-hidden="true" />
            </button>
        </li>
    );
}

function BulkAddToListModal({ title, candidates, hasLibraryError, onAdd, onClose }) {
    const dialogRef = useRef(null);
    const draggedKey = useRef(null);
    const abortRef = useRef(null);
    const id = useId();
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState([]);
    const [dragging, setDragging] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const dialog = dialogRef.current;
        const controller = new AbortController();
        abortRef.current = controller;
        dialog.showModal();
        return () => {
            controller.abort();
            dialog.close();
        };
    }, []);

    const chosenKeys = new Set(selected.map(getListItemKey));
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const available = candidates.filter((entry) => !chosenKeys.has(getListItemKey(entry)) &&
        (getMediaTitle(entry.contentType, entry.media) ?? "").toLocaleLowerCase().includes(normalizedQuery));
    const choose = (entry) => {
        if (saving) return;
        const key = getListItemKey(entry);
        setSelected((current) => current.some((item) => getListItemKey(item) === key) ? current : [...current, entry]);
    };
    const unselect = (entry) => setSelected((current) => current.filter((item) => getListItemKey(item) !== getListItemKey(entry)));
    const endDrag = () => {
        draggedKey.current = null;
        setDragging(false);
    };

    const submit = async () => {
        if (!selected.length || saving) return;

        const { signal } = abortRef.current;
        setSaving(true);
        setError("");
        const failures = [];
        for (const entry of selected) {
            if (signal.aborted) return;
            try {
                await onAdd(entry, signal);
                if (!signal.aborted) unselect(entry);
            } catch (requestError) {
                if (signal.aborted) return;
                failures.push(getApiErrorMessage(requestError, "Could not save the selected item."));
            }
        }
        if (signal.aborted) return;
        setSaving(false);
        if (failures.length > 0) {
            setError(`${failures.length} of ${selected.length} items could not be added. ${failures[0]}`);
        } else {
            onClose();
        }
    };

    return (
        <dialog ref={dialogRef} className="bulk-add-to-list" aria-labelledby={`${id}-title`}
            onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}>
            <header className="bulk-add-to-list__header">
                <div><h2 id={`${id}-title`}>Add items</h2><p>{title}</p></div>
                <button className="bulk-add-to-list__close" type="button" aria-label="Close"
                    disabled={saving} onClick={onClose}><X size={20} aria-hidden="true" /></button>
            </header>
            <div className="bulk-add-to-list__columns">
                <section className="bulk-add-to-list__column" aria-labelledby={`${id}-available`}>
                    <h3 id={`${id}-available`}>Available in your library</h3>
                    <SearchField value={query} onChange={setQuery} disabled={saving}
                        placeholder="Search your library…" label="Search available items" />
                    {hasLibraryError && <p className="bulk-add-to-list__notice" role="status">Some library items could not be loaded.</p>}
                    <ul className="bulk-add-to-list__items">
                        {available.map((entry) => (
                            <SelectionRow key={getListItemKey(entry)} entry={entry} disabled={saving} draggable={!saving}
                                onSelect={() => choose(entry)} onDragEnd={endDrag} onDragStart={(event) => {
                                    draggedKey.current = getListItemKey(entry);
                                    event.dataTransfer.effectAllowed = "copy";
                                    event.dataTransfer.setData("text/plain", draggedKey.current);
                                    setDragging(true);
                                }} />
                        ))}
                        {available.length === 0 && <li className="bulk-add-to-list__empty">
                            {normalizedQuery ? "No matching items." : "No available items to add."}
                        </li>}
                    </ul>
                </section>
                <section className={`bulk-add-to-list__column bulk-add-to-list__selection${dragging ? " is-dragging" : ""}`}
                    aria-labelledby={`${id}-selected`}
                    onDragOver={(event) => {
                        if (!draggedKey.current || saving) return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "copy";
                    }}
                    onDrop={(event) => {
                        if (!draggedKey.current || saving) return;
                        event.preventDefault();
                        const entry = candidates.find((candidate) => getListItemKey(candidate) === draggedKey.current);
                        if (entry) choose(entry);
                        endDrag();
                    }}>
                    <h3 id={`${id}-selected`}>Selected <span aria-live="polite">{selected.length}</span></h3>
                    <ul className="bulk-add-to-list__items">
                        {selected.map((entry) => <SelectionRow key={getListItemKey(entry)} entry={entry} selected
                            disabled={saving} onSelect={() => unselect(entry)} />)}
                        {selected.length === 0 && <li className="bulk-add-to-list__empty">
                            <ArrowRight size={18} aria-hidden="true" />Drag items here or select them with +
                        </li>}
                    </ul>
                </section>
            </div>
            {error && <p className="bulk-add-to-list__notice" role="alert">{error}</p>}
            <footer className="bulk-add-to-list__footer">
                <button type="button" disabled={saving} onClick={onClose}>Cancel</button>
                <button type="button" disabled={saving || selected.length === 0} onClick={submit}>
                    {saving ? "Adding…" : selected.length ? `Add ${selected.length} ${selected.length === 1 ? "item" : "items"}` : "Add items"}
                </button>
            </footer>
        </dialog>
    );
}

export default BulkAddToListModal;
