import { createContext, useContext, useEffect, useState } from "react";
import FormValidationNotice from "@/shared/ui/FormValidationNotice.jsx";
import LibraryToastProvider from "@/features/library/components/LibraryToastProvider.jsx";
import LogoLoader from "@/shared/ui/LogoLoader.jsx";
import { Navigate, Outlet, useLocation } from "react-router";
import {
    getCurrentUser,
    loginRequest,
    googleLoginRequest,
    signupRequest,
    sendEmailVerificationToken as sendVerificationRequest,
    validateEmailVerificationToken,
    updateUserProfile as updateUserProfileRequest,
    uploadUserAvatar as uploadUserAvatarRequest,
    deleteUserAvatar as deleteUserAvatarRequest,
} from "../api/authApi.js";
import { getApiErrorMessage } from "@/shared/api/api.js";

const AuthenticationContext = createContext(null);

export function useAuthentication() {
    const context = useContext(AuthenticationContext);
    if (!context) throw new Error("useAuthentication must be used inside its provider.");
    return context;
}

const PUBLIC_PATHS = new Set([
    "/",
    "/authentication/login",
    "/authentication/sign-up",
    "/authentication/verify-email",
    "/authentication/reset-password",
    "/authentication/google",
]);
const LOGIN_PATHS = new Set(["/authentication/login", "/authentication/sign-up"]);

const AuthenticationContextProvider = () => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const location = useLocation();

    const refreshUser = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setUser(null);
            return null;
        }
        const response = await getCurrentUser(token);
        setUser(response.data);
        return response.data;
    };

    const authenticate = async (request, credentials, fallbackMessage) => {
        let issuedToken = null;
        try {
            const response = await request(credentials);
            const token = response.data?.token;
            if (!token) throw new Error("The server did not return an access token.");

            issuedToken = token;
            localStorage.setItem("token", token);
            const userResponse = await getCurrentUser(token);
            setUser(userResponse.data);
            return userResponse.data;
        } catch (error) {
            if (!issuedToken) {
                localStorage.removeItem("token");
                setUser(null);
            }
            const authError = new Error(getApiErrorMessage(error, fallbackMessage));
            authError.status = error.response?.status;
            authError.email = credentials.email;
            throw authError;
        }
    };

    const login = (email, password) =>
        authenticate(loginRequest, { email, password }, "Login failed.");

    const loginWithGoogle = (code) =>
        authenticate(() => googleLoginRequest(code), {}, "Google sign-in failed.");

    const signup = (email, password) =>
        authenticate(signupRequest, { email, password }, "Registration failed.");

    const verifyEmail = async (email, code) => {
        await validateEmailVerificationToken(email, code);
        return refreshUser();
    };

    const resendVerificationEmail = (email) => sendVerificationRequest(email);

    const updateProfile = async (profile) => {
        const response = await updateUserProfileRequest(profile);
        setUser(response.data);
        return response.data;
    };

    const uploadAvatar = async (file) => {
        const response = await uploadUserAvatarRequest(file);
        setUser(response.data);
        return response.data;
    };

    const deleteAvatar = async () => {
        const response = await deleteUserAvatarRequest();
        setUser(response.data);
        return response.data;
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    useEffect(() => {
        const controller = new AbortController();
        const token = localStorage.getItem("token");
        if (!token) {
            setIsLoading(false);
            return () => controller.abort();
        }

        getCurrentUser(token, { signal: controller.signal })
            .then((response) => setUser(response.data))
            .catch(() => {
                if (!controller.signal.aborted) {
                    localStorage.removeItem("token");
                    setUser(null);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });
        return () => controller.abort();
    }, []);

    if (isLoading) return <LogoLoader variant="fullscreen">Завантаження…</LogoLoader>;

    const isPublicPage = PUBLIC_PATHS.has(location.pathname);
    const isLoginPage = LOGIN_PATHS.has(location.pathname);
    const isVerifyPage = location.pathname === "/authentication/verify-email";

    if (!user && !isPublicPage) {
        return (
            <Navigate
                to="/authentication/login"
                state={{ from: `${location.pathname}${location.search}${location.hash}` }}
                replace
            />
        );
    }

    if (user && !user.emailVerified && !isVerifyPage && !isPublicPage) {
        return (
            <Navigate
                to="/authentication/verify-email"
                state={{ from: `${location.pathname}${location.search}${location.hash}` }}
                replace
            />
        );
    }

    if (user?.emailVerified && (isLoginPage || isVerifyPage)) {
        const destination = isVerifyPage
            ? "/authentication/choose-username"
            : location.state?.chooseUsername
                ? "/authentication/choose-username"
                : location.state?.from;
        const safeDestination = typeof destination === "string" && destination.startsWith("/") && !destination.startsWith("//")
            ? destination
            : "/";
        return <Navigate to={safeDestination} replace state={isVerifyPage && location.state?.from ? { from: location.state.from } : undefined} />;
    }

    return (
        <AuthenticationContext.Provider value={{ user, login, loginWithGoogle, signup, logout, refreshUser, verifyEmail, resendVerificationEmail, updateProfile, uploadAvatar, deleteAvatar }}>
            <LibraryToastProvider key={user?.id}>
                <Outlet />
                <FormValidationNotice key={location.pathname} />
            </LibraryToastProvider>
        </AuthenticationContext.Provider>
    );
};

export default AuthenticationContextProvider;
