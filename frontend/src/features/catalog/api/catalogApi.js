import api from "@/shared/api/api.js";

export const searchMovies = async (query, { signal } = {}) => {
    const response = await api.get("/movies/search", {
        params: { query },
        signal,
    });
    return response.data;
};

export const getMovieDetails = async (tmdbId, { signal } = {}) => {
    const { data } = await api.get(`/movies/${tmdbId}`, { signal });
    if (String(data?.tmdbId) !== String(tmdbId) || !data?.title) {
        throw new Error("The server returned invalid movie details.");
    }
    return data;
};

export const searchTvSeries = async (query, { signal } = {}) => {
    const response = await api.get("/tv-series/search", { params: { query }, signal });
    return response.data;
};

export const getTvSeriesDetails = async (tmdbId, { signal } = {}) => {
    const { data } = await api.get(`/tv-series/${tmdbId}`, { signal });
    if (String(data?.tmdbId) !== String(tmdbId) || !data?.name) {
        throw new Error("The server returned invalid TV series details.");
    }
    return data;
};

export const searchGames = async (query, { signal } = {}) => {
    const response = await api.get("/games/search", { params: { query }, signal });
    return response.data;
};

export const getGameDetails = async (igdbId, { signal } = {}) => {
    const { data } = await api.get(`/games/${igdbId}`, { signal });
    if (String(data?.igdbId) !== String(igdbId) || !data?.name) {
        throw new Error("The server returned invalid game details.");
    }
    return data;
};
