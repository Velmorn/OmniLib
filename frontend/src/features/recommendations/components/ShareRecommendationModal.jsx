import { useEffect, useId, useRef, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Check, UserRound } from "lucide-react";
import { Link } from "react-router";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { sendRecommendation } from "../api/recommendationApi.js";
import { getFriends } from "@/features/social/api/socialApi.js";
import SearchField from "@/shared/ui/SearchField.jsx";
import "@/shared/ui/ActionDialog.scss";
import "./ShareRecommendationModal.scss";

const MESSAGE_LIMIT = 500;
const SEARCH_THRESHOLD = 8;

function ShareRecommendationModal({ title, targetType, targetId, privateList = false, onClose }) {
    const dialogRef = useRef(null);
    const id = useId();
    const [friends, setFriends] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [retry, setRetry] = useState(0);
    const [recipient, setRecipient] = useState("");
    const [friendQuery, setFriendQuery] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [sendError, setSendError] = useState("");
    const [sentTo, setSentTo] = useState("");
    const selectedFriend = friends?.find(({ id }) => String(id) === recipient);
    const query = friendQuery.trim().replace(/^@/, "").toLowerCase();
    const visibleFriends = friends?.filter(({ username }) => username.toLowerCase().includes(query)) ?? [];

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    useEffect(() => {
        if (privateList) return;
        const controller = new AbortController();
        const { signal } = controller;
        getFriends({ signal })
            .then((entries) => {
                if (!Array.isArray(entries)) throw new Error("The server returned an invalid friends list.");
                if (!signal.aborted) setFriends(entries);
            })
            .catch((error) => {
                if (!signal.aborted) setLoadError(getApiErrorMessage(error, "Could not load your friends."));
            });
        return () => controller.abort();
    }, [privateList, retry]);

    const submit = async (event) => {
        event.preventDefault();
        if (sending || !selectedFriend || privateList) return;

        setSending(true);
        setSendError("");
        setSentTo("");
        try {
            await sendRecommendation({
                recipientId: selectedFriend.id,
                targetType,
                targetId,
                message: message.trim() || null,
            });
            setSentTo(selectedFriend.username);
            setRecipient("");
            setMessage("");
        } catch (error) {
            const fallback = targetType === "LIST" && error.response?.status === 403
                ? "This friend cannot access the list with its current visibility settings."
                : "Could not send the recommendation.";
            setSendError(getApiErrorMessage(error, fallback));
        } finally {
            setSending(false);
        }
    };

    return <dialog className="add-options share-recommendation" ref={dialogRef} aria-labelledby={id}
        onCancel={(event) => { event.preventDefault(); if (!sending) onClose(); }}>
        <header className="add-options__header">
            <div><p>Share with a friend</p><h2 id={id}>{title}</h2></div>
            <button type="button" aria-label="Close" disabled={sending} onClick={onClose}>×</button>
        </header>
        {privateList ? <p className="share-recommendation__notice">
            Change this list’s visibility to Friends or Public to share it.
        </p> : loadError ? <>
            <p className="add-options__error" role="alert">{loadError}</p>
            <div className="add-options__actions">
                <button type="button" onClick={() => { setLoadError(""); setRetry((value) => value + 1); }}>Retry</button>
            </div>
        </> : friends === null ? <LogoLoader variant="inline">Loading friends…</LogoLoader>
            : friends.length === 0 ? <p className="share-recommendation__notice">
                You can share recommendations with confirmed friends. <Link to="/friends/search" onClick={onClose}>Find friends</Link>
            </p> : <form onSubmit={submit}>
                <fieldset className="share-recommendation__recipients" disabled={sending}
                    onKeyDown={(event) => {
                        if (event.key === "Enter" && event.target.type === "search") event.preventDefault();
                    }}>
                    <legend>Choose a friend{selectedFriend && <strong> · @{selectedFriend.username}</strong>}</legend>
                    {friends.length > SEARCH_THRESHOLD && <SearchField
                        value={friendQuery} onChange={setFriendQuery} label="Search friends by username"
                        placeholder="Search friends…" disabled={sending} />}
                    {visibleFriends.length === 0 ? <p className="share-recommendation__no-results" role="status">No friends match your search.</p>
                        : <div className="share-recommendation__friend-grid">
                            {visibleFriends.map(({ id: friendId, avatarUrl, username }) => (
                                <label className="share-recommendation__friend" key={friendId}>
                                    <input type="radio" name={`${id}-recipient`} value={friendId}
                                        checked={recipient === String(friendId)} onChange={() => {
                                            setRecipient(String(friendId));
                                            setSendError("");
                                        }} />
                                    <span className="share-recommendation__friend-card">
                                        <span className="share-recommendation__avatar" aria-hidden="true">
                                            {avatarUrl ? <img src={avatarUrl} alt="" loading="lazy" /> : <UserRound size={22} />}
                                        </span>
                                        <span className="share-recommendation__username" title={`@${username}`}>@{username}</span>
                                        {recipient === String(friendId) && <Check className="share-recommendation__check" size={14} aria-hidden="true" />}
                                    </span>
                                </label>
                            ))}
                        </div>}
                </fieldset>
                <label>
                    Comment (optional)
                    <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4}
                        maxLength={MESSAGE_LIMIT} disabled={sending} aria-describedby={`${id}-count`} />
                    <small id={`${id}-count`}>{message.length}/{MESSAGE_LIMIT}</small>
                </label>
                {sendError && <p className="add-options__error" role="alert">{sendError}</p>}
                {sentTo && <p className="share-recommendation__success" role="status">Recommendation sent to @{sentTo}.</p>}
                <footer className="add-options__actions">
                    <button type="button" className="add-options__cancel" onClick={onClose} disabled={sending}>
                        {sentTo ? "Done" : "Cancel"}
                    </button>
                    <button type="submit" disabled={!selectedFriend || sending}>{sending ? "Sending…" : "Send recommendation"}</button>
                </footer>
            </form>}
    </dialog>;
}

export default ShareRecommendationModal;
