import { useEffect, useMemo, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { CalendarDays, Check, Film, Gamepad2, List, Lock, MessageSquareText, Pencil, Plus, Tv, UserRound, UserRoundCheck, UserX } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import MediaStatusBadge from "@/features/library/components/MediaStatusBadge.jsx";
import MovieReviewCard from "@/features/reviews/components/MovieReviewCard.jsx";
import ProfileReviewDialog from "../components/ProfileReviewDialog.jsx";
import { toLibraryMediaItem } from "@/features/library/model/libraryMedia.js";
import { compareReviews } from "@/features/reviews/model/compareReviews.js";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import UserListCard from "@/features/content-lists/components/UserListCard.jsx";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";
import { getUserMovies } from "@/features/library/api/movieLibraryApi.js";
import { getUserTvSeries } from "@/features/library/api/tvSeriesLibraryApi.js";
import { getUserGames } from "@/features/library/api/gameLibraryApi.js";
import { getUserLists } from "@/features/content-lists/api/contentListApi.js";
import LoadMoreButton from "@/shared/ui/LoadMoreButton.jsx";
import useListPreviewPosters from "@/features/content-lists/hooks/useListPreviewPosters.js";
import useVisibleCount from "@/shared/hooks/useVisibleCount.js";
import {
    acceptFriendRequest,
    getFriends,
    getIncomingFriendRequests,
    getSocialUserGames,
    getSocialUserLists,
    getSocialUserMovies,
    getSocialUserTvSeries,
    rejectFriendRequest,
    searchUsers,
    sendFriendRequest,
} from "@/features/social/api/socialApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import "./UserProfile.scss";

const TABS = [
    { id: "all", label: "All" },
    { id: "movies", label: "Movies", icon: Film },
    { id: "tv-series", label: "TV series", icon: Tv },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "lists", label: "Lists", icon: List },
    { id: "reviews", label: "Reviews", icon: MessageSquareText },
];

const joinedMonth = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long" });
const joinedRelative = new Intl.RelativeTimeFormat("en");

function formatJoinedAgo(date, now = new Date()) {
    const days = Math.floor((now - date) / 86_400_000);
    if (days <= 0) return "today";

    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const months = (now.getFullYear() - date.getFullYear()) * 12 + now.getMonth() - date.getMonth()
        - Number(now.getDate() < Math.min(date.getDate(), lastDayOfMonth));
    if (months >= 12) return joinedRelative.format(-Math.floor(months / 12), "year");
    if (months >= 1) return joinedRelative.format(-months, "month");
    if (days >= 7) return joinedRelative.format(-Math.floor(days / 7), "week");
    return joinedRelative.format(-days, "day");
}

function ProfileJoinDate({ value }) {
    if (!value) return null;
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return null;

    return <span className="user-profile__joined">
        <CalendarDays size={16} aria-hidden="true" />
        <time dateTime={value} tabIndex={0} aria-describedby="profile-joined-month">Joined {formatJoinedAgo(date)}</time>
        <span className="user-profile__joined-tooltip" id="profile-joined-month" role="tooltip">{joinedMonth.format(date)}</span>
    </span>;
}

const asArray = (result) => result?.status === "fulfilled" && Array.isArray(result.value) ? result.value : [];
const isHiddenError = (result) => result?.status === "rejected" && [403, 404].includes(result.reason?.response?.status);

function ProfileLists({ lists, isOwnProfile, username }) {
    const [visibleCount, showMore] = useVisibleCount();
    const posters = useListPreviewPosters(lists, visibleCount);

    return <>
        <div className="user-lists__grid">
            {lists.slice(0, visibleCount).map((list) => <UserListCard key={list.id} list={list} posters={posters}
                linkTo={isOwnProfile ? `/library/lists/${list.id}` : `/shared/lists/${list.id}`}
                linkState={isOwnProfile ? undefined : { profileUsername: username }} />)}
        </div>
        <LoadMoreButton remaining={lists.length - visibleCount} onClick={showMore} label="Load more profile lists" />
    </>;
}

