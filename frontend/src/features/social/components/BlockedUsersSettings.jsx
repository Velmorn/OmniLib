import { useEffect, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { getBlockedUsers, unblockUser } from "../api/socialApi.js";
import useVisibleCount from "@/shared/hooks/useVisibleCount.js";
import LoadMoreButton from "@/shared/ui/LoadMoreButton.jsx";
import SocialUserCard from "./SocialUserCard.jsx";

function BlockedUsersSettings() {
    const [visibleCount, showMore] = useVisibleCount();
    const [blockedUsers, setBlockedUsers] = useState(null);
    const [unblockingId, setUnblockingId] = useState(null);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        getBlockedUsers({ signal: controller.signal })
            .then((users) => {
                if (!controller.signal.aborted) setBlockedUsers(users);
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) setError(getApiErrorMessage(requestError, "Could not load blocked users."));
            });
        return () => controller.abort();
    }, [retry]);

    const handleUnblock = async (userId) => {
        if (unblockingId !== null) return;
        setUnblockingId(userId);
        setError("");
        try {
            await unblockUser(userId);
            setBlockedUsers((current) => current.filter((user) => user.id !== userId));
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not unblock this user."));
        } finally {
            setUnblockingId(null);
        }
    };

    return <section className="settings__panel settings__blocked-users" aria-labelledby="settings-blocked-users-title">
        <header className="settings__panel-header">
            <h2 id="settings-blocked-users-title">Blocked users</h2>
        </header>
        {error && <p className="settings__form-error" role="alert">{error}</p>}
        {blockedUsers === null && (error
            ? <button className="settings__secondary-action" type="button" onClick={() => {
                setError("");
                setRetry((value) => value + 1);
            }}>Retry</button>
            : <LogoLoader variant="inline">Loading blocked users…</LogoLoader>)}
        {blockedUsers?.length === 0 && <p className="settings__privacy-note" role="status">You haven’t blocked anyone.</p>}
        {blockedUsers?.slice(0, visibleCount).map((user) => <SocialUserCard
            key={user.id}
            user={user}
            showProfileLink={false}
            action={() => handleUnblock(user.id)}
            actionLabel={unblockingId === user.id ? "Working…" : "Unblock"}
            actionDisabled={unblockingId !== null}
        />)}
        <LoadMoreButton remaining={(blockedUsers?.length ?? 0) - visibleCount} onClick={showMore} label="Load more blocked users" />
    </section>;
}

export default BlockedUsersSettings;
