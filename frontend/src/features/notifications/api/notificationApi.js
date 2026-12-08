import api from "@/shared/api/api.js";

export const NOTIFICATIONS_CHANGED = "omnilib:notifications-changed";
export const isFriendRequestNotification = ({ type, targetType }) => type === "USER" && targetType == null;

export const getNotifications = async (page, { signal, size = 20 } = {}) => {
    const { data } = await api.get("/notifications", { params: { page, size }, signal });
    if (!Array.isArray(data?.notifications) || typeof data.hasNext !== "boolean") {
        throw new Error("The server returned an invalid notification page.");
    }
    return data;
};

async function* getInboxPages(signal) {
    for (let page = 0; ; page += 1) {
        const result = await getNotifications(page, { signal, size: 100 });
        yield result.notifications;
        if (!result.hasNext) return;
    }
}

export const hasUnreadNotifications = async ({ signal } = {}) => {
    for await (const entries of getInboxPages(signal)) {
        if (entries.some(({ readAt }) => !readAt)) return true;
    }
    return false;
};

export const markNotificationRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
};

export const markAllNotificationsRead = async ({ onRead, signal }) => {
    const batchSize = 6;
    let changed = false;
    let failed = false;
    try {
        for await (const entries of getInboxPages(signal)) {
            const unread = entries.filter(({ readAt }) => !readAt);
            for (let index = 0; index < unread.length; index += batchSize) {
                signal.throwIfAborted();
                const batch = unread.slice(index, index + batchSize);
                const results = await Promise.allSettled(batch.map(({ id }) => (
                    api.patch(`/notifications/${id}/read`, undefined, { signal })
                )));
                const readIds = batch.filter((_, offset) => results[offset].status === "fulfilled")
                    .map(({ id }) => id);
                if (readIds.length) {
                    changed = true;
                    if (!signal.aborted) onRead(readIds);
                }
                if (readIds.length !== batch.length) failed = true;
            }
        }
        return !failed;
    } finally {
        if (changed) window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
    }
};
