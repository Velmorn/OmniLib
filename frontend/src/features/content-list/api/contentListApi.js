import api from "@/shared/api/api.js";

export const getUserLists = async ({ signal } = {}) => {
    const response = await api.get("/lists", { signal });
    return response.data;
};

export const getUserList = async (listId, { signal } = {}) => {
    const response = await api.get(`/lists/${listId}`, { signal });
    return response.data;
};

export const createUserList = async ({ name, description, allowedContentTypes, visibility = "PRIVATE" }) => {
    const response = await api.post("/lists", { name, description, allowedContentTypes, visibility });
    return response.data;
};

export const updateUserList = async (listId, { name, description, allowedContentTypes, visibility = "PRIVATE" }) => {
    const response = await api.put(`/lists/${listId}`, { name, description, allowedContentTypes, visibility });
    return response.data;
};

export const deleteUserList = async (listId) => {
    await api.delete(`/lists/${listId}`);
};

export const addItemToList = async (listId, contentType, contentId, { signal } = {}) => {
    const response = await api.post(`/lists/${listId}/items`, { contentType, contentId }, { signal });
    return response.data;
};

export const removeItemFromList = async (listId, contentType, contentId) => {
    await api.delete(`/lists/${listId}/items/${contentType}/${contentId}`);
};
