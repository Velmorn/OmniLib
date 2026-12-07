import { Ban, Check, MoreHorizontal, Trash2, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import "./SocialUserCard.scss";

function SocialUserCard({ user, action, actionLabel, actionIcon: ActionIcon, actionDisabled = false, secondaryAction, secondaryLabel, isPending = false, onRemoveFriend, onBlock, showProfileLink = true }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!isMenuOpen) return undefined;
        const handlePointerDown = (event) => {
            if (!menuRef.current?.contains(event.target)) setIsMenuOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsMenuOpen(false);
        };
        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isMenuOpen]);

    const Profile = showProfileLink ? Link : "div";
    const profileProps = showProfileLink ? { to: `/user/${encodeURIComponent(user.username)}` } : {};

    return (
        <article className="social-user-card">
            <Profile className="social-user-card__profile" {...profileProps}>
                <span className="social-user-card__avatar">
                    {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <UserRound size={21} aria-hidden="true" />}
                </span>
                <span className="social-user-card__info">
                    <strong>@{user.username}</strong>
                    <span>{user.bio || "OmniLib member"}</span>
                </span>
            </Profile>
            {(action || onRemoveFriend || onBlock) && <div className="social-user-card__actions">
                {action && <>
                <button className="social-user-card__action" type="button" disabled={actionDisabled} onClick={action}>
                    {ActionIcon ? <ActionIcon size={16} aria-hidden="true" /> : isPending ? <Check size={16} aria-hidden="true" /> : null}
                    {actionLabel}
                </button>
                {secondaryAction && <button className="social-user-card__secondary" type="button" disabled={actionDisabled} onClick={secondaryAction}>{secondaryLabel}</button>}
                </>}
                {(onRemoveFriend || onBlock) && <div className="social-user-card__menu" ref={menuRef}>
                    <button className="social-user-card__menu-trigger" type="button" aria-label={`More options for ${user.username}`} aria-haspopup="menu" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen((open) => !open)}>
                        <MoreHorizontal size={19} aria-hidden="true" />
                    </button>
                    {isMenuOpen && <div className="social-user-card__menu-dropdown" role="menu">
                        {onRemoveFriend && <button className="social-user-card__remove" type="button" role="menuitem" disabled={actionDisabled} onClick={() => { setIsMenuOpen(false); onRemoveFriend(user); }}>
                            <Trash2 size={16} aria-hidden="true" /><span>Remove from friends</span>
                        </button>}
                        {onBlock && <button className="social-user-card__remove" type="button" role="menuitem" onClick={() => { setIsMenuOpen(false); onBlock(user); }}>
                            <Ban size={16} aria-hidden="true" /><span>Block user</span>
                        </button>}
                    </div>}
                </div>}
            </div>}
            {isPending && !action && <span className="social-user-card__pending">Request pending</span>}
        </article>
    );
}

export default SocialUserCard;
