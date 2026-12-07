import api from "@/shared/api/api.js";

export const searchUsers = async (query, { signal } = {}) => {
    const response = await api.get("/social/users", { params: { query }, signal });
    return response.data;
};

export const sendFriendRequest = async (userId) => {
    const response = await api.post(`/social/friends/${userId}/requests`);
    return response.data;
};

export const getFriends = async ({ signal } = {}) => {
    const response = await api.get("/social/friends", { signal });
    return response.data;
};

export const removeFriend = async (userId) => {
    await api.delete(`/social/friends/${userId}`);
};

export const getIncomingFriendRequests = async ({ signal } = {}) => {
    const response = await api.get("/social/friend-requests", { signal });
    return response.data;
};

export const acceptFriendRequest = async (requestId) => {
    await api.post(`/social/friend-requests/${requestId}/accept`);
};

export const rejectFriendRequest = async (requestId) => {
    await api.delete(`/social/friend-requests/${requestId}`);
};

export const getSocialUserMovies = async (userId, { signal } = {}) => {
    const response = await api.get(`/social/users/${userId}/library/movies`, { signal });
    return response.data;
};

export const getSocialUserGames = async (userId, { signal } = {}) => {
    const response = await api.get(`/social/users/${userId}/library/games`, { signal });
    return response.data;
};

export const getSocialUserTvSeries = async (userId, { signal } = {}) => {
    const response = await api.get(`/social/users/${userId}/library/series`, { signal });
    return response.data;
};

export const getSocialUserLists = async (userId, { signal } = {}) => {
    const response = await api.get(`/social/users/${userId}/lists`, { signal });
    return response.data;
};

export const getPrivacySettings = async ({ signal } = {}) => {
    const response = await api.get("/privacy/settings", { signal });
    return response.data;
};

export const updatePrivacySettings = async (settings) => {
    const response = await api.put("/privacy/settings", settings);
    return response.data;
};

export const getBlockedUsers = async ({ signal } = {}) => {
    const response = await api.get("/social/blocked-users", { signal });
    return response.data;
};

export const blockUser = async (userId) => {
    await api.put(`/social/blocked-users/${userId}`);
};

export const unblockUser = async (userId) => {
    await api.delete(`/social/blocked-users/${userId}`);
};
