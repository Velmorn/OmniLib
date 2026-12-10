import { getMovieDetails, getGameDetails, getTvSeriesDetails } from "@/features/catalog/api/catalogApi.js";
import { CONTENT_TYPES, getMediaPoster } from "@/features/catalog/model/catalogMedia.js";
import { getListItemKey, getPreviewEntries } from "../model/contentListMedia.js";

const GET_DETAILS = {
    [CONTENT_TYPES.MOVIE]: getMovieDetails,
    [CONTENT_TYPES.TV_SERIES]: getTvSeriesDetails,
    [CONTENT_TYPES.GAME]: getGameDetails,
};

export async function getListEntryDetails(items, signal) {
    const entries = [...new Map(items.map((entry) => [getListItemKey(entry), entry])).entries()];
    const details = {};
    for (let index = 0; index < entries.length; index += 6) {
        signal.throwIfAborted();
        const batch = entries.slice(index, index + 6);
        const results = await Promise.allSettled(batch.map(async ([, { contentType, contentId }]) => {
            const getDetails = GET_DETAILS[contentType];
            if (!getDetails || contentId == null) return;
            return getDetails(contentId, { signal });
        }));
        signal.throwIfAborted();
        results.forEach((result, offset) => {
            if (result.status === "fulfilled" && result.value) details[batch[offset][0]] = result.value;
        });
    }
    return details;
}

export async function getListPreviewPosters(lists, signal, knownPosters = {}) {
    const entries = lists.flatMap(getPreviewEntries).filter((entry) => !Object.hasOwn(knownPosters, getListItemKey(entry)));
    const details = await getListEntryDetails(entries, signal);
    return Object.fromEntries(entries.flatMap((entry) => {
        const key = getListItemKey(entry);
        return details[key] ? [[key, getMediaPoster(entry.contentType, details[key], "w342")]] : [];
    }));
}
