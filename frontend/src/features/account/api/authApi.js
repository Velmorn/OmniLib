import api from "@/shared/api/api.js";

export const loginRequest = (credentials) =>
    api.post("/authentication/login", credentials);

export const signupRequest = (credentials) =>
    api.post("/authentication/register", credentials);

export const googleLoginRequest = (code) =>
    api.post("/authentication/oauth/google/login", { code });

export const getCurrentUser = (token, { signal } = {}) =>
    api.get("/authentication/user", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        signal,
    });

export const updateUserProfile = (profile) =>
    api.put("/authentication/profile", profile);

export const uploadUserAvatar = (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.put("/authentication/user/avatar", formData);
};

export const deleteUserAvatar = () =>
    api.delete("/authentication/user/avatar");

export const sendEmailVerificationToken = (email) =>
    api.post("/authentication/send-email-verification-token", { email });

export const validateEmailVerificationToken = (email, token) =>
    api.post("/authentication/validate-email-verification-token", { email, token });

export const sendPasswordResetToken = (email) =>
    api.post("/authentication/send-password-reset-token", { email });

export const resetPasswordRequest = (email, token, newPassword) =>
    api.post("/authentication/reset-password", { email, token, newPassword });
