import { Link } from "react-router";
import { ArrowUpRight, CalendarDays, KeyRound, Mail } from "lucide-react";
import { useAuthentication } from "@/features/account/context/AuthenticationContextProvider.jsx";

function SecuritySettings() {
    const { user } = useAuthentication();
    return <section className="settings__panel" aria-labelledby="settings-security-title">
        <header className="settings__panel-header">
            <h2 id="settings-security-title">Account security</h2>
            <p>Manage access to your OmniLib account.</p>
        </header>
        <div className="settings__security-card">
            <span className="settings__row-icon"><Mail size={18} aria-hidden="true" /></span>
            <div><h3>Email</h3><p>{user?.email}</p></div>
        </div>
        <div className="settings__security-card">
            <span className="settings__row-icon"><KeyRound size={19} aria-hidden="true" /></span>
            <div>
                <h3>Password</h3>
                <p>Request a reset link at the email address on your account.</p>
            </div>
            <Link className="settings__secondary-action" to="/authentication/reset-password">Reset password <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
        {user?.registeredAt && <div className="settings__security-card">
            <span className="settings__row-icon"><CalendarDays size={18} aria-hidden="true" /></span>
            <div><h3>Member since</h3><p><time dateTime={user.registeredAt}>{new Date(user.registeredAt).toLocaleDateString()}</time></p></div>
        </div>}
    </section>;
}

export default SecuritySettings;
