import api from "@/shared/api/api.js";

export const getUserTvSeries = async ({ signal } = {}) => {
    const response = await api.get("/library/tv-series", { signal });
    return response.data;
};

export const addTvSeriesToLibrary = async (tmdbId, status) => {
    const response = await api.post(`/library/tv-series/${tmdbId}`, status ? { status } : undefined);
    return response.data;
};

export const updateLibraryTvSeries = async (tmdbId, changes) => {
    const { data } = await api.patch(`/library/tv-series/${tmdbId}`, changes);
    return data;
};

export const removeTvSeriesFromLibrary = async (tmdbId) => {
    await api.delete(`/library/tv-series/${tmdbId}`);
};
