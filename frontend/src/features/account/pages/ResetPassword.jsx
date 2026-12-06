import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { resetPasswordRequest, sendPasswordResetToken } from "../api/authApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";
import "./Authentication.scss";
import AuthBrand from "../components/AuthBrand.jsx";
import AuthIconInput from "../components/AuthIconInput.jsx";

function ResetPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [isBusy, setIsBusy] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [message, setMessage] = useState("");
    const [resendSeconds, setResendSeconds] = useState(0);

    useEffect(() => {
        if (!resendSeconds) return undefined;
        const timerId = window.setTimeout(() => setResendSeconds((seconds) => seconds - 1), 1000);
        return () => window.clearTimeout(timerId);
    }, [resendSeconds]);

    const requestCode = async (event) => {
        event.preventDefault();
        setIsBusy(true);
        setErrorMessage("");
        setMessage("");
        try {
            await sendPasswordResetToken(email.trim());
            setCodeSent(true);
            setResendSeconds(60);
            setMessage("If an account exists for this email, password reset instructions will be sent.");
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error, "Could not request a password reset. Please try again."));
        } finally {
            setIsBusy(false);
        }
    };

    const resendCode = async () => {
        setIsBusy(true);
        setErrorMessage("");
        try {
            await sendPasswordResetToken(email.trim());
            setResendSeconds(60);
            setMessage("If an account exists for this email, password reset instructions will be sent.");
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error, "Could not request a new code. Please try again."));
        } finally {
            setIsBusy(false);
        }
    };

    const submitNewPassword = async (event) => {
        event.preventDefault();
        setIsBusy(true);
        setErrorMessage("");
        setMessage("");
        try {
            await resetPasswordRequest(email.trim(), code.trim(), newPassword);
            navigate("/authentication/login", { replace: true, state: { passwordReset: true } });
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error, "Could not reset the password. Check the code and try again."));
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <main className="authentication">
            <section className="authentication__box">
                <AuthBrand />
                <h1 className="authentication__title">Reset password</h1>
                {!codeSent ? (
                    <form className="authentication__form" onSubmit={requestCode}>
                        <p className="authentication__description">Enter your email and we’ll send instructions if an account exists.</p>
                        <label className="authentication__label" htmlFor="reset-email">Email</label>
                        <AuthIconInput icon="email" id="reset-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
                        {errorMessage && <p className="authentication__error" role="alert">{errorMessage}</p>}
                        <button className="authentication__button" type="submit" disabled={isBusy}>{isBusy ? "Sending..." : "Send reset code"}</button>
                    </form>
                ) : (
                    <form className="authentication__form" onSubmit={submitNewPassword}>
                        <p className="authentication__description">Enter the code sent to {email} and choose a new password. Codes expire after 15 minutes.</p>
                        {message && <p className="authentication__success" role="status">{message}</p>}
                        <label className="authentication__label" htmlFor="reset-code">Reset code</label>
                        <input className="authentication__input" id="reset-code" name="code" type="text" autoComplete="one-time-code" required value={code} onChange={(event) => setCode(event.target.value)} />
                        <label className="authentication__label" htmlFor="new-password">New password</label>
                        <AuthIconInput icon="password" id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
                        {errorMessage && <p className="authentication__error" role="alert">{errorMessage}</p>}
                        <button className="authentication__button" type="submit" disabled={isBusy}>{isBusy ? "Updating..." : "Reset password"}</button>
                        <button className="authentication__secondary-button" type="button" onClick={resendCode} disabled={isBusy || resendSeconds > 0}>
                            {resendSeconds > 0 ? `Send another code in ${resendSeconds}s` : "Send another code"}
                        </button>
                    </form>
                )}
                <div className="authentication__footer"><Link to="/authentication/login">Back to login</Link></div>
            </section>
        </main>
    );
}

export default ResetPassword;