const MEDIA_ICONS = { movie: Film, series: Tv, game: Gamepad2 };

function ProfileArtwork({ item }) {
    const Icon = MEDIA_ICONS[item.mediaType];
    return item.image
        ? <img className="user-profile__media-image" src={item.image} alt="" loading="lazy" />
        : <span className="user-profile__media-image user-profile__media-placeholder" aria-hidden="true"><Icon size={26} /></span>;
}

function ProfileMediaCard({ item, onReview, showProgress = false }) {
    return (
        <article className="user-profile__media-card">
            <Link className="user-profile__media-link" to={item.href} state={{ mediaPreview: item.mediaPreview }}>
                <ProfileArtwork item={item} />
                <div className="user-profile__media-copy">
                    <small>{item.type}{item.year ? ` · ${item.year}` : ""}</small>
                    <strong>{item.title}</strong>
                    {showProgress && item.progress
                        ? <span className="user-profile__progress">{item.progress}</span>
                        : <MediaStatusBadge mediaType={item.mediaType} status={item.status} className="media-status-badge--compact" />}
                </div>
            </Link>
            {(item.rating != null || item.review) && (
                <div className="user-profile__media-meta">
                    {item.rating != null && <span className="user-profile__rating" aria-label={`Rating: ${item.rating} out of 10`}>
                        <span className="rating-star" aria-hidden="true">★</span> {item.rating}/10
                    </span>}
                    {item.review && <button className="user-profile__review-trigger" type="button" title="Read review"
                        aria-label={`Read review for ${item.title}`} onClick={() => onReview(item)}>
                        <MessageSquareText size={17} aria-hidden="true" />
                    </button>}
                </div>
            )}
        </article>
    );
}

function UserProfile() {
    const { username = "" } = useParams();
    return <UserProfilePage key={username} username={username} />;
}

