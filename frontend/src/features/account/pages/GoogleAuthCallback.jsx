import { useEffect, useRef, useState } from "react";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuthentication } from "../context/AuthenticationContextProvider.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import { DESTINATION_KEY, STATE_KEY } from "../components/GoogleAuthButton.jsx";
import AuthBrand from "../components/AuthBrand.jsx";
import "./Authentication.scss";

function GoogleAuthCallback() {
    const location = useLocation();
    const navigate = useNavigate();
    const { loginWithGoogle } = useAuthentication();
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;
        const params = new URLSearchParams(location.search);
        const code = params.get("code");
        const returnedState = params.get("state");
        const expectedState = sessionStorage.getItem(STATE_KEY);
        const destination = sessionStorage.getItem(DESTINATION_KEY) || "/library/movies";
        sessionStorage.removeItem(STATE_KEY);
        sessionStorage.removeItem(DESTINATION_KEY);

        if (params.has("error")) {
            setError(params.get("error_description") || "Google sign-in was cancelled.");
            setIsLoading(false);
            return;
        }
        if (!code || !returnedState || !expectedState || returnedState !== expectedState) {
            setError("Google sign-in could not be verified. Please try again.");
            setIsLoading(false);
            return;
        }

        loginWithGoogle(code)
            .then(() => navigate(destination, { replace: true }))
            .catch((requestError) => {
                setError(getApiErrorMessage(requestError, requestError.message || "Google sign-in failed. Please try again."));
                setIsLoading(false);
            });
    }, [location.search, loginWithGoogle, navigate]);

    return <main className="authentication">
        <section className="authentication__box">
            <AuthBrand />
            {isLoading ? <><h1 className="authentication__title">Signing you in</h1><LogoLoader variant="inline">Completing Google authentication…</LogoLoader></> : <>
                <h1 className="authentication__title">Google sign-in failed</h1>
                <p className="authentication__error" role="alert">{error}</p>
                <div className="authentication__footer"><Link to="/authentication/login">Return to sign in</Link></div>
            </>}
        </section>
    </main>;
}

export default GoogleAuthCallback;
