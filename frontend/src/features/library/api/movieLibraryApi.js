import api from "@/shared/api/api.js";

export const getUserMovies = async ({ signal } = {}) => {
    const response = await api.get("/library/movies", { signal });
    return response.data;
};

export const addMovieToLibrary = async (tmdbId, status) => {
    const response = await api.post(`/library/movies/${tmdbId}`, status ? { status } : undefined);
    return response.data;
};

export const updateLibraryMovie = async (tmdbId, changes) => {
    const { data } = await api.patch(`/library/movies/${tmdbId}`, changes);
    return data;
};

export const removeMovieFromLibrary = async (tmdbId) => {
    await api.delete(`/library/movies/${tmdbId}`);
};
