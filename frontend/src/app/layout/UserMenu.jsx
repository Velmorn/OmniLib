import { useEffect, useRef, useState } from "react";
import { BarChart3, Bell, ChevronDown, List, LogOut, MessageSquareText, Settings, UserRound, Users } from "lucide-react";
import { Link } from "react-router";
import "./UserMenu.scss";

function UserMenu({ user, onLogout }) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handlePointerDown = (event) => {
            if (!menuRef.current?.contains(event.target)) setIsOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div className="user-menu" ref={menuRef}>
            <button
                className="user-menu__trigger"
                type="button"
                aria-label="Open user menu"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
            >
                <span className="user-menu__avatar">
                    {user?.avatarUrl
                        ? <img src={user.avatarUrl} alt="" />
                        : <UserRound size={19} aria-hidden="true" />}
                </span>
                <ChevronDown className="user-menu__chevron" size={16} aria-hidden="true" />
            </button>
            {isOpen && (
                <div className="user-menu__dropdown" role="menu" aria-label="User menu">
                    <Link className="user-menu__item" to={user?.username ? `/user/${user.username}` : "/profile"} role="menuitem" onClick={() => setIsOpen(false)}>
                        <UserRound size={16} aria-hidden="true" />
                        <span>My profile</span>
                    </Link>
                    <Link className="user-menu__item" to="/notifications" role="menuitem" onClick={() => setIsOpen(false)}>
                        <Bell size={16} aria-hidden="true" />
                        <span>Notifications</span>
                    </Link>
                    <Link className="user-menu__item" to="/friends" role="menuitem" onClick={() => setIsOpen(false)}>
                        <Users size={16} aria-hidden="true" />
                        <span>Social</span>
                    </Link>
                    <Link className="user-menu__item" to="/library/lists" role="menuitem" onClick={() => setIsOpen(false)}>
                        <List size={16} aria-hidden="true" />
                        <span>Lists</span>
                    </Link>
                    <Link className="user-menu__item" to="/library/reviews" role="menuitem" onClick={() => setIsOpen(false)}>
                        <MessageSquareText size={16} aria-hidden="true" />
                        <span>My reviews</span>
                    </Link>
                    <Link className="user-menu__item" to="/statistics" role="menuitem" onClick={() => setIsOpen(false)}>
                        <BarChart3 size={16} aria-hidden="true" />
                        <span>Statistics</span>
                    </Link>
                    <Link className="user-menu__item" to="/settings" role="menuitem" onClick={() => setIsOpen(false)}>
                        <Settings size={16} aria-hidden="true" />
                        <span>Settings</span>
                    </Link>
                    <button
                        className="user-menu__logout"
                        type="button"
                        role="menuitem"
                        onClick={() => {
                            setIsOpen(false);
                            onLogout?.();
                        }}
                    >
                        <LogOut size={16} aria-hidden="true" />
                        <span>Log out</span>
                    </button>
                </div>
            )}
        </div>
    );
}

export default UserMenu;
