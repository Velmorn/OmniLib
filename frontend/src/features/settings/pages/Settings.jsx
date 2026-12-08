import { Languages, Paintbrush, Shield, UserRound, Users } from "lucide-react";
import { NavLink, Outlet } from "react-router";
import SiteHeader from "@/app/layout/SiteHeader.jsx";
import "./Settings.scss";

function Settings() {

    return <div className="settings-page">
        <SiteHeader />
        <main className="settings">
            <h1>Settings</h1>
            <div className="settings__layout">
                <nav className="settings__sidebar" aria-label="Settings sections">
                    <p className="settings__category">Preferences</p>
                    <NavLink className="settings__nav-item" to="/settings/appearance">
                        <Paintbrush size={18} aria-hidden="true" /><span>Appearance</span>
                    </NavLink>
                    <NavLink className="settings__nav-item" to="/settings/language">
                        <Languages size={18} aria-hidden="true" /><span>Language</span>
                    </NavLink>
                    <p className="settings__category settings__category--account">Account</p>
                    <NavLink className="settings__nav-item" to="/settings/profile">
                        <UserRound size={18} aria-hidden="true" /><span>Profile</span>
                    </NavLink>
                    <NavLink className="settings__nav-item" to="/settings/social">
                        <Users size={18} aria-hidden="true" /><span>Social</span>
                    </NavLink>
                    <NavLink className="settings__nav-item" to="/settings/security">
                        <Shield size={18} aria-hidden="true" /><span>Security</span>
                    </NavLink>
                </nav>
                <div className="settings__content"><Outlet /></div>
            </div>
        </main>
    </div>;
}

export default Settings;
