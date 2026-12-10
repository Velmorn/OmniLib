import { Link, useNavigate } from "react-router";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";
import { CollectionMenu, LibraryMenu } from "@/features/library/components/LibraryNavigation.jsx";
import NotificationBell from "@/features/notifications/components/NotificationBell.jsx";
import UserMenu from "./UserMenu.jsx";
import "./SiteHeader.scss";

function SiteHeader({ homePath = "/library/movies" }) {
    const { user, logout } = useAuthentication();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/authentication/login", { replace: true });
    };
    return (
        <header className="site-header">
            <div className="site-header__start">
                <Link className="site-header__brand" to={homePath} aria-label="OmniLib home">
                    <span className="site-header__logo" aria-hidden="true" />
                    <span>OmniLib</span>
                </Link>
                <nav className="site-header__navigation" aria-label="Main navigation">
                    <LibraryMenu />
                    <CollectionMenu />
                </nav>
            </div>
            <div className="site-header__actions">
                {user && <NotificationBell />}
                <UserMenu user={user} onLogout={handleLogout} />
            </div>
        </header>
    );
}

export default SiteHeader;
