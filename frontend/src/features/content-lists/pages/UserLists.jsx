import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { ArrowRight, List, Plus, X } from "lucide-react";
import { Link } from "react-router";
import ShareRecommendationModal from "@/features/recommendations/components/ShareRecommendationModal.jsx";
import UserListCard from "../components/UserListCard.jsx";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import { createUserList, getUserLists, updateUserList } from "../api/contentListApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import useListPreviewPosters from "../hooks/useListPreviewPosters.js";
import { CONTENT_TYPE_LABELS } from "../model/contentListMedia.js";
import { CONTENT_TYPES } from "@/features/catalog/model/catalogMedia.js";
import "./UserLists.scss";

function UserLists() {
    const [lists, setLists] = useState([]);
    const posters = useListPreviewPosters(lists, lists.length);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [sharingList, setSharingList] = useState(null);
    const [editingList, setEditingList] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [createError, setCreateError] = useState("");
    const [newList, setNewList] = useState({ name: "", description: "", allowedContentTypes: Object.values(CONTENT_TYPES), visibility: "PRIVATE" });

    useEffect(() => {
        const controller = new AbortController();

        getUserLists({ signal: controller.signal })
            .then((data) => {
                if (!Array.isArray(data)) throw new Error("The server returned an invalid list response.");
                setLists(data);
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) {
                    setError(getApiErrorMessage(requestError, "Could not load your lists."));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });

        return () => controller.abort();
    }, [retry]);

    const reloadLists = () => {
        setIsLoading(true);
        setError("");
        setRetry((value) => value + 1);
    };

    const toggleContentType = (contentType) => {
        setNewList((current) => ({
            ...current,
            allowedContentTypes: current.allowedContentTypes.includes(contentType)
                ? current.allowedContentTypes.filter((type) => type !== contentType)
                : [...current.allowedContentTypes, contentType],
        }));
    };

    const handleCreateList = async (event) => {
        event.preventDefault();
        if (!newList.name.trim() || newList.allowedContentTypes.length === 0) return;

        setIsCreating(true);
        setCreateError("");
        try {
            const payload = {
                name: newList.name.trim(),
                description: newList.description.trim() || null,
                allowedContentTypes: newList.allowedContentTypes,
                visibility: newList.visibility,
            };
            if (editingList) await updateUserList(editingList.id, payload);
            else await createUserList(payload);
            setIsCreateOpen(false);
            setEditingList(null);
            setNewList({ name: "", description: "", allowedContentTypes: Object.values(CONTENT_TYPES), visibility: "PRIVATE" });
            reloadLists();
        } catch (requestError) {
            setCreateError(getApiErrorMessage(requestError, editingList ? "Could not update the list." : "Could not create the list."));
        } finally {
            setIsCreating(false);
        }
    };

    const openCreateModal = () => {
        setEditingList(null);
        setNewList({ name: "", description: "", allowedContentTypes: Object.values(CONTENT_TYPES), visibility: "PRIVATE" });
        setCreateError("");
        setIsCreateOpen(true);
    };

    const openEditModal = (list) => {
        setEditingList(list);
        setNewList({
            name: list.name ?? "",
            description: list.description ?? "",
            allowedContentTypes: Array.isArray(list.allowedContentTypes) ? list.allowedContentTypes : [],
            visibility: list.visibility ?? "PRIVATE",
        });
        setCreateError("");
        setIsCreateOpen(true);
    };

    return (
        <div className="user-lists-page">
            <SiteHeader />
            <main className="user-lists">
                <header className="user-lists__header">
                    <div>
                        <h1>Lists</h1>
                        <p className="user-lists__intro">Collections of movies, TV series, and games you have saved.</p>
                    </div>
                    <button className="user-lists__create-button" type="button" aria-label="Create list" onClick={openCreateModal}>
                        <Plus size={18} aria-hidden="true" />
                        <span>Create list</span>
                    </button>
                </header>

                {isLoading ? (
                    <LogoLoader>Loading lists…</LogoLoader>
                ) : error ? (
                    <div className="user-lists__message user-lists__message--error" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={reloadLists}>Try again</button>
                    </div>
                ) : lists.length === 0 ? (
                    <div className="user-lists__empty">
                        <span className="user-lists__empty-icon"><List size={24} aria-hidden="true" /></span>
                        <h2>No lists yet</h2>
                        <p>Lists you create will appear here.</p>
                        <div className="user-lists__empty-actions">
                            <button type="button" onClick={openCreateModal}><Plus size={16} aria-hidden="true" />Create a list</button>
                            <Link to="/library/movies">Go to your library <ArrowRight size={16} aria-hidden="true" /></Link>
                        </div>
                    </div>
                ) : (
                    <div className="user-lists__grid">
                        {lists.map((list) => (
                            <UserListCard key={list.id} list={list} posters={posters}
                                onShare={() => setSharingList(list)} onEdit={() => openEditModal(list)} />
                        ))}
                    </div>
                )}
            </main>

            {sharingList && <ShareRecommendationModal title={sharingList.name} targetType="LIST"
                targetId={sharingList.id} privateList={sharingList.visibility === "PRIVATE"}
                onClose={() => setSharingList(null)} />}

            {isCreateOpen && (
                <div className="user-lists-modal__overlay" onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !isCreating) { setIsCreateOpen(false); setEditingList(null); }
                }}>
                    <section className="user-lists-modal" role="dialog" aria-modal="true" aria-labelledby="create-list-title">
                        <header className="user-lists-modal__header">
                            <div>
                                <p>{editingList ? "Update your collection" : "Create a collection"}</p>
                                <h2 id="create-list-title">{editingList ? "Edit list" : "New list"}</h2>
                            </div>
                            <button type="button" aria-label="Close" disabled={isCreating} onClick={() => { setIsCreateOpen(false); setEditingList(null); }}><X size={19} /></button>
                        </header>
                        <form onSubmit={handleCreateList}>
                            <label className="user-lists-modal__field">
                                <span>Name</span>
                                <input autoFocus required maxLength={100} value={newList.name} onChange={(event) => setNewList((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Weekend watchlist" />
                            </label>
                            <label className="user-lists-modal__field">
                                <span>Description <small>Optional</small></span>
                                <textarea maxLength={500} rows={3} value={newList.description} onChange={(event) => setNewList((current) => ({ ...current, description: event.target.value }))} placeholder="What is this list about?" />
                            </label>
                            <fieldset className="user-lists-modal__types" disabled={isCreating}>
                                <legend>Content types</legend>
                                <div>
                                    {Object.entries(CONTENT_TYPE_LABELS).map(([type, label]) => (
                                        <button
                                            className={newList.allowedContentTypes.includes(type) ? "is-selected" : ""}
                                            type="button"
                                            key={type}
                                            aria-pressed={newList.allowedContentTypes.includes(type)}
                                            onClick={() => toggleContentType(type)}
                                        >{label}</button>
                                    ))}
                                </div>
                            </fieldset>
                            <label className="user-lists-modal__field" htmlFor="new-list-visibility">
                                <span>Who can see this list?</span>
                                <select id="new-list-visibility" value={newList.visibility} disabled={isCreating} onChange={(event) => setNewList((current) => ({ ...current, visibility: event.target.value }))}>
                                    <option value="PRIVATE">Only me</option>
                                    <option value="FRIENDS">Friends</option>
                                    <option value="PUBLIC">Everyone</option>
                                </select>
                            </label>
                            {newList.allowedContentTypes.length === 0 && <p className="user-lists-modal__error" role="alert">Select at least one content type.</p>}
                            {createError && <p className="user-lists-modal__error" role="alert">{createError}</p>}
                            <footer className="user-lists-modal__footer">
                                <button type="button" disabled={isCreating} onClick={() => { setIsCreateOpen(false); setEditingList(null); }}>Cancel</button>
                                <button type="submit" disabled={isCreating || !newList.name.trim() || newList.allowedContentTypes.length === 0}>
                                    {isCreating ? editingList ? "Saving…" : "Creating…" : editingList ? "Save changes" : "Create list"}
                                </button>
                            </footer>
                        </form>
                    </section>
                </div>
            )}
        </div>
    );
}

export default UserLists;
