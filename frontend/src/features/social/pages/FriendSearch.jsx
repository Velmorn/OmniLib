import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Search, UserPlus } from "lucide-react";
import SocialNavigation from "../components/SocialNavigation.jsx";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import LoadMoreButton from "@/shared/ui/LoadMoreButton.jsx";
import useVisibleCount from "@/shared/hooks/useVisibleCount.js";
import BlockUserModal from "../components/BlockUserModal.jsx";
import SocialUserCard from "../components/SocialUserCard.jsx";
import { acceptFriendRequest, blockUser, getFriends, getIncomingFriendRequests, rejectFriendRequest, searchUsers, sendFriendRequest } from "../api/socialApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import "./SocialPages.scss";

function FriendSearch() {
    const [query, setQuery] = useState("");
    const [submittedQuery, setSubmittedQuery] = useState("");
    const [resultCount, showMoreResults] = useVisibleCount(12, submittedQuery);
    const [results, setResults] = useState([]);
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState([]);
    const [requestCount, showMoreRequests] = useVisibleCount();
    const [sentRequests, setSentRequests] = useState(new Set());
    const [loading, setLoading] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [blockTarget, setBlockTarget] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        Promise.allSettled([getFriends({ signal: controller.signal }), getIncomingFriendRequests({ signal: controller.signal })])
            .then(([friendsResult, requestsResult]) => {
                if (controller.signal.aborted) return;
                if (friendsResult.status === "fulfilled") setFriends(Array.isArray(friendsResult.value) ? friendsResult.value : []);
                if (requestsResult.status === "fulfilled") setRequests(Array.isArray(requestsResult.value) ? requestsResult.value : []);
                const rejected = [friendsResult, requestsResult].find((result) => result.status === "rejected");
                if (rejected) setError(getApiErrorMessage(rejected.reason, "Could not load your friend connections."));
            });
        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (!submittedQuery) { setResults([]); return undefined; }
        const controller = new AbortController();
        setLoading(true);
        setError("");
        searchUsers(submittedQuery, { signal: controller.signal })
            .then((data) => setResults(Array.isArray(data) ? data : []))
            .catch((requestError) => {
                if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not search for users."));
            })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [submittedQuery]);

    const submitSearch = (event) => {
        event.preventDefault();
        if (busyId !== null) return;
        const term = query.trim().replace(/^@/, "");
        if (term.length < 2) {
            setError("Enter at least 2 characters to search.");
            return;
        }
        setError("");
        setSubmittedQuery(term);
    };

    const sendRequest = async (target) => {
        setBusyId(target.id);
        setError("");
        try {
            await sendFriendRequest(target.id);
            setSentRequests((current) => new Set(current).add(target.id));
        } catch (requestError) {
            if (requestError.response?.status === 409) {
                setSentRequests((current) => new Set(current).add(target.id));
                setError("A friend request or friendship already exists for this user.");
            } else setError(getApiErrorMessage(requestError, "Could not send the friend request."));
        } finally { setBusyId(null); }
    };

    const respondToRequest = async (request, accept) => {
        setBusyId(request.user.id);
        setError("");
        try {
            if (accept) {
                await acceptFriendRequest(request.requestId);
                setFriends((current) => [...current, request.user]);
            } else await rejectFriendRequest(request.requestId);
            setRequests((current) => current.filter((entry) => entry.requestId !== request.requestId));
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not respond to this friend request."));
        } finally { setBusyId(null); }
    };

    const handleBlock = (target) => {
        if (blockTarget !== null || busyId !== null || loading) return;
        setBlockTarget(target);
    };

    const confirmBlock = async () => {
        await blockUser(blockTarget.id);
        setError("");
        setResults((current) => current.filter((entry) => entry.id !== blockTarget.id));
        setFriends((current) => current.filter((entry) => entry.id !== blockTarget.id));
        setRequests((current) => current.filter((entry) => entry.user.id !== blockTarget.id));
        setSentRequests((current) => new Set([...current].filter((id) => id !== blockTarget.id)));
    };

    return <div className="social-page-wrap">
        <SiteHeader />
        <main className="social-page">
            <SocialNavigation />
            <header className="social-page__header">
                <div><h1>Find friends</h1><p>Search for OmniLib members by username.</p></div>
            </header>
            <form className="social-search" onSubmit={submitSearch}>
                <Search size={19} aria-hidden="true" />
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by username" aria-label="Search users by username" />
                <button type="submit" disabled={busyId !== null || query.trim().replace(/^@/, "").length < 2}>Search</button>
            </form>
            {error && <div className="social-page__error" role="alert"><span>{error}</span></div>}
            {requests.length > 0 && <section className="social-page__section">
                <header><div><h2>Incoming requests</h2><span>{requests.length}</span></div></header>
                <div className="social-page__users">
                    {requests.slice(0, requestCount).map((request) => <SocialUserCard key={request.requestId} user={request.user} onBlock={handleBlock} action={() => respondToRequest(request, true)} actionLabel={busyId === request.user.id ? "Working…" : "Accept"} actionIcon={UserPlus} secondaryAction={() => respondToRequest(request, false)} secondaryLabel="Decline" actionDisabled={busyId !== null} />)}
                </div>
                <LoadMoreButton remaining={requests.length - requestCount} onClick={showMoreRequests} label="Load more friend requests" />
            </section>}
            {submittedQuery && <section className="social-page__section">
                <header><div><h2>Search results</h2><span>{loading ? "…" : results.length}</span></div></header>
                {loading ? <LogoLoader>Searching…</LogoLoader> : results.length === 0 ? <div className="social-page__empty"><h2>No users found</h2><p>Try another username.</p></div> : <div className="social-page__users">
                    {results.slice(0, resultCount).map((result) => {
                        const isFriend = friends.some((friend) => friend.id === result.id);
                        const incoming = requests.find((request) => request.user.id === result.id);
                        const isSent = sentRequests.has(result.id);
                        if (isFriend) return <SocialUserCard key={result.id} user={result} onBlock={handleBlock} actionLabel="Friends" action={() => {}} actionDisabled />;
                        if (incoming) return <SocialUserCard key={result.id} user={result} onBlock={handleBlock} action={() => respondToRequest(incoming, true)} actionLabel={busyId === result.id ? "Working…" : "Accept"} actionIcon={UserPlus} secondaryAction={() => respondToRequest(incoming, false)} secondaryLabel="Decline" actionDisabled={busyId !== null} />;
                        return <SocialUserCard key={result.id} user={result} onBlock={handleBlock} action={() => sendRequest(result)} actionLabel={busyId === result.id ? "Sending…" : isSent ? "Request sent" : "Add friend"} actionIcon={isSent ? undefined : UserPlus} actionDisabled={busyId !== null || isSent} isPending={isSent} />;
                    })}
                </div>}
                {!loading && <LoadMoreButton remaining={results.length - resultCount} onClick={showMoreResults} label="Load more search results" />}
            </section>}
        </main>
        {blockTarget && <BlockUserModal username={blockTarget.username} onConfirm={confirmBlock} onClose={() => setBlockTarget(null)} />}
    </div>;
}

export default FriendSearch;
