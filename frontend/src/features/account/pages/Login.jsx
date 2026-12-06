import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import "./Authentication.scss";
import {useAuthentication} from "../context/AuthenticationContextProvider.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import AuthBrand from "../components/AuthBrand.jsx";
import AuthIconInput from "../components/AuthIconInput.jsx";
import GoogleAuthButton from "../components/GoogleAuthButton.jsx";


function Login() {
    const [errorMessage, setErrorMessage] = useState("");
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSendingVerification, setIsSendingVerification] = useState(false);
    const [verificationMessage, setVerificationMessage] = useState("");

    const { login, resendVerificationEmail } = useAuthentication();
    const navigate = useNavigate();
    const location = useLocation();

    const doLogin = async (e) => {
        e.preventDefault();

        setErrorMessage("");
        setVerificationMessage("");
        setIsLoading(true);

        const form = e.currentTarget;
        const submittedEmail = form.email.value;
        const password = form.password.value;

        try {
            const user = await login(submittedEmail, password);

            const destination = location.state?.chooseUsername
                ? "/authentication/choose-username"
                : location.state?.from || "/";
            navigate(user?.emailVerified ? destination : "/authentication/verify-email", {
                replace: true,
                state: { email: submittedEmail, from: location.state?.from },
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Сталася невідома помилка."
            );
            if (error.status === 403) setVerificationMessage(error.email || submittedEmail);
        } finally {
            setIsLoading(false);
        }
    };

    const resendVerification = async () => {
        setIsSendingVerification(true);
        setErrorMessage("");
        try {
            await resendVerificationEmail(email.trim());
            navigate("/authentication/verify-email", { state: { email: email.trim(), emailSent: true, from: location.state?.from } });
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error, "Could not send the verification email. Please try again."));
        } finally {
            setIsSendingVerification(false);
        }
    };

    return (
        <main className="authentication">
            <section className="authentication__box">
                <AuthBrand />
                <h1 className="authentication__title">Sign in to OmniLib</h1>
                <p className="authentication__description">Continue to your personal media library.</p>

                <form className="authentication__form" onSubmit={doLogin}>
                    <label className="authentication__label" htmlFor="email">
                        Email
                    </label>
                    <AuthIconInput
                        icon="email"
                        type="email"
                        id="email"
                        name="email"
                        autoComplete="email"
                        placeholder="Email"
                        value={email}
                        onChange={(event) => {
                            setEmail(event.target.value);
                            if (verificationMessage) setVerificationMessage(event.target.value);
                        }}
                        required
                    />

                    <label className="authentication__label" htmlFor="password">
                        Password
                    </label>
                    <AuthIconInput
                        icon="password"
                        type="password"
                        id="password"
                        name="password"
                        autoComplete="current-password"
                        placeholder="Password"
                        required
                    />

                    {errorMessage && (
                        <p className="authentication__error" role="alert">
                            {errorMessage}
                        </p>
                    )}

                    {location.state?.emailVerified && (
                        <p className="authentication__success" role="status">Email verified. You can now log in.</p>
                    )}
                    {location.state?.passwordReset && (
                        <p className="authentication__success" role="status">Password updated. You can now log in.</p>
                    )}

                    {verificationMessage && (
                        <div className="authentication__notice">
                            <p>This email address is not verified yet.</p>
                            <button type="button" onClick={resendVerification} disabled={isSendingVerification}>
                                {isSendingVerification ? "Sending..." : "Send verification email"}
                            </button>
                        </div>
                    )}

                    <button
                        className="authentication__button"
                        type="submit"
                        disabled={isLoading}
                    >
                        {isLoading ? "Signing in..." : "Continue with email"}
                    </button>
                </form>

                <div className="authentication__separator"><span>or</span></div>
                <GoogleAuthButton />

                <div className="authentication__footer">
                    <Link to="/authentication/reset-password">Forgot password?</Link>
                    <span aria-hidden="true">•</span>
                    <Link to="/authentication/sign-up">Sign up</Link>
                </div>
            </section>
        </main>
    );
}

export default Login;
