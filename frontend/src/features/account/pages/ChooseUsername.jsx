import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { getApiErrorMessage } from "@/shared/api/api.js";
import AuthBrand from "../components/AuthBrand.jsx";
import { useAuthentication } from "../context/AuthenticationContextProvider.jsx";
import "./Authentication.scss";

function ChooseUsername() {
    const { user, updateProfile } = useAuthentication();
    const location = useLocation();
    const navigate = useNavigate();
    const [username, setUsername] = useState(user?.username ?? "");
    const [bio, setBio] = useState(user?.bio ?? "");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const submit = async (event) => {
        event.preventDefault(); setBusy(true); setError("");
        try {
            await updateProfile({ username: username.trim(), bio: bio.trim() || null });
            const destination = location.state?.from;
            const safeDestination = typeof destination === "string" && destination.startsWith("/") && !destination.startsWith("//")
                ? destination
                : "/library/movies";
            navigate(safeDestination, { replace: true });
        } catch (requestError) {
            setError(getApiErrorMessage(requestError, "Could not save your profile. Please try another username."));
        } finally { setBusy(false); }
    };

    return <main className="authentication">
        <section className="authentication__box">
            <AuthBrand />
            <h1 className="authentication__title">Choose your username</h1>
            <p className="authentication__description">Your email is verified. Pick a username for your OmniLib profile.</p>
            <form className="authentication__form" onSubmit={submit}>
                <label className="authentication__label" htmlFor="onboarding-username">Username</label>
                <div className="authentication__username-field"><span>@</span><input className="authentication__input" id="onboarding-username" type="text" minLength={3} maxLength={30} pattern="[a-z0-9_]{3,30}" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value.toLowerCase())} disabled={busy} /></div>
                <p className="authentication__hint">3–30 characters: lowercase letters, numbers, and underscores.</p>
                <label className="authentication__label" htmlFor="onboarding-bio">Bio <span>(optional)</span></label>
                <textarea className="authentication__textarea" id="onboarding-bio" maxLength={500} rows={3} value={bio} onChange={(event) => setBio(event.target.value)} disabled={busy} placeholder="Tell people a little about yourself." />
                {error && <p className="authentication__error" role="alert">{error}</p>}
                <button className="authentication__button" type="submit" disabled={busy}>{busy ? "Saving…" : "Continue"}</button>
            </form>
        </section>
    </main>;
}

export default ChooseUsername;
