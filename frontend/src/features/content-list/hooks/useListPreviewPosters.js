import { useEffect, useRef, useState } from "react";
import { getListPreviewPosters } from "../api/contentListPreviews.js";

export default function useListPreviewPosters(lists, limit) {
    const [posters, setPosters] = useState({});
    const cache = useRef({});

    useEffect(() => {
        if (lists.length === 0) return undefined;
        const controller = new AbortController();
        getListPreviewPosters(lists.slice(0, limit), controller.signal, cache.current)
            .then((previews) => {
                if (controller.signal.aborted || Object.keys(previews).length === 0) return;
                cache.current = { ...cache.current, ...previews };
                setPosters(cache.current);
            })
            .catch(() => {});
        return () => controller.abort();
    }, [lists, limit]);

    return posters;
}