function UserProfilePage({ username }) {
    const { user } = useAuthentication();
    const isOwnProfile = Boolean(user?.username && user.username.toLowerCase() === username.toLowerCase());
    const [profile, setProfile] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const [rotationCount, showMoreRotation] = useVisibleCount();
    const requestedTab = searchParams.get("tab");
    const activeTab = TABS.some(({ id }) => id === requestedTab) ? requestedTab : "all";
    const [visibleCount, showMore] = useVisibleCount(12, activeTab);
    const setActiveTab = (id) => setSearchParams((current) => {
        const next = new URLSearchParams(current);
        if (id === "all") next.delete("tab");
        else next.set("tab", id);
        return next;
    }, { preventScrollReset: true });
    const [reviewedItem, setReviewedItem] = useState(null);
    const [media, setMedia] = useState({ movies: [], "tv-series": [], games: [], lists: [] });
    const [visible, setVisible] = useState({ movies: null, "tv-series": null, games: null, lists: null });
    const [relationship, setRelationship] = useState("loading");
    const [incomingRequestId, setIncomingRequestId] = useState(null);
    const [isFriendActionBusy, setIsFriendActionBusy] = useState(false);
    const [friendActionError, setFriendActionError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [partialError, setPartialError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setIsLoading(true);
        setError("");
        setPartialError("");
        setProfile(null);
        setRelationship("loading");
        setIncomingRequestId(null);
        setFriendActionError("");

        const load = async () => {
            try {
                let target;
                if (isOwnProfile) {
                    target = user;
                } else {
                    const matches = await searchUsers(username, { signal: controller.signal });
                    target = (Array.isArray(matches) ? matches : []).find((entry) => entry.username?.toLowerCase() === username.toLowerCase());
                }
                if (controller.signal.aborted) return;
                if (!target) throw new Error("User not found.");
                setProfile(target);

                const requests = isOwnProfile
                    ? [getUserMovies({ signal: controller.signal }), getUserTvSeries({ signal: controller.signal }), getUserGames({ signal: controller.signal }), getUserLists({ signal: controller.signal })]
                    : [getSocialUserMovies(target.id, { signal: controller.signal }), getSocialUserTvSeries(target.id, { signal: controller.signal }), getSocialUserGames(target.id, { signal: controller.signal }), getSocialUserLists(target.id, { signal: controller.signal }), getFriends({ signal: controller.signal }), getIncomingFriendRequests({ signal: controller.signal })];
                const results = await Promise.allSettled(requests);
                if (controller.signal.aborted) return;

                const libraries = await Promise.all([getUserMovies, getUserTvSeries, getUserGames].map(async (getLibrary, index) => {
                    const entries = asArray(results[index]);
                    if (isOwnProfile) return entries.map((item) => ({ ...item, viewerStatus: item.status }));
                    if (!entries.some((item) => item.reviewDetails?.containsSpoilers)) return entries;

                    try {
                        const viewerLibrary = await getLibrary({ signal: controller.signal });
                        const idField = index === 2 ? "igdbId" : "tmdbId";
                        const statuses = new Map(viewerLibrary.map((item) => [String(item[idField]), item.status]));
                        return entries.map((item) => ({ ...item, viewerStatus: statuses.get(String(item[idField])) }));
                    } catch {
                        return entries;
                    }
                }));
                if (controller.signal.aborted) return;
                setMedia({ movies: libraries[0], "tv-series": libraries[1], games: libraries[2], lists: asArray(results[3]) });
                setVisible({
                    movies: isOwnProfile || results[0].status === "fulfilled" ? true : isHiddenError(results[0]) ? false : null,
                    "tv-series": isOwnProfile || results[1].status === "fulfilled" ? true : isHiddenError(results[1]) ? false : null,
                    games: isOwnProfile || results[2].status === "fulfilled" ? true : isHiddenError(results[2]) ? false : null,
                    lists: isOwnProfile || results[3].status === "fulfilled" ? true : isHiddenError(results[3]) ? false : null,
                });

                const privateLibraries = !isOwnProfile && results.slice(0, 3).some(isHiddenError);
                const otherFailures = results.some((result, index) => result.status === "rejected" && !(index < 3 && isHiddenError(result)));
                if (privateLibraries) setPartialError("Some libraries are private or only visible to friends.");
                else if (otherFailures) setPartialError("Some profile content could not be loaded.");

                if (isOwnProfile) {
                    setRelationship("self");
                } else {
                    const friends = asArray(results[4]);
                    const incoming = asArray(results[5]);
                    if (friends.some((entry) => entry.id === target.id)) setRelationship("friends");
                    else {
                        const incomingRequest = incoming.find((entry) => entry.user?.id === target.id);
                        if (incomingRequest) {
                            setRelationship("incoming");
                            setIncomingRequestId(incomingRequest.requestId);
                        } else setRelationship("none");
                    }
                }
            } catch (requestError) {
                if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not load this profile."));
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        load();
        return () => controller.abort();
    }, [isOwnProfile, retry, user, username]);

    const profileItems = useMemo(() => [
        ...media.movies.map((item) => toLibraryMediaItem("movies", item)),
        ...media["tv-series"].map((item) => toLibraryMediaItem("tv-series", item)),
        ...media.games.map((item) => toLibraryMediaItem("games", item)),
    ], [media]);

    const favorites = profileItems.filter((item) => item.favorite)
        .sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || a.title.localeCompare(b.title))
        .slice(0, 5);
    const onRotation = profileItems.filter((item) => item.status === "IN_PROGRESS");
    const reviews = profileItems.filter((item) => item.review).sort(compareReviews);

    const visibleItems = activeTab === "all" ? profileItems : profileItems.filter((item) => item.key.startsWith(`${activeTab}:`));
    const totalMedia = profileItems.length;
    const hiddenTab = visible[activeTab] === false ||
        (activeTab === "reviews" && ["movies", "tv-series", "games"].every((type) => visible[type] === false));

    const handleFriendAction = async (action) => {
        if (!profile?.id) return;
        setIsFriendActionBusy(true);
        setFriendActionError("");
        try {
            if (action === "send") {
                await sendFriendRequest(profile.id);
                setRelationship("sent");
            } else if (action === "accept") {
                await acceptFriendRequest(incomingRequestId);
                setRelationship("friends");
            } else {
                await rejectFriendRequest(incomingRequestId);
                setIncomingRequestId(null);
                setRelationship("none");
            }
        } catch (requestError) {
            if (requestError.response?.status === 409 && action === "send") setRelationship("sent");
            else setFriendActionError(getApiErrorMessage(requestError, "Could not update this friend connection."));
        } finally { setIsFriendActionBusy(false); }
    };

    const renderFriendAction = () => {
        if (relationship === "self" || relationship === "loading") return null;
        if (relationship === "friends") return <span className="user-profile__relationship"><UserRoundCheck size={16} />Friends</span>;
        if (relationship === "sent") return <span className="user-profile__relationship"><Check size={16} />Request sent</span>;
        if (relationship === "incoming") return <div className="user-profile__friend-actions">
            <button type="button" disabled={isFriendActionBusy} onClick={() => handleFriendAction("accept")}><UserRoundCheck size={16} />{isFriendActionBusy ? "Working…" : "Accept request"}</button>
            <button type="button" className="user-profile__friend-decline" disabled={isFriendActionBusy} aria-label="Decline friend request" onClick={() => handleFriendAction("decline")}><UserX size={16} /></button>
        </div>;
        return <button className="user-profile__add-friend" type="button" disabled={isFriendActionBusy} onClick={() => handleFriendAction("send")}><Plus size={16} />{isFriendActionBusy ? "Sending…" : "Add friend"}</button>;
    };

    return <div className="user-profile-page">
        <SiteHeader />
        <main className="user-profile">
            {isLoading && <LogoLoader>Loading profile…</LogoLoader>}
            {!isLoading && error && <div className="user-profile__not-found" role="alert"><UserRound size={34} /><h1>Profile unavailable</h1><p>{error}</p><button type="button" onClick={() => setRetry((value) => value + 1)}>Try again</button><Link to="/friends/search">Find people</Link></div>}
            {!isLoading && profile && !error && <>
                <section className="user-profile__hero" aria-label="Profile overview">
                    <div className="user-profile__avatar">
                        {profile.avatarUrl ? <img src={profile.avatarUrl} alt={`${profile.username}'s avatar`} /> : <span>{profile.username?.charAt(0)?.toUpperCase() ?? "?"}</span>}
                    </div>
                    <div className="user-profile__identity">
                        <h1>@{profile.username}</h1>
                        <p className="user-profile__bio">{profile.bio || "No bio added yet."}</p>
                        <div className="user-profile__stats">
                            <span><Film size={16} aria-hidden="true" />{visible.movies === false ? "Private" : `${media.movies.length} movies`}</span>
                            <span><Tv size={16} aria-hidden="true" />{visible["tv-series"] === false ? "Private" : `${media["tv-series"].length} series`}</span>
                            <span><Gamepad2 size={16} aria-hidden="true" />{visible.games === false ? "Private" : `${media.games.length} games`}</span>
                            {isOwnProfile && <ProfileJoinDate value={profile.registeredAt} />}
                        </div>
                    </div>
                    {isOwnProfile
                        ? <Link className="user-profile__edit" to="/settings/profile"><Pencil size={16} aria-hidden="true" />Edit profile</Link>
                        : renderFriendAction()}
                </section>
                {friendActionError && <div className="user-profile__notice user-profile__notice--error" role="alert">{friendActionError}</div>}

                {favorites.length > 0 && (
                    <section className="user-profile__showcase" aria-labelledby="profile-favorites">
                        <h2 id="profile-favorites">Favorites</h2>
                        <div className="user-profile__favorites">
                            {favorites.map((item) => (
                                <Link className="user-profile__favorite" key={item.key} to={item.href}
                                    state={{ mediaPreview: item.mediaPreview }}>
                                    <ProfileArtwork item={item} />
                                    <strong title={item.title}>{item.title}</strong>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
                {onRotation.length > 0 && (
                    <section className="user-profile__showcase" aria-labelledby="profile-rotation">
                        <h2 id="profile-rotation">Currently active</h2>
                        <div className="user-profile__rotation">
                            {onRotation.slice(0, rotationCount).map((item) => <ProfileMediaCard key={item.key} item={item}
                                onReview={setReviewedItem} showProgress />)}
                        </div>
                        <LoadMoreButton remaining={onRotation.length - rotationCount} onClick={showMoreRotation} label="Load more active items" />
                    </section>
                )}
                <nav className="user-profile__tabs" aria-label="Profile content">
                    {TABS.map(({ id, label, icon: Icon }) => {
                        const count = id === "all" ? totalMedia : id === "reviews" ? reviews.length : media[id]?.length;
                        const isPrivate = visible[id] === false || (id === "reviews" && ["movies", "tv-series", "games"].every((type) => visible[type] === false));
                        return <button key={id} type="button" className={activeTab === id ? "is-active" : ""} aria-current={activeTab === id ? "page" : undefined} onClick={() => setActiveTab(id)}>
                            {Icon && <Icon size={16} aria-hidden="true" />}{label}
                            <span>{isPrivate ? <Lock size={12} role="img" aria-label="Private" /> : count ?? 0}</span>
                        </button>;
                    })}
                </nav>

                {partialError && <div className="user-profile__notice" role="status">{partialError}</div>}
                {hiddenTab ? <div className="user-profile__empty"><span className="user-profile__empty-icon"><Lock size={32} aria-hidden="true" /></span>
                    <h2>{activeTab === "reviews" ? "Reviews are private" : "This library is private"}</h2>
                    <p>It may be visible to friends only. Send a friend request to connect.</p>
                </div>
                    : activeTab === "reviews" ? (
                        reviews.length > 0 ? <>
                            <div className="user-profile__reviews">
                                {reviews.slice(0, visibleCount).map((item) => <MovieReviewCard key={item.key} author={profile} entry={item}
                                    subject={item} viewerStatus={item.viewerStatus} showSubjectArtwork />)}
                            </div>
                            <LoadMoreButton remaining={reviews.length - visibleCount} onClick={showMore} label="Load more profile reviews" />
                        </> : <div className="user-profile__empty">
                            <span className="user-profile__empty-icon"><MessageSquareText size={32} aria-hidden="true" /></span>
                            <h2>No written reviews yet</h2>
                        </div>
                    )
                    : media.lists.length > 0 && (activeTab === "lists" || (activeTab === "all" && visibleItems.length === 0))
                        ? <ProfileLists lists={media.lists} isOwnProfile={isOwnProfile} username={username} />
                    : visibleItems.length === 0 ? <div className="user-profile__empty">
                        <span className="user-profile__empty-icon">{activeTab === "lists" ? <List size={32} /> : <Film size={32} />}</span>
                        <h2>{activeTab === "lists" ? "No visible lists" : activeTab === "all" ? "No visible content yet" : `No ${TABS.find((tab) => tab.id === activeTab)?.label.toLowerCase()} to show`}</h2>
                        <p>{isOwnProfile ? "Content you add to your library will appear on your profile." : "This user has no content to show in this section."}</p>
                        {isOwnProfile && <Link to={activeTab === "lists" ? "/library/lists" : "/library/movies"}>{activeTab === "lists" ? "Manage lists" : "Explore your library"}</Link>}
                    </div> : <>
                        <div className="user-profile__media-grid">
                            {visibleItems.slice(0, visibleCount).map((item) => <ProfileMediaCard key={item.key} item={item} onReview={setReviewedItem} />)}
                        </div>
                        <LoadMoreButton remaining={visibleItems.length - visibleCount} onClick={showMore} label="Load more library items" />
                    </>}
                {reviewedItem && <ProfileReviewDialog author={profile} item={reviewedItem}
                    viewerStatus={reviewedItem.viewerStatus} onClose={() => setReviewedItem(null)} />}
            </>}
        </main>
    </div>;
}

export default UserProfile;
