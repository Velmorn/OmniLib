import api from "@/shared/api/api.js";

export const sendRecommendation = async ({ recipientId, targetType, targetId, message }) => {
    const { data } = await api.post("/recommendations", { recipientId, targetType, targetId, message });
    return data;
};
