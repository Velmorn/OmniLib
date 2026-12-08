import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { UserPlus } from "lucide-react";
import { Link } from "react-router";
import SocialNavigation from "../components/SocialNavigation.jsx";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import LoadMoreButton from "@/shared/ui/LoadMoreButton.jsx";
import useVisibleCount from "@/shared/hooks/useVisibleCount.js";
import BlockUserModal from "../components/BlockUserModal.jsx";
import SocialUserCard from "../components/SocialUserCard.jsx";
import { acceptFriendRequest, blockUser, getFriends, getIncomingFriendRequests, rejectFriendRequest, removeFriend } from "../api/socialApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import "./SocialPages.scss";

function Friends() {
    const [friends, setFriends] = useState([]);
    const [friendCount, showMoreFriends] = useVisibleCount();
    const [blockTarget, setBlockTarget] = useState(null);
    const [requests, setRequests] = useState([]);
    const [requestCount, showMoreRequests] = useVisibleCount();
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [removingFriendId, setRemovingFriendId] = useState(null);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError("");
        const options = { signal: controller.signal };
        Promise.all([getFriends(options), getIncomingFriendRequests(options)])
            .then(([friendsData, requestData]) => {
                setFriends(Array.isArray(friendsData) ? friendsData : []);
                setRequests(Array.isArray(requestData) ? requestData : []);
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not load your friends."));
            })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [retry]);

    const handleRespond = async (request, accept) => {
        setBusyId(request.requestId);
        setError("");
        try {
            if (accept) {
                await acceptFriendRequest(request.requestId);
                setFriends((current) => [...current, request.user]);
            } else {
                await rejectFriendRequest(request.requestId);
            }
            setRequests((current) => current.filter((entry) => entry.requestId !== request.requestId));
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not respond to this friend request."));
        } finally {
            setBusyId(null);
        }
    };

    const handleRemoveFriend = async (friend) => {
        setRemovingFriendId(friend.id);
        setError("");
        try {
            await removeFriend(friend.id);
            setFriends((current) => current.filter((entry) => entry.id !== friend.id));
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not remove this friend."));
        } finally {
            setRemovingFriendId(null);
        }
    };

    const handleBlock = (target) => {
        if (blockTarget !== null || busyId !== null || removingFriendId !== null) return;
        setBlockTarget(target);
    };

    const confirmBlock = async () => {
        await blockUser(blockTarget.id);
        setError("");
        setFriends((current) => current.filter((entry) => entry.id !== blockTarget.id));
        setRequests((current) => current.filter((entry) => entry.user.id !== blockTarget.id));
    };

    return <div className="social-page-wrap">
        <SiteHeader />
        <main className="social-page">
            <SocialNavigation />
            <header className="social-page__header">
                <div><h1>Friends</h1><p>Connect with people and explore their libraries.</p></div>
            </header>
            {error && <div className="social-page__error" role="alert"><span>{error}</span><button type="button" onClick={() => setRetry((value) => value + 1)}>Retry</button></div>}
            {loading ? <LogoLoader>Loading friends…</LogoLoader> : <>
                {requests.length > 0 && <section className="social-page__section">
                    <header><div><h2>Friend requests</h2><span>{requests.length}</span></div></header>
                    <div className="social-page__users">
                        {requests.slice(0, requestCount).map((request) => <SocialUserCard
                            key={request.requestId}
                            user={request.user}
                            action={() => handleRespond(request, true)}
                            actionLabel={busyId === request.requestId ? "Working…" : "Accept"}
                            actionIcon={UserPlus}
                            secondaryAction={() => handleRespond(request, false)}
                            secondaryLabel="Decline"
                            onBlock={handleBlock}
                            actionDisabled={busyId !== null || blockTarget !== null}
                        />)}
                    </div>
                    <LoadMoreButton remaining={requests.length - requestCount} onClick={showMoreRequests} label="Load more friend requests" />
                </section>}
                <section className="social-page__section">
                    <header><div><h2>Your friends</h2><span>{friends.length}</span></div></header>
                {friends.length > 0 ? <div className="social-page__users">{friends.slice(0, friendCount).map((friend) => <SocialUserCard key={friend.id} user={friend} onRemoveFriend={handleRemoveFriend} onBlock={handleBlock} actionDisabled={removingFriendId === friend.id || blockTarget !== null} />)}</div> : (
                        <div className="social-page__empty"><div className="social-page__empty-icon"><UserPlus size={24} /></div><h2>No friends yet</h2><p>Search for people by username and send a friend request.</p><Link to="/friends/search">Find people</Link></div>
                    )}
                    <LoadMoreButton remaining={friends.length - friendCount} onClick={showMoreFriends} label="Load more friends" />
                </section>
            </>}
        </main>
        {blockTarget && <BlockUserModal username={blockTarget.username} onConfirm={confirmBlock} onClose={() => setBlockTarget(null)} />}
    </div>;
}

export default Friends;
