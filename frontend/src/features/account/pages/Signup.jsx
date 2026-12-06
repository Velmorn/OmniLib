import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "./Authentication.scss";
import {useAuthentication} from "../context/AuthenticationContextProvider.jsx";
import AuthBrand from "../components/AuthBrand.jsx";
import AuthIconInput from "../components/AuthIconInput.jsx";
import GoogleAuthButton from "../components/GoogleAuthButton.jsx";

function SignUp() {
    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { signup } = useAuthentication();
    const navigate = useNavigate();

    const doSignup = async (e) => {
        e.preventDefault();

        setErrorMessage("");
        setIsLoading(true);

        const form = e.currentTarget;
        const email = form.email.value;
        const password = form.password.value;

        try {
            const user = await signup(email, password);
            navigate(user?.emailVerified ? "/" : "/authentication/verify-email", {
                replace: true,
                state: { email, emailSent: !user?.emailVerified },
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Сталася невідома помилка."
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="authentication">
            <section className="authentication__box">
                <AuthBrand />
                <h1 className="authentication__title">Create your account</h1>
                <p className="authentication__description">One library for everything you want to watch, play, and read.</p>

                <form className="authentication__form" onSubmit={doSignup}>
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
                        autoComplete="new-password"
                        placeholder="Password"
                        minLength={8}
                        required
                    />

                    {errorMessage && (
                        <p className="authentication__error" role="alert">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        className="authentication__button"
                        type="submit"
                        disabled={isLoading}
                    >
                        {isLoading ? "Register..." : "Register"}
                    </button>
                </form>

                <div className="authentication__separator"><span>or</span></div>
                <GoogleAuthButton />

                <div className="authentication__footer">
                    Already have an account?
                    <Link to="/authentication/login"> Login</Link>
                </div>
            </section>
        </main>
    );
}

export default SignUp;

