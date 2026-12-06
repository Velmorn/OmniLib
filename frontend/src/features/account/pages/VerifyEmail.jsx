import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuthentication } from "../context/AuthenticationContextProvider.jsx";
import { getApiErrorMessage } from "@/shared/api/api.js";
import "./Authentication.scss";
import AuthBrand from "../components/AuthBrand.jsx";
import AuthIconInput from "../components/AuthIconInput.jsx";

function VerifyEmail() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, verifyEmail, resendVerificationEmail } = useAuthentication();
    const [email, setEmail] = useState(location.state?.email ?? user?.email ?? "");
    const [code, setCode] = useState("");
    const [isBusy, setIsBusy] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [message, setMessage] = useState(location.state?.emailSent
        ? "If this account needs verification, an email with a code has been sent."
        : "");
    const [resendSeconds, setResendSeconds] = useState(location.state?.emailSent ? 60 : 0);

    useEffect(() => {
        if (!resendSeconds) return undefined;
        const timerId = window.setTimeout(() => setResendSeconds((seconds) => seconds - 1), 1000);
        return () => window.clearTimeout(timerId);
    }, [resendSeconds]);

    const handleVerify = async (event) => {
        event.preventDefault();
        setIsBusy(true);
        setErrorMessage("");
        setMessage("");
        try {
            const refreshedUser = await verifyEmail(email.trim(), code.trim());
            if (refreshedUser?.emailVerified) {
                navigate("/authentication/choose-username", { replace: true, state: { from: location.state?.from } });
            } else if (!localStorage.getItem("token")) {
                navigate("/authentication/login", { replace: true, state: { emailVerified: true, chooseUsername: true, from: location.state?.from } });
            } else {
                setMessage("Email verified. You can now use your library.");
            }
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error, "Could not verify this email. Check the code and try again."));
        } finally {
            setIsBusy(false);
        }
    };

    const handleResend = async () => {
        setIsBusy(true);
        setErrorMessage("");
        setMessage("");
        try {
            await resendVerificationEmail(email.trim());
            setMessage("If this account needs verification, an email with a code has been sent.");
            setResendSeconds(60);
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error, "Could not send the verification email. Please try again."));
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <main className="authentication">
            <section className="authentication__box">
                <AuthBrand />
                <h1 className="authentication__title">Verify your email</h1>
                <p className="authentication__description">Enter the code sent to your email address to finish setting up your account. Codes expire after 15 minutes.</p>
                <form className="authentication__form" onSubmit={handleVerify}>
                    <label className="authentication__label" htmlFor="verify-email">Email</label>
                    <AuthIconInput icon="email" id="verify-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
                    <label className="authentication__label" htmlFor="verification-code">Verification code</label>
                    <input className="authentication__input" id="verification-code" name="code" type="text" autoComplete="one-time-code" required value={code} onChange={(event) => setCode(event.target.value)} />
                    {errorMessage && <p className="authentication__error" role="alert">{errorMessage}</p>}
                    {message && <p className="authentication__success" role="status">{message}</p>}
                    <button className="authentication__button" type="submit" disabled={isBusy}>{isBusy ? "Verifying..." : "Verify email"}</button>
                    <button className="authentication__secondary-button" type="button" onClick={handleResend} disabled={isBusy || !email.trim() || resendSeconds > 0}>
                        {resendSeconds > 0 ? `Send again in ${resendSeconds}s` : "Resend verification email"}
                    </button>
                </form>
                <div className="authentication__footer"><Link to="/authentication/login">Back to login</Link></div>
            </section>
        </main>
    );
}

export default VerifyEmail;
