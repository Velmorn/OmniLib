import api from "@/shared/api/api.js";

export const getUserGames = async ({ signal } = {}) => {
    const response = await api.get("/library/games", { signal });
    return response.data;
};

export const addGameToLibrary = async (igdbId, status) => {
    const response = await api.post(`/library/games/${igdbId}`, status ? { status } : undefined);
    return response.data;
};

export const updateLibraryGame = async (igdbId, changes) => {
    const { data } = await api.patch(`/library/games/${igdbId}`, changes);
    return data;
};

export const removeGameFromLibrary = async (igdbId) => {
    await api.delete(`/library/games/${igdbId}`);
};
