import { useLocation } from "react-router";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GOOGLE_REDIRECT_URI = import.meta.env.VITE_GOOGLE_REDIRECT_URI
    || `${window.location.origin}/authentication/google`;
const STATE_KEY = "omnilib_google_oauth_state";
const DESTINATION_KEY = "omnilib_google_oauth_destination";

function GoogleAuthButton() {
    const location = useLocation();

    const startGoogleAuth = () => {
        if (!GOOGLE_CLIENT_ID) return;
        const bytes = new Uint8Array(32);
        crypto.getRandomValues(bytes);
        const state = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
        const requestedDestination = location.state?.from;
        const destination = typeof requestedDestination === "string"
            && requestedDestination.startsWith("/")
            && !requestedDestination.startsWith("//")
            ? requestedDestination
            : "/library/movies";
        sessionStorage.setItem(STATE_KEY, state);
        sessionStorage.setItem(DESTINATION_KEY, destination);

        const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        authorizationUrl.search = new URLSearchParams({
            client_id: GOOGLE_CLIENT_ID,
            redirect_uri: GOOGLE_REDIRECT_URI,
            response_type: "code",
            scope: "openid email profile",
            state,
            prompt: "select_account",
        }).toString();
        window.location.assign(authorizationUrl.toString());
    };

    return (
        <div className="authentication__google-wrap">
            <button className="authentication__google-button" type="button" onClick={startGoogleAuth} disabled={!GOOGLE_CLIENT_ID}>
                <span className="authentication__google-mark" aria-hidden="true">G</span>
                Continue with Google
            </button>
            {!GOOGLE_CLIENT_ID && <p className="authentication__google-note">Google sign-in is not configured for this frontend.</p>}
        </div>
    );
}

export { DESTINATION_KEY, STATE_KEY };
export default GoogleAuthButton;
