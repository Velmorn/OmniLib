import { useEffect, useMemo, useState } from "react";
import LogoLoader, { LoadingLogo } from "@/shared/ui/LogoLoader.jsx";
import { Check, ListPlus, X } from "lucide-react";
import { addItemToList, getUserLists } from "../api/contentListApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import useListPreviewPosters from "../hooks/useListPreviewPosters.js";
import UserListCard from "./UserListCard.jsx";
import { CONTENT_TYPES } from "@/features/catalog/model/catalogMedia.js";
import "./AddToListModal.scss";

const CONTENT_TYPE_BY_LABEL = {
    movie: CONTENT_TYPES.MOVIE,
    "TV series": CONTENT_TYPES.TV_SERIES,
    game: CONTENT_TYPES.GAME,
};

const getListItemId = (item) => item?.contentId ?? item?.tmdbId ?? item?.igdbId ?? item?.content?.tmdbId ?? item?.content?.igdbId;

function AddToListModal({ item, mediaLabel, onClose }) {
    const [lists, setLists] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [savingListId, setSavingListId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const contentType = CONTENT_TYPE_BY_LABEL[mediaLabel] ?? CONTENT_TYPES.MOVIE;
    const contentId = contentType === CONTENT_TYPES.GAME
        ? item.igdbId ?? item.tmdbId
        : item.tmdbId;

    useEffect(() => {
        const controller = new AbortController();
        getUserLists({ signal: controller.signal })
            .then((data) => {
                if (!Array.isArray(data)) throw new Error("The server returned an invalid list response.");
                setLists(data);
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not load your lists."));
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });
        return () => controller.abort();
    }, []);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape" && savingListId === null) onClose();
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose, savingListId]);

    const availableLists = useMemo(() => lists.filter((list) => {
        const allowedTypes = Array.isArray(list.allowedContentTypes) ? list.allowedContentTypes : [];
        if (!allowedTypes.includes(contentType)) return false;
        const existingItems = Array.isArray(list.items) ? list.items : [];
        return !existingItems.some((listItem) =>
            getListItemId(listItem) != null && listItem.contentType === contentType && String(getListItemId(listItem)) === String(contentId)
        );
    }), [contentId, contentType, lists]);
    const posters = useListPreviewPosters(availableLists, availableLists.length);

    const handleAdd = async (list) => {
        setSavingListId(list.id);
        setError("");
        setSuccess("");
        try {
            await addItemToList(list.id, contentType, contentId);
            setLists((current) => current.filter((entry) => entry.id !== list.id));
            setSuccess(`Added to “${list.name}”.`);
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not add this item to the list."));
        } finally {
            setSavingListId(null);
        }
    };

    return (
        <div className="add-to-list-modal__overlay" onMouseDown={(event) => {
            if (event.target === event.currentTarget && savingListId === null) onClose();
        }}>
            <section className="add-to-list-modal" role="dialog" aria-modal="true" aria-labelledby="add-to-list-title">
                <header className="add-to-list-modal__header">
                    <div>
                        <p>Add to a collection</p>
                        <h2 id="add-to-list-title">Choose a list</h2>
                        <span>{item.title ?? item.name}</span>
                    </div>
                    <button type="button" aria-label="Close" disabled={savingListId !== null} onClick={onClose}><X size={19} /></button>
                </header>
                <div className="add-to-list-modal__body">
                    {isLoading ? (
                        <LogoLoader variant="modal">Loading lists…</LogoLoader>
                    ) : error && lists.length === 0 ? (
                        <p className="add-to-list-modal__state add-to-list-modal__state--error" role="alert">{error}</p>
                    ) : availableLists.length === 0 ? (
                        <p className="add-to-list-modal__state" role="status">No lists are available for this content type.</p>
                    ) : (
                        <div className="add-to-list-modal__grid">
                            {availableLists.map((list) => (
                                <UserListCard key={list.id} list={list} posters={posters} linkTo={null} footerAction={
                                    <button className="add-to-list-modal__add" type="button"
                                        aria-label={savingListId === list.id ? `Adding to ${list.name}` : `Add to ${list.name}`}
                                        disabled={savingListId !== null} onClick={() => handleAdd(list)}>
                                        {savingListId === list.id ? (
                                            <><LoadingLogo />Adding…</>
                                        ) : <><ListPlus size={15} aria-hidden="true" />Add</>}
                                    </button>
                                } />
                            ))}
                        </div>
                    )}
                    {success && <p className="add-to-list-modal__success" role="status"><Check size={15} />{success}</p>}
                    {error && lists.length > 0 && <p className="add-to-list-modal__error" role="alert">{error}</p>}
                </div>
            </section>
        </div>
    );
}

export default AddToListModal;
