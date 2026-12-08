import { useEffect, useRef, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { ArrowUpRight, Bell, Check, CheckCheck, Film, Gamepad2, List, Tv, UserRound, UserRoundPlus } from "lucide-react";
import { Link } from "react-router";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { getUserList } from "@/features/content-lists/api/contentListApi.js";
import { getListPreviewPosters } from "@/features/content-lists/api/contentListPreviews.js";
import { getNotifications, isFriendRequestNotification, markAllNotificationsRead, markNotificationRead } from "../api/notificationApi.js";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import SocialNavigation from "@/features/social/components/SocialNavigation.jsx";
import "@/features/social/pages/SocialPages.scss";
import { getGameDetails, getMovieDetails, getTvSeriesDetails } from "@/features/catalog/api/catalogApi.js";
import { getMediaPoster } from "@/features/catalog/model/catalogMedia.js";
import "./Notifications.scss";

const TARGETS = {
    MOVIE: { label: "Movie", path: "/movies", icon: Film, load: getMovieDetails },
    TV_SERIES: { label: "TV series", path: "/tv-series", icon: Tv, load: getTvSeriesDetails },
    GAME: { label: "Game", path: "/games", icon: Gamepad2, load: getGameDetails },
    LIST: { label: "List", path: "/shared/lists", icon: List, load: getUserList },
};

function RecommendationLink({ targetType, targetId }) {
    const target = TARGETS[targetType];
    const [details, setDetails] = useState(null);
    const [listPoster, setListPoster] = useState(null);

    useEffect(() => {
        if (!target || targetId == null) return;
        const controller = new AbortController();
        target.load(targetId, { signal: controller.signal })
            .then(async (data) => {
                if (controller.signal.aborted) return;
                setDetails(data);
                if (targetType === "LIST") {
                    const posters = await getListPreviewPosters([data], controller.signal);
                    if (!controller.signal.aborted) setListPoster(Object.values(posters).find(Boolean));
                }
            })
            .catch(() => {
                // The destination can report unavailable or restricted content.
            });
        return () => controller.abort();
    }, [target, targetId, targetType]);

    if (!target || targetId == null) return null;
    const Icon = target.icon;
    const poster = targetType === "LIST" ? listPoster : details && getMediaPoster(targetType, details, "w185");
    return <Link className="notification-card__target" to={`${target.path}/${targetId}`}
        state={details && targetType !== "LIST" ? { mediaPreview: details } : undefined}>
        <span className="notification-card__poster" aria-hidden="true">
            {poster ? <img src={poster} alt="" loading="lazy" /> : <Icon size={20} />}
        </span>
        <span className="notification-card__target-title">
            <small>{target.label}</small>
            <strong>{details?.title ?? details?.name ?? `Open ${target.label.toLowerCase()}`}</strong>
        </span>
        <ArrowUpRight size={15} aria-hidden="true" />
    </Link>;
}

function NotificationCard({ notification, onRead, markingAll }) {
    const [marking, setMarking] = useState(false);
    const [error, setError] = useState("");
    const { id, type, sender, createdAt, readAt, message, targetType, targetId } = notification;
    const isFriendRequest = isFriendRequestNotification(notification);

    const markRead = async () => {
        setMarking(true);
        setError("");
        try {
            await markNotificationRead(id);
            onRead([id]);
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not mark this notification as read."));
        } finally {
            setMarking(false);
        }
    };

    return <li className={`notification-card${readAt ? "" : " notification-card--unread"}`}>
        <div className="notification-card__header">
            <div className="notification-card__sender">
                {type === "USER" && <span className="notification-card__avatar" aria-hidden="true">
                    {sender?.avatarUrl ? <img src={sender.avatarUrl} alt="" loading="lazy" /> : <UserRound size={19} />}
                </span>}
                <div>
                    <h2>
                        {type === "USER" ? <>
                            {sender?.username ? <Link to={`/user/${encodeURIComponent(sender.username)}`}>@{sender.username}</Link> : "A user"}
                            {isFriendRequest ? " sent you a friend request"
                                : ` recommended ${TARGETS[targetType] ? `a ${TARGETS[targetType].label.toLowerCase()}` : "an item"}`}
                        </> : "OmniLib"}
                    </h2>
                    <time dateTime={createdAt}>{new Date(createdAt).toLocaleString()}</time>
                </div>
            </div>
            {!readAt && <span className="notification-card__unread">Unread</span>}
        </div>
        {message && <p className="notification-card__message">{message}</p>}
        {(isFriendRequest || targetId != null || !readAt) && <div className="notification-card__actions">
            {isFriendRequest && <Link className="social-page__secondary-link" to="/friends">
                <UserRoundPlus size={16} aria-hidden="true" />View friend requests
            </Link>}
            <RecommendationLink targetType={targetType} targetId={targetId} />
            {!readAt && <button className="social-page__secondary-link" type="button" disabled={marking || markingAll} onClick={markRead}>
                <Check size={16} aria-hidden="true" />{marking ? "Marking…" : "Mark as read"}
            </button>}
        </div>}
        {error && <p className="social-page__error" role="alert">{error}</p>}
    </li>;
}

export default function Notifications({ recommendationsOnly = false }) {
    const [notifications, setNotifications] = useState([]);
    const [request, setRequest] = useState({ page: 0 });
    const [nextPage, setNextPage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [markingAll, setMarkingAll] = useState(false);
    const [bulkError, setBulkError] = useState("");
    const bulkRequest = useRef(null);

    useEffect(() => () => bulkRequest.current?.abort(), []);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        async function loadPage() {
            let page = request.page;
            try {
                let entries;
                let hasNext;
                do {
                    const response = await getNotifications(page, { signal });
                    signal.throwIfAborted();
                    entries = recommendationsOnly
                        ? response.notifications.filter((entry) => entry.type === "USER" && !isFriendRequestNotification(entry))
                        : response.notifications;
                    hasNext = response.hasNext;
                    page += 1;
                } while (recommendationsOnly && entries.length === 0 && hasNext);

                setNotifications((current) => {
                    const existingIds = new Set(current.map(({ id }) => id));
                    return [...current, ...entries.filter(({ id }) => !existingIds.has(id))];
                });
                setNextPage(hasNext ? page : null);
            } catch (requestError) {
                if (!signal.aborted) setError(getApiErrorMessage(requestError, "Could not load notifications."));
            } finally {
                if (!signal.aborted) setLoading(false);
            }
        }

        void loadPage();
        return () => controller.abort();
    }, [recommendationsOnly, request]);

    const requestPage = (page) => {
        setLoading(true);
        setError("");
        setRequest({ page });
    };

    const onRead = (ids) => {
        const readIds = new Set(ids);
        const readAt = new Date().toISOString();
        setNotifications((current) => current.map((entry) => !entry.readAt && readIds.has(entry.id) ? { ...entry, readAt } : entry));
    };

    const markAllRead = async () => {
        const controller = new AbortController();
        bulkRequest.current = controller;
        setMarkingAll(true);
        setBulkError("");
        try {
            const success = await markAllNotificationsRead({ onRead, signal: controller.signal });
            if (!success && !controller.signal.aborted) {
                setBulkError("Some notifications could not be marked as read. Try again.");
            }
        } catch (requestError) {
            if (!controller.signal.aborted) {
                setBulkError(getApiErrorMessage(requestError, "Could not mark all notifications as read. Try again."));
            }
        } finally {
            if (!controller.signal.aborted) setMarkingAll(false);
        }
    };

    const title = recommendationsOnly ? "Recommendations" : "Notifications";
    return <div className="social-page-wrap">
        <SiteHeader />
        <main className="social-page">
            {recommendationsOnly && <SocialNavigation />}
            <header className="social-page__header notification-list__header">
                <h1>{title}</h1>
                {!recommendationsOnly && <button type="button" className="social-page__secondary-link"
                    disabled={loading || markingAll || (!bulkError && nextPage == null && notifications.every(({ readAt }) => readAt))}
                    onClick={markAllRead}>
                    <CheckCheck size={17} aria-hidden="true" />{markingAll ? "Marking as read…" : "Mark all as read"}
                </button>}
            </header>
            {bulkError && <p className="social-page__error" role="alert">{bulkError}</p>}
            {error && <div className="social-page__error" role="alert">
                <span>{error}</span><button type="button" onClick={() => requestPage(request.page)}>Retry</button>
            </div>}
            {notifications.length > 0 && <ul className="notification-list" aria-label={title}>
                {notifications.map((entry) => <NotificationCard key={entry.id} notification={entry} onRead={onRead} markingAll={markingAll} />)}
            </ul>}
            {loading && <LogoLoader variant={notifications.length ? "inline" : "block"}>Loading {title.toLowerCase()}…</LogoLoader>}
            {!loading && !error && notifications.length === 0 && <div className="social-page__empty">
                <span className="social-page__empty-icon"><Bell size={22} aria-hidden="true" /></span>
                <h2>{recommendationsOnly ? "No recommendations yet" : "No notifications yet"}</h2>
            </div>}
            {!loading && !error && nextPage != null && <button className="social-page__secondary-link notification-list__more"
                type="button" disabled={markingAll} onClick={() => requestPage(nextPage)}>Load more</button>}
        </main>
    </div>;
}
