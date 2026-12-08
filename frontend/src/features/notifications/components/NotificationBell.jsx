import { useEffect, useId, useRef, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Bell } from "lucide-react";
import { Link } from "react-router";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { getNotifications, hasUnreadNotifications, isFriendRequestNotification, NOTIFICATIONS_CHANGED } from "../api/notificationApi.js";
import "./NotificationBell.scss";

const PREVIEW_SIZE = 5;

function NotificationPreview({ id, onClose }) {
    const titleId = useId();
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        getNotifications(0, { signal: controller.signal, size: PREVIEW_SIZE })
            .then(({ notifications }) => {
                if (!controller.signal.aborted) setResult({ notifications: notifications.slice(0, PREVIEW_SIZE) });
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setResult({ error: getApiErrorMessage(error, "Could not load notifications.") });
                }
            });
        return () => controller.abort();
    }, [attempt]);

    return (
        <section id={id} className="notification-preview" aria-labelledby={titleId}>
            <h2 id={titleId}>Recent notifications</h2>
            <div className="notification-preview__body">
                {!result && <LogoLoader variant="inline">Loading notifications…</LogoLoader>}
                {result?.error && <div className="notification-preview__error">
                    <p role="alert">{result.error}</p>
                    <button type="button" onClick={() => {
                        setResult(null);
                        setAttempt((value) => value + 1);
                    }}>Retry</button>
                </div>}
                {result?.notifications?.length === 0 && <p>No notifications yet.</p>}
                {result?.notifications?.length > 0 && <ul className="notification-preview__items">
                    {result.notifications.map((entry) => {
                        const { id, type, sender, message, createdAt, readAt } = entry;
                        const senderName = sender?.username ? `@${sender.username}` : "A user";
                        return <li key={id}>
                            <div className="notification-preview__item-heading">
                                <strong>{isFriendRequestNotification(entry)
                                    ? `${senderName} sent you a friend request`
                                    : type === "USER" ? `${senderName} sent a recommendation` : "OmniLib"}</strong>
                                {!readAt && <span className="notification-preview__unread">Unread</span>}
                            </div>
                            {message && <p className="notification-preview__message">{message}</p>}
                            <time dateTime={createdAt}>{new Date(createdAt).toLocaleString()}</time>
                        </li>;
                    })}
                </ul>}
            </div>
            <Link className="notification-preview__all" to="/notifications" onClick={onClose}>View all notifications</Link>
        </section>
    );
}

export default function NotificationBell() {
    const [open, setOpen] = useState(false);
    const [hasUnread, setHasUnread] = useState(false);
    const previewId = useId();
    const wrapperRef = useRef(null);
    const buttonRef = useRef(null);

    useEffect(() => {
        let controller;
        const refreshUnread = async () => {
            controller?.abort();
            const request = new AbortController();
            controller = request;
            try {
                const unread = await hasUnreadNotifications({ signal: request.signal });
                if (!request.signal.aborted) setHasUnread(unread);
            } catch {
                // Keep the last known status if the inbox is temporarily unavailable.
            }
        };

        void refreshUnread();
        window.addEventListener("focus", refreshUnread);
        window.addEventListener(NOTIFICATIONS_CHANGED, refreshUnread);
        return () => {
            controller?.abort();
            window.removeEventListener("focus", refreshUnread);
            window.removeEventListener(NOTIFICATIONS_CHANGED, refreshUnread);
        };
    }, []);

    useEffect(() => {
        if (!open) return undefined;

        const closeOutside = (event) => {
            if (!wrapperRef.current?.contains(event.target)) setOpen(false);
        };
        const closeOnEscape = (event) => {
            if (event.key !== "Escape") return;
            if (wrapperRef.current?.contains(document.activeElement)) buttonRef.current?.focus();
            setOpen(false);
        };
        document.addEventListener("pointerdown", closeOutside);
        document.addEventListener("focusin", closeOutside);
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.removeEventListener("pointerdown", closeOutside);
            document.removeEventListener("focusin", closeOutside);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [open]);

    return <div className="notification-bell-wrap" ref={wrapperRef}>
        <button ref={buttonRef} className="notification-bell" type="button"
            aria-label={hasUnread ? "Notifications, unread messages" : "Notifications"}
            aria-expanded={open} aria-controls={open ? previewId : undefined} onClick={() => setOpen((current) => !current)}>
            <Bell size={18} aria-hidden="true" />
            {hasUnread && <span className="notification-bell__unread" aria-hidden="true" />}
        </button>
        {open && <NotificationPreview id={previewId} onClose={() => setOpen(false)} />}
    </div>;
}
